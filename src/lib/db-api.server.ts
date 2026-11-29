/**
 * REST API over `db.server.ts`, mounted at `/api/db` by `server/app.ts`.
 *
 *   GET    /collections/:name/records            list (page, perPage, sort, filter)
 *   GET    /collections/:name/records/:id        one record
 *   POST   /collections/:name/records            create
 *   PATCH  /collections/:name/records/:id        update
 *   DELETE /collections/:name/records/:id        delete
 *   POST   /collections/users/auth-with-password { identity, password }
 *   POST   /collections/users/auth-refresh
 *   POST   /collections/users/request-password-reset { email }
 *   GET    /events                               server-sent change notices
 *
 * The signed-in user is the bearer token in `Authorization`.
 */
import type { NextFunction, Request, Response } from 'express';
import express from 'express';
import {
	authRefresh,
	authWithPassword,
	createRecord,
	DbError,
	deleteRecord,
	ensureAdmin,
	getRecord,
	listRecords,
	onChange,
	updateRecord,
	verifyToken,
} from '@/lib/db.server';

const AUTH_ATTEMPTS = 10;
const AUTH_WINDOW_MS = 60 * 1000; // 1 minute
const EVENTS_KEEPALIVE_MS = 25 * 1000; // 25 seconds

const attempts = new Map<string, { count: number; reset: number }>();

/** A small per-IP brake on password guessing and sign-up spam. */
const authLimit = (request: Request, response: Response, next: NextFunction) => {
	const key = request.ip ?? 'unknown';
	const now = Date.now();
	const entry = attempts.get(key);

	if (!entry || entry.reset < now) {
		attempts.set(key, { count: 1, reset: now + AUTH_WINDOW_MS });
		next();

		return;
	}

	entry.count += 1;

	if (entry.count > AUTH_ATTEMPTS) {
		response.status(429).json({ status: 429, message: 'Too Many Requests.', data: {} });

		return;
	}

	next();
};

const auth = (request: Request) => verifyToken(request.get('authorization'));

type Handler = (request: Request, response: Response) => unknown;

const handle = (handler: Handler) => (request: Request, response: Response) => {
	try {
		const result = handler(request, response);

		if (!response.headersSent) {
			if (result === undefined) {
				response.status(204).end();
			} else {
				response.json(result);
			}
		}
	} catch (error) {
		if (error instanceof DbError) {
			response.status(error.status).json({ status: error.status, message: error.message, data: error.data });

			return;
		}

		console.error('[db] request failed', error);
		response.status(500).json({ status: 500, message: 'Something went wrong while processing your request.', data: {} });
	}
};

const param = (request: Request, name: string) => String(request.params[name]);

export const createDbRouter = () => {
	ensureAdmin();

	const router = express.Router();

	router.use(express.json({ limit: '1mb' }));

	router.post('/collections/users/auth-with-password', authLimit, handle(request =>
		authWithPassword(String(request.body?.identity ?? ''), String(request.body?.password ?? ''))));

	router.post('/collections/users/auth-refresh', handle((request) => {
		const user = auth(request);

		if (!user) {
			throw new DbError(401, 'The request requires valid record authorization token.');
		}

		return authRefresh(user);
	}));

	router.post('/collections/users/request-password-reset', authLimit, handle((request) => {
		// No mail server is configured; an admin can reset the account instead.
		console.log(`[db] password reset requested for ${String(request.body?.email ?? '')} (email sending is not configured)`);
	}));

	router.post('/collections/users/records', authLimit);

	router.get('/collections/:collection/records', handle(request => listRecords(auth(request), param(request, 'collection'), {
		page: Number(request.query.page) || 1,
		perPage: Number(request.query.perPage) || 30,
		sort: typeof request.query.sort === 'string' ? request.query.sort : '',
		filter: typeof request.query.filter === 'string' ? request.query.filter : '',
	})));

	router.get('/collections/:collection/records/:id', handle(request =>
		getRecord(auth(request), param(request, 'collection'), param(request, 'id'))));

	router.post('/collections/:collection/records', handle(request =>
		createRecord(auth(request), param(request, 'collection'), request.body ?? {})));

	router.patch('/collections/:collection/records/:id', handle(request =>
		updateRecord(auth(request), param(request, 'collection'), param(request, 'id'), request.body ?? {})));

	router.delete('/collections/:collection/records/:id', handle((request) => {
		deleteRecord(auth(request), param(request, 'collection'), param(request, 'id'));
	}));

	// Only says which collection changed; the browser reloads through the
	// list endpoint, so access rules still decide what it sees.
	router.get('/events', (request, response) => {
		response.writeHead(200, {
			'Content-Type': 'text/event-stream',
			'Cache-Control': 'no-cache, no-transform',
			Connection: 'keep-alive',
		});
		response.write(': connected\n\n');

		const unsubscribe = onChange((event) => {
			response.write(`data: ${JSON.stringify(event)}\n\n`);
		});
		const keepalive = setInterval(() => response.write(': ping\n\n'), EVENTS_KEEPALIVE_MS);

		request.on('close', () => {
			clearInterval(keepalive);
			unsubscribe();
		});
	});

	router.use((_request, response) => {
		response.status(404).json({ status: 404, message: 'Route not found.', data: {} });
	});

	return router;
};
