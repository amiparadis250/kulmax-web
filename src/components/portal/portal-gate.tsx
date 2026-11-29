'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { db, type RecordModel } from '@/lib/db-client';
import { Dashboard } from '@/components/portal/dashboard';

export function PortalLoading() {
	return <main className="portal-loading"><p>Opening your secure customer portal…</p></main>;
}

/**
 * The session lives in localStorage, so the server cannot see it: the portal is
 * guarded here in the browser, and nothing user-specific is ever server-rendered.
 * Signed-out visitors go to /login and come back to the same tab afterwards.
 */
export function PortalGate() {
	const router = useRouter();
	const params = useSearchParams();
	const [user, setUser] = useState<RecordModel | null>(null);

	useEffect(() => {
		const { record } = db.authStore;

		if (!db.authStore.isValid || !record) {
			const search = params.toString();

			router.replace(`/login?next=${encodeURIComponent(`/portal${search ? `?${search}` : ''}`)}`);

			return;
		}

		setUser(record);

		return db.authStore.onChange((_token, next) => {
			if (!next) {
				setUser(null);
			}
		});
	}, [router, params]);

	if (!user) {
		return <PortalLoading />;
	}

	return <Dashboard owner={user.id} />;
}
