'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { forgotPassword, login, signup } from '@/integrations/auth';
import { errorMessage, isApiError } from '@/integrations/client';
import { BUSINESS_CATEGORIES, TRANSPORT_TYPES, businessCategoryLabels, transportNeededLabels } from '@/integrations/labels';
import type { BusinessCategory, ClientType, SignupBody, TransportNeeded } from '@/integrations/types';

type Mode = 'login' | 'signup' | 'reset';

const text = (data: FormData, name: string) => String(data.get(name) ?? '').trim();
const optional = (data: FormData, name: string) => text(data, name) || null;

/** Where to go after signing in: only back into the portal, never to another site. */
const safeNext = (next: string | null) => (next?.startsWith('/portal') ? next : '/portal');

function signupBody(data: FormData, type: ClientType): SignupBody {
	const business = type === 'business';
	return {
		type,
		full_name: text(data, 'full_name'),
		company_name: business ? text(data, 'company_name') : null,
		email: text(data, 'email'),
		phone: text(data, 'phone'),
		password: String(data.get('password') ?? ''),
		address: optional(data, 'address'),
		business_category: business ? ((optional(data, 'business_category') as BusinessCategory | null) ?? null) : null,
		tin_number: business ? optional(data, 'tin_number') : null,
		transport_needed: (optional(data, 'transport_needed') as TransportNeeded | null) ?? null,
	};
}

export function AuthForm() {
	const [mode, setMode] = useState<Mode>('login');
	const [type, setType] = useState<ClientType>('business');
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
	const [message, setMessage] = useState('');
	const router = useRouter();
	const params = useSearchParams();

	async function submit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const data = new FormData(e.currentTarget);
		setBusy(true);
		setError('');
		setFieldErrors({});
		setMessage('');
		try {
			const email = text(data, 'email');
			const password = String(data.get('password') ?? '');
			if (mode === 'reset') {
				setMessage((await forgotPassword(email)).message);
			} else if (mode === 'signup') {
				const { message: sent } = await signup(signupBody(data, type));
				// The account works before the email is verified, so sign straight in. If the email
				// already had an account, signing in fails and the "check your email" note stays.
				try {
					await login(email, password);
					router.push('/portal');
				} catch {
					setMessage(sent);
				}
			} else {
				await login(email, password);
				router.push(safeNext(params.get('next')));
			}
		} catch (err) {
			if (isApiError(err) && err.status === 422) setFieldErrors(err.fieldErrors);
			setError(
				isApiError(err) && err.status === 401
					? 'We couldn’t sign you in. Check your email and password and try again.'
					: errorMessage(err, mode === 'signup' ? 'We couldn’t create your account. Please check the form and try again.' : 'Please try again.'),
			);
		} finally {
			setBusy(false);
		}
	}

	function change(next: Mode) {
		setMode(next);
		setError('');
		setFieldErrors({});
		setMessage('');
	}

	const fieldError = (name: string) => (fieldErrors[name] ? <small className="field-error">{fieldErrors[name]}</small> : null);

	return (
		<section className="auth-layout section">
			<div className="auth-story">
				<p className="eyebrow">YOUR KULMAX CUSTOMER PORTAL</p>
				<h1>Your logistics.<br />One place.</h1>
				<p>Request shipments, follow your orders and keep your account details together.</p>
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
							<fieldset className="account-type">
								<legend>Account type</legend>
								{(['business', 'individual'] as const).map((value) => (
									<label key={value} className={`check-label${type === value ? ' selected' : ''}`}>
										<input type="radio" name="type" value={value} checked={type === value} onChange={() => setType(value)} />
										{value === 'business' ? 'Business' : 'Individual'}
									</label>
								))}
							</fieldset>
							<div className="form-grid">
								{type === 'business' && (
									<label>Business / Company name<input name="company_name" required autoComplete="organization" maxLength={255} placeholder="Your business" />{fieldError('company_name')}</label>
								)}
								<label className={type === 'business' ? undefined : 'full'}>
									{type === 'business' ? 'Contact person' : 'Full name'}
									<input name="full_name" required autoComplete="name" maxLength={255} placeholder="Full name" />
									{fieldError('full_name')}
								</label>
								<label>Email address<input name="email" type="email" required autoComplete="email" placeholder="you@company.com" />{fieldError('email')}</label>
								<label>Phone number<input name="phone" type="tel" required autoComplete="tel" maxLength={30} placeholder="e.g. 0788 123 456" />{fieldError('phone')}</label>
								<label className="full">
									{type === 'business' ? 'Business address' : 'Address'} <span>(optional)</span>
									<input name="address" autoComplete="street-address" maxLength={1000} placeholder="Street, city, district" />
								</label>
								{type === 'business' && (
									<>
										<label>Business category <span>(optional)</span>
											<select name="business_category" defaultValue="">
												<option value="">Select if applicable</option>
												{BUSINESS_CATEGORIES.map((c) => <option key={c} value={c}>{businessCategoryLabels[c]}</option>)}
											</select>
										</label>
										<label>TIN number <span>(optional)</span><input name="tin_number" inputMode="numeric" maxLength={30} placeholder="9 digits, e.g. 102345678" />{fieldError('tin_number')}</label>
									</>
								)}
								<label className="full">Transport needed
									<select name="transport_needed" required defaultValue="">
										<option value="">Select a service</option>
										{TRANSPORT_TYPES.map((t) => <option key={t} value={t}>{transportNeededLabels[t]}</option>)}
									</select>
								</label>
							</div>
							<label>Password <span>(at least 8 characters)</span><input name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" />{fieldError('password')}</label>
							<label className="check-label"><input type="checkbox" required /> I agree to the <Link href="/privacy">privacy notice</Link>.</label>
						</>
					)}
					{mode === 'login' && (
						<>
							<label>Email address<input name="email" type="email" required autoComplete="email" /></label>
							<label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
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
