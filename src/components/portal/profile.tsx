'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { changeEmail, updateProfile } from '@/integrations/auth';
import { errorMessage, isApiError } from '@/integrations/client';
import { BUSINESS_CATEGORIES, TRANSPORT_TYPES, businessCategoryLabels, transportNeededLabels } from '@/integrations/labels';
import type { BusinessCategory, ClientType, ProfileUpdateBody, TransportNeeded } from '@/integrations/types';

type Status = { busy: boolean; ok: string; error: string; fields: Record<string, string> };
const idle: Status = { busy: false, ok: '', error: '', fields: {} };

/** Runs one form's request and keeps its own busy / success / error state. */
function useAction() {
	const [status, setStatus] = useState<Status>(idle);
	const run = async (action: () => Promise<string>, form?: HTMLFormElement) => {
		setStatus({ ...idle, busy: true });
		try {
			const ok = await action();
			setStatus({ ...idle, ok });
			form?.reset();
		} catch (error) {
			setStatus({ ...idle, error: errorMessage(error), fields: isApiError(error) && error.status === 422 ? error.fieldErrors : {} });
		}
	};
	const fail = (error: string) => setStatus({ ...idle, error });
	return { status, run, fail };
}

const Feedback = ({ status }: { status: Status }) => (
	<>
		{status.ok && <p className="success" role="status"><CheckCircle2 size={18} /> {status.ok}</p>}
		{status.error && <p className="error" role="alert">{status.error}</p>}
	</>
);

const text = (data: FormData, name: string) => String(data.get(name) ?? '').trim();

/** "My account": details, password and email (backend `PATCH /me`, `POST /me/change-email`). */
export function Profile() {
	const user = useAuth().user!;
	const [type, setType] = useState<ClientType>(user.type);
	const details = useAction();
	const password = useAction();
	const email = useAction();

	const saveDetails = (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		const data = new FormData(e.currentTarget);
		const business = type === 'business';
		const body: ProfileUpdateBody = {
			type,
			full_name: text(data, 'full_name'),
			phone: text(data, 'phone'),
			address: text(data, 'address') || null,
			transport_needed: (text(data, 'transport_needed') as TransportNeeded) || null,
			...(business && {
				company_name: text(data, 'company_name'),
				business_category: (text(data, 'business_category') as BusinessCategory) || null,
				tin_number: text(data, 'tin_number') || null,
			}),
		};
		void details.run(async () => {
			await updateProfile(body);
			return 'Your details are saved.';
		});
	};

	const savePassword = (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		const form = e.currentTarget;
		const data = new FormData(form);
		if (String(data.get('new_password')) !== String(data.get('confirm'))) {
			password.fail('The two new passwords are not the same.');
			return;
		}
		void password.run(async () => {
			await updateProfile({ new_password: String(data.get('new_password')), current_password: String(data.get('current_password')) });
			return 'Your password is changed.';
		}, form);
	};

	const saveEmail = (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		const form = e.currentTarget;
		const data = new FormData(form);
		void email.run(async () => (await changeEmail(text(data, 'new_email'), String(data.get('current_password')))).message, form);
	};

	const fieldError = (status: Status, name: string) => (status.fields[name] ? <small className="field-error">{status.fields[name]}</small> : null);

	return (
		<div className="profile-grid">
			<form className="form-panel" onSubmit={saveDetails}>
				<h3>Your details</h3>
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
						<label>Business / Company name<input name="company_name" required maxLength={255} defaultValue={user.company_name ?? ''} />{fieldError(details.status, 'company_name')}</label>
					)}
					<label className={type === 'business' ? undefined : 'full'}>
						{type === 'business' ? 'Contact person' : 'Full name'}
						<input name="full_name" required maxLength={255} defaultValue={user.full_name} />
						{fieldError(details.status, 'full_name')}
					</label>
					<label>Phone number<input name="phone" type="tel" required maxLength={30} defaultValue={user.phone} />{fieldError(details.status, 'phone')}</label>
					<label>Address <span>(optional)</span><input name="address" maxLength={1000} defaultValue={user.address ?? ''} /></label>
					{type === 'business' && (
						<>
							<label>Business category <span>(optional)</span>
								<select name="business_category" defaultValue={user.business_category ?? ''}>
									<option value="">Not set</option>
									{BUSINESS_CATEGORIES.map((c) => <option key={c} value={c}>{businessCategoryLabels[c]}</option>)}
								</select>
							</label>
							<label>TIN number <span>(optional)</span><input name="tin_number" inputMode="numeric" maxLength={30} defaultValue={user.tin_number ?? ''} />{fieldError(details.status, 'tin_number')}</label>
						</>
					)}
					<label className="full">Transport needed <span>(optional)</span>
						<select name="transport_needed" defaultValue={user.transport_needed ?? ''}>
							<option value="">Not set</option>
							{TRANSPORT_TYPES.map((t) => <option key={t} value={t}>{transportNeededLabels[t]}</option>)}
						</select>
					</label>
				</div>
				{type === 'individual' && user.type === 'business' && <p className="form-hint">Switching to an individual account removes the company name, category and TIN.</p>}
				<button className="button primary" disabled={details.status.busy}>{details.status.busy ? 'Saving…' : 'Save details'}</button>
				<Feedback status={details.status} />
			</form>

			<form className="form-panel" onSubmit={savePassword}>
				<h3>Change password</h3>
				<div className="form-grid">
					<label className="full">Current password<input name="current_password" type="password" required autoComplete="current-password" /></label>
					<label>New password <span>(at least 8 characters)</span><input name="new_password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" /></label>
					<label>Repeat the new password<input name="confirm" type="password" required minLength={8} maxLength={128} autoComplete="new-password" /></label>
				</div>
				<button className="button primary" disabled={password.status.busy}>{password.status.busy ? 'Saving…' : 'Change password'}</button>
				<Feedback status={password.status} />
			</form>

			<form className="form-panel" onSubmit={saveEmail}>
				<h3>Change email</h3>
				<p className="form-hint">Your sign-in email is {user.email}. We send a link to the new address; it changes only when you open that link.</p>
				<div className="form-grid">
					<label>New email<input name="new_email" type="email" required autoComplete="email" />{fieldError(email.status, 'new_email')}</label>
					<label>Current password<input name="current_password" type="password" required autoComplete="current-password" /></label>
				</div>
				<button className="button primary" disabled={email.status.busy}>{email.status.busy ? 'Sending…' : 'Send confirmation link'}</button>
				<Feedback status={email.status} />
			</form>
		</div>
	);
}
