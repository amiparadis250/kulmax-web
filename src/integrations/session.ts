/**
 * The signed-in client's session: the backend tokens (`/api/v1/client/auth/login`) and the
 * `/client/me` profile, kept in localStorage so a reload stays signed in. React reads it through
 * `useSyncExternalStore` (see `hooks/use-auth.ts`). The server never sees it, so pages that use it
 * are guarded in the browser (`portal-gate.tsx`).
 */
import type { ClientMe } from './types';

export type ClientSession = { access_token: string; refresh_token: string; client: ClientMe };

const KEY = 'kulmax:client-session';
const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cached: ClientSession | null = null;

const isSession = (value: unknown): value is ClientSession =>
	typeof value === 'object' &&
	value !== null &&
	typeof (value as ClientSession).access_token === 'string' &&
	typeof (value as ClientSession).refresh_token === 'string' &&
	typeof (value as ClientSession).client?.id === 'string';

export function readSession(): ClientSession | null {
	if (typeof window === 'undefined') return null;
	let raw: string | null = null;
	try {
		raw = window.localStorage.getItem(KEY);
	} catch {
		raw = null;
	}
	if (raw !== cachedRaw) {
		cachedRaw = raw;
		try {
			const parsed: unknown = raw ? JSON.parse(raw) : null;
			cached = isSession(parsed) ? parsed : null;
		} catch {
			cached = null;
		}
	}
	return cached;
}

const notify = () => listeners.forEach((listener) => listener());

export function writeSession(session: ClientSession | null) {
	try {
		if (session) window.localStorage.setItem(KEY, JSON.stringify(session));
		else window.localStorage.removeItem(KEY);
	} catch {
		// Storage blocked (private mode): the session lasts until the tab closes.
	}
	notify();
}

/** Updates the stored profile after `/me` changes, keeping the tokens. */
export function updateSessionClient(client: ClientMe) {
	const session = readSession();
	if (session) writeSession({ ...session, client });
}

export function subscribeSession(listener: () => void) {
	listeners.add(listener);
	window.addEventListener('storage', listener);
	return () => {
		listeners.delete(listener);
		window.removeEventListener('storage', listener);
	};
}
