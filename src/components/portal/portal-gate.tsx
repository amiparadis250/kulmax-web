'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Dashboard } from '@/components/portal/dashboard';

export function PortalLoading() {
	return <main className="portal-loading"><p>Opening your secure customer portal…</p></main>;
}

/**
 * The session lives in localStorage, so the server cannot see it: the portal is guarded here in
 * the browser, and nothing client-specific is ever server-rendered. The backend checks the token
 * on every request anyway. Signed-out visitors go to /login and come back to the same tab.
 */
export function PortalGate() {
	const router = useRouter();
	const params = useSearchParams();
	const { user, isLoading } = useAuth();

	useEffect(() => {
		if (isLoading || user) return;
		const search = params.toString();
		router.replace(`/login?next=${encodeURIComponent(`/portal${search ? `?${search}` : ''}`)}`);
	}, [isLoading, user, router, params]);

	if (!user) return <PortalLoading />;
	return <Dashboard />;
}
