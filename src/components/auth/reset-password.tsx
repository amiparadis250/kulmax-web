'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { resetPassword } from '@/integrations/auth';
import { errorMessage } from '@/integrations/client';

/** `/reset-password?token=…`: the link from the "reset your password" email. */
export function ResetPassword() {
	const token = useSearchParams().get('token') ?? '';
	const [busy, setBusy] = useState(false);
	const [done, setDone] = useState(false);
	const [error, setError] = useState('');

	async function submit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const data = new FormData(e.currentTarget);
		const password = String(data.get('password') ?? '');
		if (password !== String(data.get('confirm') ?? '')) {
			setError('The two passwords are not the same.');
			return;
		}
		setBusy(true);
		setError('');
		try {
			await resetPassword(token, password);
			setDone(true);
		} catch (err) {
			setError(errorMessage(err));
		} finally {
			setBusy(false);
		}
	}

	return (
		<section className="section token-page">
			<div className="form-panel">
				<p className="eyebrow">PASSWORD RESET</p>
				{done ? (
					<>
						<h2>Your password is changed.</h2>
						<p className="success" role="status"><CheckCircle2 size={18} /> Sign in with your new password. You were signed out on every other device.</p>
						<Link href="/login" className="button primary">Sign in <ArrowRight size={18} /></Link>
					</>
				) : !token ? (
					<>
						<h2>This link is incomplete.</h2>
						<p className="error" role="alert">Open the link from your email again, or ask for a new one from the sign-in page.</p>
						<Link href="/login" className="button primary">Go to sign in <ArrowRight size={18} /></Link>
					</>
				) : (
					<form onSubmit={submit}>
						<h2>Choose a new password.</h2>
						<label>New password <span>(at least 8 characters)</span><input name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" /></label>
						<label>Repeat the new password<input name="confirm" type="password" required minLength={8} maxLength={128} autoComplete="new-password" /></label>
						<button className="button primary" disabled={busy}>{busy ? 'Please wait…' : 'Save new password'} <ArrowRight size={18} /></button>
						{error && <p className="error" role="alert">{error} Reset links expire after one hour and work once.</p>}
					</form>
				)}
			</div>
		</section>
	);
}
