/**
 * The one HTTP client for the backend's client-portal routes (`${NEXT_PUBLIC_API_URL}/api/v1/client`).
 * Same contract as the staff app's client: errors come back as `ApiError` with the backend's
 * `{error: {code, message, details}}`, and an expired access token is refreshed once (shared by
 * every request that hit it) and the request retried. A failed refresh ends the session.
 *
 *   const me = await api.get<ClientMe>('/me');
 */
import { readSession, writeSession } from './session';
import type { ClientTokens } from './types';

export const apiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').replace(/\/+$/, '');

type Options = { body?: unknown; signal?: AbortSignal; token?: string | null; auth?: boolean };

export class ApiError extends Error {
	constructor(
		public status: number,
		public code: string,
		message: string,
		public details: Record<string, unknown> = {},
	) {
		super(message);
		this.name = 'ApiError';
	}

	/** Per-field messages from a 422 (`details.errors` from FastAPI validation, or `details.fields`). */
	get fieldErrors(): Record<string, string> {
		const fields = this.details.fields;
		if (fields && typeof fields === 'object' && !Array.isArray(fields)) {
			return Object.fromEntries(Object.entries(fields as Record<string, unknown>).map(([k, v]) => [k, String(v)]));
		}
		const errors = this.details.errors;
		if (Array.isArray(errors)) {
			return Object.fromEntries(
				errors.flatMap((e: { loc?: unknown[]; msg?: string }) => {
					const field = Array.isArray(e.loc) ? e.loc.at(-1) : undefined;
					// Model-level checks ("company_name is required…") arrive without a field: keep them.
					return e.msg ? [[typeof field === 'string' && field !== 'body' ? field : 'form', e.msg.replace(/^Value error, /, '')]] : [];
				}),
			);
		}
		return {};
	}
}

export const isApiError = (error: unknown): error is ApiError => error instanceof ApiError;

/** Text to show for any failed call: the backend's message, or a plain fallback. */
export function errorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
	if (!isApiError(error)) return fallback;
	if (error.status === 0) return 'We can’t reach KulMax right now. Check your connection and try again.';
	if (error.status === 422) {
		const first = Object.values(error.fieldErrors)[0];
		return first ?? error.message ?? fallback;
	}
	return error.message || fallback;
}

type Raw = { status: number; body: unknown };

async function send(method: string, path: string, { body, signal }: Options, token: string | null): Promise<Raw> {
	let response: Response;
	try {
		response = await fetch(`${apiUrl}/api/v1/client${path}`, {
			method,
			signal,
			headers: {
				Accept: 'application/json',
				...(body !== undefined && { 'Content-Type': 'application/json' }),
				...(token && { Authorization: `Bearer ${token}` }),
			},
			body: body === undefined ? undefined : JSON.stringify(body),
		});
	} catch (error) {
		if ((error as Error)?.name === 'AbortError') throw error;
		return { status: 0, body: null };
	}
	const type = response.headers.get('content-type') ?? '';
	const data = response.status === 204 ? null : type.includes('json') ? await response.json().catch(() => null) : await response.text();
	return { status: response.status, body: data };
}

function toError(raw: Raw): ApiError {
	if (raw.status === 0) return new ApiError(0, 'network_error', 'Network error');
	const error = (raw.body as { error?: { code?: string; message?: string; details?: Record<string, unknown> } } | null)?.error;
	return new ApiError(raw.status, error?.code ?? 'http_error', error?.message ?? `Request failed (${raw.status})`, error?.details ?? {});
}

let refreshing: Promise<boolean> | null = null;

/** Swaps the refresh token for a new pair (the backend rotates it on every use). */
function refreshSession(): Promise<boolean> {
	refreshing ??= (async () => {
		const session = readSession();
		if (!session) return false;
		const raw = await send('POST', '/auth/refresh', { body: { refresh_token: session.refresh_token } }, null);
		if (raw.status !== 200) return false;
		const tokens = raw.body as ClientTokens;
		writeSession({ ...session, access_token: tokens.access_token, refresh_token: tokens.refresh_token });
		return true;
	})().finally(() => {
		refreshing = null;
	});
	return refreshing;
}

/** `auth: false` for public routes (login, signup, forgot password, contact form). */
export async function request<T>(method: string, path: string, options: Options = {}): Promise<T> {
	const useSession = options.auth !== false;
	const token = options.token ?? (useSession ? (readSession()?.access_token ?? null) : null);
	let raw = await send(method, path, options, token);
	if (raw.status === 401 && token && useSession && !options.token) {
		const code = (raw.body as { error?: { code?: string } } | null)?.error?.code;
		if (code === 'token_expired' && (await refreshSession())) {
			raw = await send(method, path, options, readSession()?.access_token ?? null);
		}
		if (raw.status === 401) writeSession(null);
	}
	if (raw.status < 200 || raw.status >= 300) throw toError(raw);
	return raw.body as T;
}

export const api = {
	get: <T>(path: string, options?: Omit<Options, 'body'>) => request<T>('GET', path, options),
	post: <T>(path: string, body?: unknown, options?: Omit<Options, 'body'>) => request<T>('POST', path, { ...options, body }),
	patch: <T>(path: string, body?: unknown, options?: Omit<Options, 'body'>) => request<T>('PATCH', path, { ...options, body }),
};
