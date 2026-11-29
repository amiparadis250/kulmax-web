'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/db-client';

const BUSINESS_CATEGORIES = ['Agriculture', 'Hospitality', 'Food & Beverage', 'Retail', 'Other'];
const TRANSPORT_TYPES = [
	'Refrigerated transport',
	'Fresh produce transport',
	'Food delivery',
	'Parcel delivery',
	'Other',
];

export function AuthForm() {
	const [mode, setMode] = useState<'login' | 'signup' | 'reset'>('login');
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const [message, setMessage] = useState('');
	const auth = useAuth();
	const router = useRouter();
	const params = useSearchParams();

	async function submit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const data = new FormData(e.currentTarget);
		setBusy(true);
		setError('');
		setMessage('');
		try {
			const email = String(data.get('email'));
			const password = String(data.get('password') ?? '');
			if (mode === 'reset') {
				await db.collection('users').requestPasswordReset(email);
				setMessage('If an account exists for this email, you’ll receive a link to set your password.');
			} else {
				if (mode === 'signup') {
					await auth.signup(email, password, {
						name: String(data.get('name') ?? ''),
						company: String(data.get('company') ?? ''),
						phone: String(data.get('phone') ?? ''),
						business_address: String(data.get('business_address') ?? ''),
						business_category: String(data.get('business_category') ?? ''),
						tin_number: String(data.get('tin_number') ?? ''),
						transport_needed: String(data.get('transport_needed') ?? ''),
					});
				} else {
					await auth.login(email, password);
				}
				const next = params.get('next');
				router.push(next?.startsWith('/portal') || next?.startsWith('/tracking') ? next : '/portal');
			}
		} catch {
			setError(
				mode === 'login'
					? 'We couldn’t sign you in. Check your email and password and try again.'
					: mode === 'signup'
						? 'We couldn’t create your account. Use a valid email and a password of at least 8 characters, and complete all required fields. If you already have an account, sign in.'
						: 'We couldn’t send the reset email. Please try again.',
			);
		} finally {
			setBusy(false);
		}
	}

	function change(next: typeof mode) {
		setMode(next);
		setError('');
		setMessage('');
	}

	return (
		<section className="auth-layout section">
			<div className="auth-story">
				<p className="eyebrow">YOUR KULMAX CUSTOMER PORTAL</p>
				<h1>Your logistics.<br />One place.</h1>
				<p>Request shipments, follow your parcels and keep your delivery details together.</p>
				<div className="auth-security">
					<ShieldCheck size={25} />
					<span>Your account. Your shipments.<br />Your information stays private.</span>
				</div>
			</div>
			<div className="form-panel auth-panel">
				<h2>{mode === 'login' ? 'Welcome back.' : mode === 'signup' ? 'Let’s get you moving.' : 'Reset your password.'}</h2>
				<p>{mode === 'login' ? 'Sign in to your customer account.' : mode === 'signup' ? 'Create your free KulMax customer account.' : 'We’ll email you a secure password reset link.'}</p>
				<form onSubmit={submit}>
					{mode === 'signup' && (
						<>
							<div className="form-grid">
								<label>Business / Company name<input name="company" required autoComplete="organization" maxLength={200} placeholder="Your business" /></label>
								<label>Contact person<input name="name" required autoComplete="name" maxLength={255} placeholder="Full name" /></label>
								<label>Email address<input name="email" type="email" required autoComplete="email" placeholder="you@company.com" /></label>
								<label>Phone number<input name="phone" type="tel" required autoComplete="tel" maxLength={60} placeholder="Including country code" /></label>
								<label className="full">Business address<input name="business_address" required autoComplete="street-address" maxLength={1000} placeholder="Street, city, district" /></label>
								<label>Business category <span>(optional)</span>
									<select name="business_category" defaultValue="">
										<option value="">Select if applicable</option>
										{BUSINESS_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
									</select>
								</label>
								<label>TIN number <span>(optional)</span><input name="tin_number" maxLength={100} placeholder="Tax identification number" /></label>
								<label className="full">Transport needed
									<select name="transport_needed" required defaultValue="">
										<option value="">Select a service</option>
										{TRANSPORT_TYPES.map((t) => <option key={t}>{t}</option>)}
									</select>
								</label>
							</div>
							<label>Password<input name="password" type="password" required minLength={8} autoComplete="new-password" /></label>
							<label className="check-label"><input type="checkbox" required /> I agree to the <Link href="/privacy">privacy notice</Link>.</label>
						</>
					)}
					{mode === 'login' && (
						<>
							<label>Email address<input name="email" type="email" required autoComplete="email" /></label>
							<label>Password<input name="password" type="password" required minLength={8} autoComplete="current-password" /></label>
							<button type="button" className="text-link auth-reset" onClick={() => change('reset')}>Forgot password?</button>
						</>
					)}
					{mode === 'reset' && (
						<label>Email address<input name="email" type="email" required autoComplete="email" /></label>
					)}
					<button className="button primary" disabled={busy}>
						{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : mode === 'signup' ? 'Create account' : 'Send reset link'}
						<ArrowRight size={18} />
					</button>
					{error && <p className="error" role="alert">{error}</p>}
					{message && <p className="success" role="status">{message}</p>}
				</form>
				<div className="auth-switch">
					{mode === 'login' ? (
						<><span>New to KulMax?</span><button onClick={() => change('signup')}>Create an account</button></>
					) : (
						<button onClick={() => change('login')}>Back to sign in</button>
					)}
				</div>
			</div>
		</section>
	);
}
