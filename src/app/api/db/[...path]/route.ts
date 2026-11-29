/**
 * REST API over `db.server.ts`:
 *
 *   GET    /api/db/collections/:name/records            list (page, perPage, sort, filter)
 *   GET    /api/db/collections/:name/records/:id        one record
 *   POST   /api/db/collections/:name/records            create
 *   PATCH  /api/db/collections/:name/records/:id        update
 *   DELETE /api/db/collections/:name/records/:id        delete
 *   POST   /api/db/collections/users/auth-with-password { identity, password }
 *   POST   /api/db/collections/users/auth-refresh
 *   POST   /api/db/collections/users/request-password-reset { email }
 *
 * Change notices stream from `/api/db/events` (see `../events/route.ts`).
 * The signed-in user is the bearer token in `Authorization`.
 */
import {
	authRefresh,
	authWithPassword,
	createRecord,
	DbError,
	deleteRecord,
	getRecord,
	listRecords,
	updateRecord,
} from '@/lib/db.server';
import { allowAuthAttempt, authFrom, errorResponse, handle, readJson } from '@/lib/api.server';

export const dynamic = 'force-dynamic';

type Context = { params: Promise<{ path: string[] }> };

type DbRoute = { collection: string; id?: string; action?: string } | null;

/** `collections/:collection/records[/:id]` or `collections/:collection/<action>` */
const parse = (path: string[]): DbRoute => {
	if (path[0] !== 'collections' || !path[1]) {
		return null;
	}

	if (path[2] === 'records' && path.length <= 4) {
		return { collection: path[1], id: path[3] };
	}

	if (path.length === 3) {
		return { collection: path[1], action: path[2] };
	}

	return null;
};

const notFound = () => errorResponse(404, 'Route not found.');
const tooManyRequests = () => errorResponse(429, 'Too Many Requests.');

export async function GET(request: Request, { params }: Context) {
	const route = parse((await params).path);

	if (!route || route.action) {
		return notFound();
	}

	const { collection, id } = route;

	return handle(() => {
		const auth = authFrom(request);

		if (id) {
			return getRecord(auth, collection, id);
		}

		const query = new URL(request.url).searchParams;

		return listRecords(auth, collection, {
			page: Number(query.get('page')) || 1,
			perPage: Number(query.get('perPage')) || 30,
			sort: query.get('sort') ?? '',
			filter: query.get('filter') ?? '',
		});
	});
}

export async function POST(request: Request, { params }: Context) {
	const route = parse((await params).path);

	if (!route || route.id) {
		return notFound();
	}

	const { collection, action } = route;

	if (collection === 'users' && action === 'auth-with-password') {
		if (!allowAuthAttempt(request)) {
			return tooManyRequests();
		}

		return handle(async () => {
			const body = await readJson(request);

			return authWithPassword(String(body.identity ?? ''), String(body.password ?? ''));
		});
	}

	if (collection === 'users' && action === 'auth-refresh') {
		return handle(() => {
			const user = authFrom(request);

			if (!user) {
				throw new DbError(401, 'The request requires valid record authorization token.');
			}

			return authRefresh(user);
		});
	}

	if (collection === 'users' && action === 'request-password-reset') {
		if (!allowAuthAttempt(request)) {
			return tooManyRequests();
		}

		return handle(async () => {
			const body = await readJson(request);

			// No mail server is configured; an admin can reset the account instead.
			console.log(`[db] password reset requested for ${String(body.email ?? '')} (email sending is not configured)`);
		});
	}

	if (action) {
		return notFound();
	}

	// Sign-ups share the auth brake.
	if (collection === 'users' && !allowAuthAttempt(request)) {
		return tooManyRequests();
	}

	return handle(async () => createRecord(authFrom(request), collection, await readJson(request)));
}

export async function PATCH(request: Request, { params }: Context) {
	const route = parse((await params).path);

	if (!route?.id) {
		return notFound();
	}

	const { collection, id } = route;

	return handle(async () => updateRecord(authFrom(request), collection, id, await readJson(request)));
}

export async function DELETE(request: Request, { params }: Context) {
	const route = parse((await params).path);

	if (!route?.id) {
		return notFound();
	}

	const { collection, id } = route;

	return handle(() => {
		deleteRecord(authFrom(request), collection, id);
	});
}
