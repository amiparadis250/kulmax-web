'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { login, logout } from '@/integrations/auth';
import { readSession, subscribeSession } from '@/integrations/session';

// `undefined` on the server and during hydration means "not known yet".
const getServerSnapshot = () => undefined;

/**
 * The signed-in client (backend `/api/v1/client`): `user`, `isAuthed`, `isLoading`, `login`,
 * `logout`. The session lives in localStorage, which the server cannot read, so it is known only
 * after hydration: render a loading state while `isLoading`, not the signed-out state.
 */
export function useAuth() {
	const session = useSyncExternalStore(subscribeSession, readSession, getServerSnapshot);
	return useMemo(
		() => ({
			user: session?.client ?? null,
			isAuthed: Boolean(session),
			isLoading: session === undefined,
			login,
			logout,
		}),
		[session],
	);
}

export default useAuth;
