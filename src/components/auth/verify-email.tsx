'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { verifyEmail } from '@/integrations/auth';
import { errorMessage } from '@/integrations/client';

/** `/verify-email?token=…`: the link from the signup / email-change email. */
export function VerifyEmail() {
	const token = useSearchParams().get('token') ?? '';
	const [state, setState] = useState<{ status: 'working' | 'done' | 'failed'; email?: string; error?: string }>({ status: 'working' });
	const started = useRef(false);

	useEffect(() => {
		// The token is single use: React's development double-run must not spend it twice.
		if (started.current) return;
		started.current = true;
		if (!token) {
			setState({ status: 'failed', error: 'This link is incomplete. Open the link from your email again.' });
			return;
		}
		verifyEmail(token).then(
			(client) => setState({ status: 'done', email: client.email }),
			(error: unknown) => setState({ status: 'failed', error: errorMessage(error) }),
		);
	}, [token]);

	return (
		<section className="section token-page">
			<div className="form-panel">
				<p className="eyebrow">EMAIL CONFIRMATION</p>
				{state.status === 'working' && <h2>Confirming your email…</h2>}
				{state.status === 'done' && (
					<>
						<h2>Your email is confirmed.</h2>
						<p className="success" role="status"><CheckCircle2 size={18} /> {state.email} is now verified. You can request shipments from your portal.</p>
						<Link href="/portal" className="button primary">Open my portal <ArrowRight size={18} /></Link>
					</>
				)}
				{state.status === 'failed' && (
					<>
						<h2>We couldn’t confirm your email.</h2>
						<p className="error" role="alert">{state.error} Links expire after 48 hours and work once.</p>
						<p className="muted">Sign in and use “Send the link again” on your portal to get a new one.</p>
						<Link href="/login" className="button primary">Sign in <ArrowRight size={18} /></Link>
					</>
				)}
			</div>
		</section>
	);
}
