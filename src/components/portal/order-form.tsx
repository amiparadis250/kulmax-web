'use client';

import { useState, type FormEvent } from 'react';
import { ArrowRight, Plus, Snowflake, Trash2, Package } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { errorMessage, isApiError } from '@/integrations/client';
import { createOrder, kigaliToday, updateOrder } from '@/integrations/orders';
import type { Order, OrderCreateBody, ServiceType } from '@/integrations/types';

type Line = { key: number; description: string; quantity: string };

let nextKey = 1;
const blankLine = (): Line => ({ key: nextKey++, description: '', quantity: '' });

/**
 * "New shipment" and "Edit request" (while pending). Goods are free-text lines; cold chain needs
 * the temperature range the goods must stay in. Contact details default to the account's.
 */
export function OrderForm({ order, onSaved, onCancel }: { order?: Order; onSaved: (order: Order) => void; onCancel?: () => void }) {
	const user = useAuth().user!;
	const [service, setService] = useState<ServiceType>(order?.service_type ?? 'cold_chain');
	const [lines, setLines] = useState<Line[]>(
		order ? order.lines.map((l) => ({ key: nextKey++, description: l.description, quantity: l.quantity })) : [blankLine()],
	);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const [fields, setFields] = useState<Record<string, string>>({});

	const setLine = (key: number, patch: Partial<Line>) => setLines((all) => all.map((l) => (l.key === key ? { ...l, ...patch } : l)));

	async function submit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const data = new FormData(e.currentTarget);
		const text = (name: string) => String(data.get(name) ?? '').trim();
		const num = (name: string) => (text(name) === '' ? null : Number(text(name)));
		const body: OrderCreateBody = {
			service_type: service,
			pickup_location: text('pickup_location'),
			destination: text('destination'),
			requested_collection_date: text('requested_collection_date') || null,
			client_notes: text('client_notes') || null,
			contact_name: text('contact_name') || null,
			contact_phone: text('contact_phone') || null,
			min_temp_c: service === 'cold_chain' ? num('min_temp_c') : null,
			max_temp_c: service === 'cold_chain' ? num('max_temp_c') : null,
			lines: lines.filter((l) => l.description.trim() || l.quantity.trim()).map((l) => ({ description: l.description.trim(), quantity: l.quantity.trim() })),
		};
		if (!body.lines.length) {
			setError('Add at least one item: what it is and how much.');
			return;
		}
		setBusy(true);
		setError('');
		setFields({});
		try {
			onSaved(order ? await updateOrder(order.id, body) : await createOrder(body));
		} catch (err) {
			if (isApiError(err) && err.status === 422) setFields(err.fieldErrors);
			setError(errorMessage(err, 'We couldn’t save your request. Please check the form.'));
		} finally {
			setBusy(false);
		}
	}

	const fieldError = (name: string) => (fields[name] ? <small className="field-error">{fields[name]}</small> : null);

	return (
		<form className="form-panel order-form" onSubmit={submit}>
			<h2>{order ? `Edit ${order.reference}` : 'Request a shipment'}</h2>
			<p className="panel-description">
				{order ? 'You can change your request until we confirm it.' : 'Tell us what to move. We confirm the collection date and price, then you can follow the order here.'}
			</p>

			<fieldset className="account-type">
				<legend>Type of goods</legend>
				{(['cold_chain', 'other'] as const).map((value) => (
					<label key={value} className={`check-label${service === value ? ' selected' : ''}`}>
						<input type="radio" name="service_type" value={value} checked={service === value} onChange={() => setService(value)} />
						{value === 'cold_chain' ? <><Snowflake size={15} /> Cold chain (temperature controlled)</> : <><Package size={15} /> Other goods</>}
					</label>
				))}
			</fieldset>

			<div className="form-grid">
				<label>Collection point<input name="pickup_location" required maxLength={255} defaultValue={order?.pickup_location} placeholder="e.g. Musanze, Kinigi dairy" />{fieldError('pickup_location')}</label>
				<label>Delivery point<input name="destination" required maxLength={255} defaultValue={order?.destination} placeholder="e.g. Kigali, Nyabugogo market" />{fieldError('destination')}</label>
				<label>Preferred collection date <span>(optional)</span>
					<input name="requested_collection_date" type="date" min={kigaliToday()} defaultValue={order?.requested_collection_date ?? ''} />
					{fieldError('requested_collection_date')}
				</label>
				{service === 'cold_chain' ? (
					<div className="temp-range">
						<label>Lowest °C<input name="min_temp_c" type="number" step="0.5" min={-40} max={30} required defaultValue={order?.min_temp_c ?? ''} placeholder="e.g. 2" />{fieldError('min_temp_c')}</label>
						<label>Highest °C<input name="max_temp_c" type="number" step="0.5" min={-40} max={30} required defaultValue={order?.max_temp_c ?? ''} placeholder="e.g. 8" />{fieldError('max_temp_c')}</label>
					</div>
				) : (
					<div />
				)}
			</div>

			<fieldset className="order-lines">
				<legend>What are we moving?</legend>
				{lines.map((line, i) => (
					<div key={line.key} className="order-line">
						<label>Item<input value={line.description} onChange={(e) => setLine(line.key, { description: e.target.value })} required maxLength={500} placeholder={i === 0 ? 'e.g. Fresh milk in cans' : 'Item'} /></label>
						<label>Quantity<input value={line.quantity} onChange={(e) => setLine(line.key, { quantity: e.target.value })} required maxLength={100} placeholder="e.g. 1,200 L or 20 boxes" /></label>
						{lines.length > 1 && (
							<button type="button" className="icon-button" aria-label={`Remove item ${i + 1}`} onClick={() => setLines((all) => all.filter((l) => l.key !== line.key))}>
								<Trash2 size={16} />
							</button>
						)}
					</div>
				))}
				{fieldError('lines')}
				{lines.length < 50 && (
					<button type="button" className="text-link add-line" onClick={() => setLines((all) => [...all, blankLine()])}>
						<Plus size={15} /> Add another item
					</button>
				)}
			</fieldset>

			<label>Anything we should know? <span>(optional)</span>
				<textarea name="client_notes" rows={3} maxLength={5000} defaultValue={order?.client_notes ?? ''} placeholder="Opening hours, loading help, access to the site…" />
			</label>

			<details className="contact-override">
				<summary>Contact for this shipment: {order?.contact_name ?? user.full_name}, {order?.contact_phone ?? user.phone}</summary>
				<div className="form-grid">
					<label>Contact name<input name="contact_name" maxLength={255} defaultValue={order?.contact_name ?? user.full_name} /></label>
					<label>Contact phone<input name="contact_phone" type="tel" maxLength={30} defaultValue={order?.contact_phone ?? user.phone} />{fieldError('contact_phone')}</label>
				</div>
			</details>

			<div className="form-actions">
				<button className="button primary" disabled={busy}>{busy ? 'Sending…' : order ? 'Save changes' : 'Send request'} <ArrowRight size={18} /></button>
				{onCancel && <button type="button" className="button secondary" onClick={onCancel}>Back</button>}
			</div>
			{error && <p className="error" role="alert">{error}</p>}
		</form>
	);
}
