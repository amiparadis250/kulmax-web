import 'server-only';
import { DbError, verifyToken } from '@/lib/db.server';

const AUTH_ATTEMPTS = 10;
const AUTH_WINDOW_MS = 60 * 1000; // 1 minute
const BODY_LIMIT_BYTES = 1024 * 1024; // 1 MB, as the old Express JSON parser allowed

export const errorResponse = (status: number, message: string, data: Record<string, unknown> = {}) =>
	Response.json({ status, message, data }, { status });

/**
 * The visitor's address as the proxy in front of the app reports it. Without a
 * proxy every request shares the `unknown` bucket.
 */
const clientAddress = (request: Request) =>
	request.headers.get('x-real-ip')?.trim()
	|| request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
	|| 'unknown';

type Attempts = Map<string, { count: number; reset: number }>;

const globalAttempts = globalThis as typeof globalThis & { __kulmaxAuthAttempts?: Attempts };

/** A small per-IP brake on password guessing and sign-up spam. Returns false once spent. */
export const allowAuthAttempt = (request: Request): boolean => {
	const attempts = (globalAttempts.__kulmaxAuthAttempts ??= new Map());
	const key = clientAddress(request);
	const now = Date.now();
	const entry = attempts.get(key);

	if (!entry || entry.reset < now) {
		attempts.set(key, { count: 1, reset: now + AUTH_WINDOW_MS });

		return true;
	}

	entry.count += 1;

	return entry.count <= AUTH_ATTEMPTS;
};

/** The signed-in user for the request's bearer token, or null. */
export const authFrom = (request: Request) => verifyToken(request.headers.get('authorization'));

/** Reads a JSON object body, capped at 1 MB. An empty body reads as `{}`. */
export const readJson = async (request: Request): Promise<Record<string, unknown>> => {
	const declared = Number(request.headers.get('content-length'));

	if (Number.isFinite(declared) && declared > BODY_LIMIT_BYTES) {
		throw new DbError(413, 'Request entity too large.');
	}

	const text = await request.text();

	if (text.length > BODY_LIMIT_BYTES) {
		throw new DbError(413, 'Request entity too large.');
	}

	if (!text.trim()) {
		return {};
	}

	try {
		const body: unknown = JSON.parse(text);

		return typeof body === 'object' && body !== null && !Array.isArray(body) ? body as Record<string, unknown> : {};
	} catch {
		throw new DbError(400, 'Invalid JSON body.');
	}
};

/** Runs a handler and turns its result, or a thrown `DbError`, into the API's response shape. */
export const handle = async (run: () => unknown): Promise<Response> => {
	try {
		const result = await run();

		if (result instanceof Response) {
			return result;
		}

		return result === undefined ? new Response(null, { status: 204 }) : Response.json(result);
	} catch (error) {
		if (error instanceof DbError) {
			return errorResponse(error.status, error.message, error.data);
		}

		console.error('[db] request failed', error);

		return errorResponse(500, 'Something went wrong while processing your request.');
	}
};
