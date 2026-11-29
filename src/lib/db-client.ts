/**
 * Browser client for the site's built-in API at `/api/db` (see
 * `app/api/db/[...path]/route.ts`). The session token lives in localStorage, so auth is
 * read after hydration (see `use-auth.ts` and `components/portal/portal-gate.tsx`).
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type RecordModel = { id: string; collectionName: string; created: string; updated: string; [key: string]: any };

export type ListResult<T> = { page: number; perPage: number; totalItems: number; totalPages: number; items: T[] };

type RecordData = FormData | Record<string, unknown>;

type ListOptions = { sort?: string; filter?: string };

const API_URL = '/api/db';
const STORAGE_KEY = 'kulmax_auth';

/** Mirrors PocketBase's error shape so forms can read `response.data[field].message`. */
export class ClientResponseError extends Error {
	status: number;
	response: { status: number; message: string; data: Record<string, { code: string; message: string }> };

	constructor(status: number, response?: Partial<ClientResponseError['response']>) {
		super(response?.message || 'Request failed.');
		this.status = status;
		this.response = { status, message: response?.message ?? '', data: response?.data ?? {} };
	}
}

type AuthListener = (token: string, record: RecordModel | null) => void;

const tokenExpiry = (token: string): number => {
	try {
		const payload = token.split('.')[0].replaceAll('-', '+').replaceAll('_', '/');

		return Number((JSON.parse(atob(payload)) as { exp?: number }).exp) || 0;
	} catch {
		return 0;
	}
};

class AuthStore {
	token = '';
	record: RecordModel | null = null;
	private listeners = new Set<AuthListener>();

	constructor() {
		if (typeof window === 'undefined') {
			return;
		}

		try {
			const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as { token: string; record: RecordModel } | null;

			if (saved?.token) {
				this.token = saved.token;
				this.record = saved.record;
			}
		} catch {
			// Unreadable storage: start signed out.
		}
	}

	get isValid() {
		return Boolean(this.token) && tokenExpiry(this.token) > Date.now();
	}

	save(token: string, record: RecordModel | null) {
		this.token = token;
		this.record = record;

		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, record }));
		} catch {
			// Private mode: the session lasts for this page only.
		}

		this.listeners.forEach(listener => listener(token, record));
	}

	clear() {
		this.token = '';
		this.record = null;

		try {
			localStorage.removeItem(STORAGE_KEY);
		} catch {
			// Nothing stored.
		}

		this.listeners.forEach(listener => listener('', null));
	}

	onChange(listener: AuthListener) {
		this.listeners.add(listener);

		return () => {
			this.listeners.delete(listener);
		};
	}
}

const authStore = new AuthStore();

const toBody = (data: RecordData): Record<string, unknown> => {
	if (typeof FormData !== 'undefined' && data instanceof FormData) {
		const body: Record<string, unknown> = {};

		for (const key of new Set(data.keys())) {
			const values = data.getAll(key).map(value => (typeof value === 'string' ? value : value.name));

			body[key] = values.length > 1 ? values : values[0];
		}

		return body;
	}

	return data as Record<string, unknown>;
};

const send = async <T>(path: string, init: { method?: string; body?: unknown; query?: Record<string, unknown> } = {}): Promise<T> => {
	const url = new URL(`${API_URL}${path}`, window.location.origin);

	Object.entries(init.query ?? {}).forEach(([key, value]) => {
		if (value !== undefined && value !== '') {
			url.searchParams.set(key, String(value));
		}
	});

	const headers: Record<string, string> = {};

	if (init.body !== undefined) {
		headers['Content-Type'] = 'application/json';
	}

	if (authStore.token) {
		headers.Authorization = authStore.token;
	}

	let response: Response;

	try {
		response = await fetch(url, {
			method: init.method ?? 'GET',
			headers,
			body: init.body === undefined ? undefined : JSON.stringify(init.body),
		});
	} catch {
		throw new ClientResponseError(0, { message: 'Network error.' });
	}

	const data = response.status === 204 ? null : await response.json().catch(() => null);

	if (!response.ok) {
		throw new ClientResponseError(response.status, data ?? undefined);
	}

	return data as T;
};

// ---- live change notices (one EventSource shared by every subscriber) ----
type ChangeListener = (event: { collection: string; action: string }) => void;

const changeListeners = new Set<ChangeListener>();
let events: EventSource | null = null;

const subscribeChanges = (listener: ChangeListener) => {
	changeListeners.add(listener);

	if (!events && typeof EventSource !== 'undefined') {
		events = new EventSource(`${API_URL}/events`);
		events.onmessage = (message) => {
			try {
				const event = JSON.parse(message.data as string) as { collection: string; action: string };

				changeListeners.forEach(each => each(event));
			} catch {
				// Ignore malformed notices.
			}
		};
	}

	return () => {
		changeListeners.delete(listener);

		if (changeListeners.size === 0 && events) {
			events.close();
			events = null;
		}
	};
};

const collection = <T extends RecordModel = RecordModel>(name: string) => {
	const base = `/collections/${encodeURIComponent(name)}`;

	return {
		getList: (page = 1, perPage = 30, options: ListOptions = {}) =>
			send<ListResult<T>>(`${base}/records`, { query: { page, perPage, ...options } }),

		getFullList: async (options: ListOptions = {}) => {
			const items: T[] = [];

			for (let page = 1; ; page += 1) {
				const result = await send<ListResult<T>>(`${base}/records`, { query: { page, perPage: 500, ...options } });

				items.push(...result.items);

				if (page >= result.totalPages) {
					return items;
				}
			}
		},

		getOne: (id: string) => send<T>(`${base}/records/${encodeURIComponent(id)}`),

		create: (data: RecordData) => send<T>(`${base}/records`, { method: 'POST', body: toBody(data) }),

		update: (id: string, data: RecordData) =>
			send<T>(`${base}/records/${encodeURIComponent(id)}`, { method: 'PATCH', body: toBody(data) }),

		delete: (id: string) => send<null>(`${base}/records/${encodeURIComponent(id)}`, { method: 'DELETE' }),

		/** Calls `listener` whenever any record in this collection changes. */
		subscribe: (listener: (action: string) => void) => subscribeChanges((event) => {
			if (event.collection === name) {
				listener(event.action);
			}
		}),

		authWithPassword: async (identity: string, password: string) => {
			const result = await send<{ token: string; record: T }>(`${base}/auth-with-password`, { method: 'POST', body: { identity, password } });

			authStore.save(result.token, result.record);

			return result;
		},

		authRefresh: async () => {
			const result = await send<{ token: string; record: T }>(`${base}/auth-refresh`, { method: 'POST', body: {} });

			authStore.save(result.token, result.record);

			return result;
		},

		requestPasswordReset: (email: string) => send<null>(`${base}/request-password-reset`, { method: 'POST', body: { email } }),
	};
};

/**
 * Builds a filter with values bound as quoted parameters, e.g.
 * `filter('tracking_number = {:code}', { code })`. Never concatenate user
 * input into a filter string yourself.
 */
const filter = (expression: string, params: Record<string, unknown>) =>
	expression.replace(/\{:(\w+)\}/g, (_match, key: string) => {
		const value = params[key];

		if (typeof value === 'number' || typeof value === 'boolean') {
			return String(value);
		}

		return `'${String(value ?? '').replaceAll('\\', '\\\\').replaceAll("'", "\\'")}'`;
	});

export const db = { authStore, collection, filter };

// Drop a stale session, and refresh a live one so role or profile changes show up.
if (typeof window !== 'undefined') {
	if (authStore.token && !authStore.isValid) {
		authStore.clear();
	} else if (authStore.isValid) {
		collection('users').authRefresh().catch((error: unknown) => {
			if (error instanceof ClientResponseError && error.status === 401) {
				authStore.clear();
			}
		});
	}
}

export default db;
