/**
 * Built-in data store for the site, replacing the old PocketBase service.
 *
 * Records live in one SQLite file (Node's built-in `node:sqlite`, no extra
 * process to run). Each collection is defined below with its fields and the
 * same access rules the PocketBase migrations used, so the browser can only
 * read and write what it could before.
 *
 * File location: `DB_PATH` from the environment, default `data/kulmax.db`.
 */
import 'server-only';
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export type DbRecord = Record<string, unknown> & {
	id: string;
	collectionName: string;
	created: string;
	updated: string;
};

type Auth = DbRecord | null;

export class DbError extends Error {
	status: number;
	data: Record<string, { code: string; message: string }>;

	constructor(status: number, message: string, data: Record<string, { code: string; message: string }> = {}) {
		super(message);
		this.status = status;
		this.data = data;
	}
}

type FieldType = 'text' | 'email' | 'number' | 'bool' | 'select' | 'relation' | 'date';

type Field = {
	name: string;
	type: FieldType;
	required?: boolean;
	max?: number;
	min?: number;
	values?: string[];
	collection?: string;
};

type Body = Record<string, unknown>;

type Rules = {
	list: (auth: Auth, record: DbRecord) => boolean;
	create: (auth: Auth, body: Body) => boolean;
	update: (auth: Auth, record: DbRecord, body: Body) => boolean;
	delete: (auth: Auth, record: DbRecord) => boolean;
};

type CollectionDef = { fields: Field[]; rules: Rules; afterCreate?: (record: DbRecord) => void };

const AFRICAN_COUNTRIES = [
	'Algeria', 'Angola', 'Benin', 'Botswana', 'Burkina Faso', 'Burundi', 'Cabo Verde', 'Cameroon',
	'Central African Republic', 'Chad', 'Comoros', 'Congo (Brazzaville)', 'Congo (Kinshasa)',
	'Côte d’Ivoire', 'Djibouti', 'Egypt', 'Equatorial Guinea', 'Eritrea', 'Eswatini', 'Ethiopia',
	'Gabon', 'Gambia', 'Ghana', 'Guinea', 'Guinea-Bissau', 'Kenya', 'Lesotho', 'Liberia', 'Libya',
	'Madagascar', 'Malawi', 'Mali', 'Mauritania', 'Mauritius', 'Morocco', 'Mozambique', 'Namibia',
	'Niger', 'Nigeria', 'Rwanda', 'São Tomé and Príncipe', 'Senegal', 'Seychelles', 'Sierra Leone',
	'Somalia', 'South Africa', 'South Sudan', 'Sudan', 'Tanzania', 'Togo', 'Tunisia', 'Uganda',
	'Zambia', 'Zimbabwe',
];
const PARCEL_STATUSES = ['Confirmed', 'Collected', 'In transit', 'Out for delivery', 'Delivered', 'Exception'];

// ---- rule helpers (mirror the PocketBase rule expressions) ----
const isAdmin = (auth: Auth) => auth?.role === 'admin';
const isSet = (body: Body, key: string) => Object.hasOwn(body, key);
const changed = (record: DbRecord, body: Body, key: string) => isSet(body, key) && String(body[key] ?? '') !== String(record[key] ?? '');
const ownerOrAdmin = (auth: Auth, record: DbRecord) => Boolean(auth) && (record.owner === auth?.id || isAdmin(auth));
const adminOnly = (auth: Auth) => isAdmin(auth);
const never = () => false;

const owner: Field = { name: 'owner', type: 'relation', required: true, collection: 'users' };

const collections: Record<string, CollectionDef> = {
	users: {
		fields: [
			{ name: 'email', type: 'email', required: true },
			{ name: 'name', type: 'text', max: 255 },
			{ name: 'role', type: 'select', values: ['customer', 'admin'] },
			{ name: 'external_customer_id', type: 'text', max: 200 },
			{ name: 'company', type: 'text', max: 200 },
			{ name: 'phone', type: 'text', max: 60 },
			{ name: 'business_address', type: 'text', max: 1000 },
			{ name: 'business_category', type: 'select', values: ['Agriculture', 'Hospitality', 'Food & Beverage', 'Retail', 'Other'] },
			{ name: 'tin_number', type: 'text', max: 100 },
			{ name: 'transport_needed', type: 'select', values: ['Refrigerated transport', 'Fresh produce transport', 'Food delivery', 'Parcel delivery', 'Other'] },
		],
		rules: {
			list: (auth, record) => record.id === auth?.id || isAdmin(auth),
			create: (_auth, body) => (!isSet(body, 'role') || body.role === '' || body.role === 'customer') && !isSet(body, 'external_customer_id'),
			update: (auth, record, body) => (record.id === auth?.id && !changed(record, body, 'role') && !changed(record, body, 'external_customer_id')) || isAdmin(auth),
			delete: never,
		},
	},
	shipping_requests: {
		fields: [
			owner,
			{ name: 'company', type: 'text', max: 200 },
			{ name: 'contact_phone', type: 'text', required: true, max: 60 },
			{ name: 'goods', type: 'text', required: true, max: 500 },
			{ name: 'collection_address', type: 'text', required: true, max: 1000 },
			{ name: 'collection_country', type: 'select', required: true, values: AFRICAN_COUNTRIES },
			{ name: 'collection_district', type: 'text', required: true, max: 100 },
			{ name: 'collection_gps', type: 'text', max: 100 },
			{ name: 'delivery_address', type: 'text', required: true, max: 1000 },
			{ name: 'delivery_country', type: 'select', required: true, values: AFRICAN_COUNTRIES },
			{ name: 'delivery_district', type: 'text', required: true, max: 100 },
			{ name: 'delivery_gps', type: 'text', max: 100 },
			{ name: 'collection_date', type: 'text', required: true, max: 30 },
			{ name: 'temperature', type: 'text', required: true, max: 100 },
			{ name: 'quantity', type: 'number', required: true, min: 1 },
			{ name: 'notes', type: 'text', max: 3000 },
			{ name: 'status', type: 'select', values: ['Submitted', 'Under review', 'Confirmed', 'Completed', 'Cancelled'] },
			{ name: 'external_order_id', type: 'text', max: 200 },
		],
		rules: {
			list: ownerOrAdmin,
			create: (auth, body) => Boolean(auth) && body.owner === auth?.id && body.status === 'Submitted' && !isSet(body, 'external_order_id'),
			update: adminOnly,
			delete: adminOnly,
		},
	},
	parcels: {
		fields: [
			owner,
			{ name: 'tracking_number', type: 'text', required: true, max: 100 },
			{ name: 'status', type: 'select', required: true, values: PARCEL_STATUSES },
			{ name: 'description', type: 'text', max: 1000 },
			{ name: 'destination', type: 'text', max: 1000 },
			{ name: 'expected_delivery', type: 'text', max: 100 },
			{ name: 'temperature', type: 'text', max: 100 },
			{ name: 'external_id', type: 'text', max: 200 },
			{ name: 'request', type: 'relation', collection: 'shipping_requests' },
		],
		rules: { list: ownerOrAdmin, create: adminOnly, update: adminOnly, delete: adminOnly },
	},
	delivery_events: {
		fields: [
			{ name: 'parcel', type: 'relation', required: true, collection: 'parcels' },
			{ name: 'status', type: 'text', required: true, max: 100 },
			{ name: 'details', type: 'text', max: 1000 },
			{ name: 'occurred_at', type: 'date', required: true },
		],
		rules: {
			list: (auth, record) => {
				if (!auth) {
					return false;
				}

				if (isAdmin(auth)) {
					return true;
				}

				const parcel = findRecord('parcels', String(record.parcel));

				return parcel?.owner === auth.id;
			},
			create: adminOnly,
			update: adminOnly,
			delete: adminOnly,
		},
		// What the `kulmax-delivery-events` PocketBase hook did: move the parcel to the
		// event's status and tell its owner.
		afterCreate: (event) => {
			const parcel = findRecord('parcels', String(event.parcel));

			if (!parcel) {
				return;
			}

			if (PARCEL_STATUSES.includes(String(event.status))) {
				writeRecord({ ...parcel, status: event.status, updated: now() });
				notify('parcels', 'update');
			}

			const details = String(event.details ?? '');
			insertRecord('notifications', {
				owner: parcel.owner,
				title: `Parcel update: ${String(parcel.tracking_number)}`,
				message: `${String(event.status)}. ${details}`.trim(),
				read: false,
			});
		},
	},
	delivery_addresses: {
		fields: [
			owner,
			{ name: 'label', type: 'text', required: true, max: 100 },
			{ name: 'address', type: 'text', required: true, max: 1000 },
			{ name: 'contact_name', type: 'text', max: 200 },
			{ name: 'phone', type: 'text', max: 60 },
		],
		rules: {
			list: ownerOrAdmin,
			create: (auth, body) => Boolean(auth) && body.owner === auth?.id,
			update: (auth, record, body) => Boolean(auth) && record.owner === auth?.id && !changed(record, body, 'owner'),
			delete: (auth, record) => Boolean(auth) && record.owner === auth?.id,
		},
	},
	notifications: {
		fields: [
			owner,
			{ name: 'title', type: 'text', required: true, max: 200 },
			{ name: 'message', type: 'text', max: 2000 },
			{ name: 'read', type: 'bool' },
			{ name: 'external_id', type: 'text', max: 200 },
		],
		rules: {
			list: ownerOrAdmin,
			create: adminOnly,
			update: (auth, record, body) => Boolean(auth) && record.owner === auth?.id
				&& !['owner', 'title', 'message', 'external_id'].some(key => changed(record, body, key)),
			delete: adminOnly,
		},
	},
	inquiries: {
		fields: [
			{ name: 'name', type: 'text', required: true, max: 200 },
			{ name: 'email', type: 'email', required: true },
			{ name: 'company', type: 'text', max: 200 },
			{ name: 'phone', type: 'text', max: 60 },
			{ name: 'service', type: 'text', max: 200 },
			{ name: 'message', type: 'text', required: true, max: 5000 },
			{ name: 'commodity', type: 'text', max: 500 },
			{ name: 'origin', type: 'text', max: 500 },
			{ name: 'destination', type: 'text', max: 500 },
			{ name: 'temperature_range', type: 'text', max: 100 },
			{ name: 'volume', type: 'text', max: 200 },
			{ name: 'timeline', type: 'text', max: 100 },
		],
		rules: { list: adminOnly, create: () => true, update: adminOnly, delete: adminOnly },
	},
};

/** Never sent to the browser. */
const PRIVATE_USER_FIELDS = ['password_hash', 'token_key'];

// ---- storage ----
type Store = { db: DatabaseSync; secret: string; listeners: Set<(event: ChangeEvent) => void> };

export type ChangeEvent = { collection: string; action: 'create' | 'update' | 'delete' };

const globalStore = globalThis as typeof globalThis & { __kulmaxStore?: Store };

const openStore = (): Store => {
	// The database is opened at runtime, so the build must not trace it into the bundle.
	const file = path.resolve(/* turbopackIgnore: true */ process.env.DB_PATH || path.join(process.cwd(), 'data', 'kulmax.db'));

	fs.mkdirSync(path.dirname(file), { recursive: true });

	const db = new DatabaseSync(file);

	db.exec(`
		PRAGMA journal_mode = WAL;
		CREATE TABLE IF NOT EXISTS records (
			collection TEXT NOT NULL,
			id TEXT NOT NULL,
			created TEXT NOT NULL,
			updated TEXT NOT NULL,
			data TEXT NOT NULL,
			PRIMARY KEY (collection, id)
		);
		CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
	`);

	let secret = process.env.AUTH_SECRET;

	if (!secret) {
		const row = db.prepare('SELECT value FROM meta WHERE key = ?').get('auth_secret') as { value: string } | undefined;
		secret = row?.value ?? randomBytes(32).toString('hex');

		if (!row) {
			db.prepare('INSERT INTO meta (key, value) VALUES (?, ?)').run('auth_secret', secret);
		}
	}

	return { db, secret, listeners: new Set() };
};

// One connection per process, kept across dev hot reloads of this module.
const store = (): Store => {
	if (!globalStore.__kulmaxStore) {
		globalStore.__kulmaxStore = openStore();
		// Set before this runs, so its own store() calls reuse the connection.
		ensureAdmin();
	}

	return globalStore.__kulmaxStore;
};

const now = () => new Date().toISOString().replace('T', ' ');

const ID_ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';
/** 15 lowercase alphanumerics, the id format the forms (and old PocketBase data) expect. */
const newId = () => Array.from(randomBytes(15), byte => ID_ALPHABET[byte % ID_ALPHABET.length]).join('');

type Row = { collection: string; id: string; created: string; updated: string; data: string };

const fromRow = (row: Row): DbRecord => ({
	...JSON.parse(row.data) as Body,
	id: row.id,
	collectionName: row.collection,
	created: row.created,
	updated: row.updated,
});

const findRecord = (collection: string, id: string): DbRecord | null => {
	const row = store().db.prepare('SELECT * FROM records WHERE collection = ? AND id = ?').get(collection, id) as Row | undefined;

	return row ? fromRow(row) : null;
};

const allRecords = (collection: string): DbRecord[] =>
	(store().db.prepare('SELECT * FROM records WHERE collection = ?').all(collection) as Row[]).map(fromRow);

const writeRecord = (record: DbRecord) => {
	const { id, collectionName, created, updated, ...data } = record;

	store().db.prepare(`INSERT INTO records (collection, id, created, updated, data) VALUES (?, ?, ?, ?, ?)
		ON CONFLICT (collection, id) DO UPDATE SET updated = excluded.updated, data = excluded.data`)
		.run(collectionName, id, created, updated, JSON.stringify(data));
};

const notify = (collection: string, action: ChangeEvent['action']) => {
	for (const listener of store().listeners) {
		try {
			listener({ collection, action });
		} catch {
			// A broken listener (a closed stream) must not stop the others.
		}
	}
};

export const onChange = (listener: (event: ChangeEvent) => void) => {
	store().listeners.add(listener);

	return () => {
		store().listeners.delete(listener);
	};
};

const insertRecord = (collection: string, data: Body): DbRecord => {
	const stamp = now();
	const record: DbRecord = { ...data, id: newId(), collectionName: collection, created: stamp, updated: stamp };

	writeRecord(record);
	notify(collection, 'create');

	return record;
};

// ---- validation ----
const fieldError = (code: string, message: string) => ({ code, message });

const getDef = (collection: string): CollectionDef => {
	const def = collections[collection];

	if (!def) {
		throw new DbError(404, 'Missing collection context.');
	}

	return def;
};

/** Coerce and validate the body against the fields; unknown keys are dropped. */
const cleanBody = (collection: string, body: Body, existing: DbRecord | null): Body => {
	const { fields } = getDef(collection);
	const result: Body = {};
	const errors: DbError['data'] = {};

	for (const field of fields) {
		const present = Object.hasOwn(body, field.name);

		if (!present && existing) {
			continue;
		}

		let value: unknown = body[field.name];

		if (field.type === 'number') {
			value = value === '' || value === undefined || value === null ? 0 : Number(value);

			if (!Number.isFinite(value)) {
				errors[field.name] = fieldError('validation_invalid_number', 'Must be a number.');
				continue;
			}

			if (field.min !== undefined && (value as number) < field.min && (field.required || value !== 0)) {
				errors[field.name] = fieldError('validation_min_number_constraint', `Must be at least ${field.min}.`);
				continue;
			}
		} else if (field.type === 'bool') {
			value = value === true || value === 'true' || value === 'on' || value === '1';
		} else {
			value = value === undefined || value === null ? '' : String(value).trim();
			const text = value as string;

			if (field.max !== undefined && text.length > field.max) {
				errors[field.name] = fieldError('validation_max_text_constraint', `Must be no more than ${field.max} characters.`);
				continue;
			}

			if (text && field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
				errors[field.name] = fieldError('validation_invalid_email', 'Must be a valid email address.');
				continue;
			}

			if (text && field.type === 'select' && !field.values?.includes(text)) {
				errors[field.name] = fieldError('validation_invalid_value', 'Invalid value.');
				continue;
			}

			if (text && field.type === 'date' && Number.isNaN(Date.parse(text))) {
				errors[field.name] = fieldError('validation_invalid_date', 'Must be a valid date.');
				continue;
			}

			if (text && field.type === 'relation' && field.collection && !findRecord(field.collection, text)) {
				errors[field.name] = fieldError('validation_missing_rel_records', 'Failed to find the related record.');
				continue;
			}
		}

		const empty = value === '' || value === 0 || value === false;

		if (field.required && empty && field.type !== 'bool') {
			errors[field.name] = fieldError('validation_required', 'Cannot be blank.');
			continue;
		}

		result[field.name] = value;
	}

	if (collection === 'parcels' && typeof result.tracking_number === 'string') {
		const duplicate = allRecords('parcels').some(parcel => parcel.tracking_number === result.tracking_number && parcel.id !== existing?.id);

		if (duplicate) {
			errors.tracking_number = fieldError('validation_not_unique', 'Value must be unique.');
		}
	}

	if (Object.keys(errors).length) {
		throw new DbError(400, 'Failed to create record.', errors);
	}

	return result;
};

// ---- filter / sort (the small subset of PocketBase syntax the site uses) ----
type Clause = { field: string; op: '=' | '!='; value: string | number | boolean };

const CLAUSE = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*(!=|=)\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|true|false|-?\d+(?:\.\d+)?)\s*$/;

const splitAnd = (expression: string): string[] => {
	const parts: string[] = [];
	let quote = '';
	let current = '';

	for (let i = 0; i < expression.length; i += 1) {
		const char = expression[i];

		if (quote) {
			current += char;

			if (char === '\\') {
				current += expression[i + 1] ?? '';
				i += 1;
			} else if (char === quote) {
				quote = '';
			}
		} else if (char === "'" || char === '"') {
			quote = char;
			current += char;
		} else if (char === '&' && expression[i + 1] === '&') {
			parts.push(current);
			current = '';
			i += 1;
		} else {
			current += char;
		}
	}

	parts.push(current);

	return parts.filter(part => part.trim() !== '');
};

const parseFilter = (collection: string, expression: string): Clause[] => {
	const known = new Set(['id', 'created', 'updated', ...getDef(collection).fields.map(field => field.name)]);

	return splitAnd(expression).map((part) => {
		const match = CLAUSE.exec(part);

		if (!match || !known.has(match[1])) {
			throw new DbError(400, 'Invalid filter.');
		}

		const raw = match[3];
		let value: Clause['value'];

		if (raw.startsWith("'") || raw.startsWith('"')) {
			value = raw.slice(1, -1).replace(/\\(.)/g, '$1');
		} else if (raw === 'true' || raw === 'false') {
			value = raw === 'true';
		} else {
			value = Number(raw);
		}

		return { field: match[1], op: match[2] as Clause['op'], value };
	});
};

const matches = (record: DbRecord, clauses: Clause[]) => clauses.every(({ field, op, value }) => {
	const equal = String(record[field] ?? '') === String(value);

	return op === '=' ? equal : !equal;
});

const sortRecords = (collection: string, records: DbRecord[], sort: string) => {
	const known = new Set(['id', 'created', 'updated', ...getDef(collection).fields.map(field => field.name)]);
	const keys = sort.split(',').map(key => key.trim()).filter(Boolean).map(key => ({
		desc: key.startsWith('-'),
		field: key.replace(/^[-+]/, ''),
	})).filter(key => known.has(key.field));

	return records.sort((a, b) => {
		for (const { desc, field } of keys) {
			const left = a[field] ?? '';
			const right = b[field] ?? '';
			const order = typeof left === 'number' && typeof right === 'number'
				? left - right
				: String(left).localeCompare(String(right));

			if (order !== 0) {
				return desc ? -order : order;
			}
		}

		return 0;
	});
};

// ---- public record API ----
const publicRecord = (record: DbRecord): DbRecord => {
	if (record.collectionName !== 'users') {
		return record;
	}

	const copy: Body = { ...record };

	PRIVATE_USER_FIELDS.forEach(key => delete copy[key]);

	return copy as DbRecord;
};

export type ListQuery = { page?: number; perPage?: number; sort?: string; filter?: string };

export const listRecords = (auth: Auth, collection: string, query: ListQuery) => {
	const { rules } = getDef(collection);
	const clauses = query.filter ? parseFilter(collection, query.filter) : [];
	const visible = allRecords(collection).filter(record => rules.list(auth, record) && matches(record, clauses));
	const sorted = sortRecords(collection, visible, query.sort || '');
	const perPage = Math.min(Math.max(Number(query.perPage) || 30, 1), 1000);
	const page = Math.max(Number(query.page) || 1, 1);

	return {
		page,
		perPage,
		totalItems: sorted.length,
		totalPages: Math.max(1, Math.ceil(sorted.length / perPage)),
		items: sorted.slice((page - 1) * perPage, page * perPage).map(publicRecord),
	};
};

export const getRecord = (auth: Auth, collection: string, id: string) => {
	const record = findRecord(collection, id);

	if (!record || !getDef(collection).rules.list(auth, record)) {
		throw new DbError(404, 'The requested resource wasn\'t found.');
	}

	return publicRecord(record);
};

export const createRecord = (auth: Auth, collection: string, body: Body) => {
	const def = getDef(collection);

	if (collection === 'users') {
		return createUser(body);
	}

	if (!def.rules.create(auth, body)) {
		throw new DbError(auth ? 403 : 400, 'Failed to create record.');
	}

	const record = insertRecord(collection, cleanBody(collection, body, null));

	def.afterCreate?.(record);

	return publicRecord(record);
};

export const updateRecord = (auth: Auth, collection: string, id: string, body: Body) => {
	const def = getDef(collection);
	const record = findRecord(collection, id);

	if (!record || !def.rules.list(auth, record)) {
		throw new DbError(404, 'The requested resource wasn\'t found.');
	}

	if (!def.rules.update(auth, record, body)) {
		throw new DbError(403, 'Failed to update record.');
	}

	const next: DbRecord = { ...record, ...cleanBody(collection, body, record), updated: now() };

	writeRecord(next);
	notify(collection, 'update');

	return publicRecord(next);
};

export const deleteRecord = (auth: Auth, collection: string, id: string) => {
	const def = getDef(collection);
	const record = findRecord(collection, id);

	if (!record || !def.rules.list(auth, record)) {
		throw new DbError(404, 'The requested resource wasn\'t found.');
	}

	if (!def.rules.delete(auth, record)) {
		throw new DbError(403, 'Failed to delete record.');
	}

	store().db.prepare('DELETE FROM records WHERE collection = ? AND id = ?').run(collection, id);
	notify(collection, 'delete');
};

// ---- auth ----
const TOKEN_TTL_MS = 14 * 24 * 60 * 60 * 1000; // 14 days
const MIN_PASSWORD = 8;

const hashPassword = (password: string) => {
	const salt = randomBytes(16).toString('hex');

	return `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
};

const checkPassword = (password: string, stored: string) => {
	const [salt, hash] = stored.split(':');

	if (!salt || !hash) {
		return false;
	}

	const expected = Buffer.from(hash, 'hex');
	const actual = scryptSync(password, salt, expected.length);

	return timingSafeEqual(actual, expected);
};

const sign = (payload: string) => createHmac('sha256', store().secret).update(payload).digest('base64url');

const issueToken = (user: DbRecord) => {
	const payload = Buffer.from(JSON.stringify({ id: user.id, key: user.token_key, exp: Date.now() + TOKEN_TTL_MS })).toString('base64url');

	return `${payload}.${sign(payload)}`;
};

/** The signed-in user for a bearer token, or null when it is missing, expired or revoked. */
export const verifyToken = (token: string | undefined | null): DbRecord | null => {
	if (!token) {
		return null;
	}

	const [payload, signature] = token.replace(/^Bearer\s+/i, '').split('.');

	if (!payload || !signature) {
		return null;
	}

	const expected = Buffer.from(sign(payload));
	const given = Buffer.from(signature);

	if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
		return null;
	}

	try {
		const { id, key, exp } = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { id: string; key: string; exp: number };
		const user = findRecord('users', id);

		return user && exp > Date.now() && user.token_key === key ? user : null;
	} catch {
		return null;
	}
};

const findUserByEmail = (email: string) => {
	const wanted = email.trim().toLowerCase();

	return allRecords('users').find(user => String(user.email).toLowerCase() === wanted) ?? null;
};

const createUser = (body: Body) => {
	const { rules } = getDef('users');
	const password = String(body.password ?? '');
	const errors: DbError['data'] = {};

	if (!rules.create(null, body)) {
		throw new DbError(400, 'Failed to create record.');
	}

	if (password.length < MIN_PASSWORD) {
		errors.password = fieldError('validation_min_text_constraint', `Must be at least ${MIN_PASSWORD} characters.`);
	}

	if (isSet(body, 'passwordConfirm') && body.passwordConfirm !== password) {
		errors.passwordConfirm = fieldError('validation_values_mismatch', 'Values don\'t match.');
	}

	if (typeof body.email === 'string' && findUserByEmail(body.email)) {
		errors.email = fieldError('validation_not_unique', 'Value must be unique.');
	}

	if (Object.keys(errors).length) {
		throw new DbError(400, 'Failed to create record.', errors);
	}

	const data = cleanBody('users', body, null);

	data.email = String(data.email).toLowerCase();
	data.role ||= 'customer';

	return publicRecord(insertRecord('users', { ...data, password_hash: hashPassword(password), token_key: newId() }));
};

export const authWithPassword = (identity: string, password: string) => {
	const user = findUserByEmail(identity);

	if (!user || !checkPassword(password, String(user.password_hash ?? ''))) {
		throw new DbError(400, 'Failed to authenticate.');
	}

	return { token: issueToken(user), record: publicRecord(user) };
};

export const authRefresh = (user: DbRecord) => ({ token: issueToken(user), record: publicRecord(user) });

/**
 * Creates or promotes the admin account named by `ADMIN_EMAIL` / `ADMIN_PASSWORD`
 * so the Management tab is reachable on a fresh database.
 */
export const ensureAdmin = () => {
	const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
	const password = process.env.ADMIN_PASSWORD;

	if (!email || !password) {
		return;
	}

	const existing = findUserByEmail(email);

	if (existing) {
		if (existing.role !== 'admin') {
			writeRecord({ ...existing, role: 'admin', updated: now() });
		}

		return;
	}

	if (password.length < MIN_PASSWORD) {
		console.warn(`[db] ADMIN_PASSWORD must be at least ${MIN_PASSWORD} characters; admin account not created`);

		return;
	}

	insertRecord('users', {
		email,
		name: 'KulMax admin',
		role: 'admin',
		password_hash: hashPassword(password),
		token_key: newId(),
	});
	console.log(`[db] created admin account ${email}`);
};
