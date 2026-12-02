'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, Pencil, Send, Snowflake, X } from 'lucide-react';
import { useApiData } from '@/hooks/use-api-data';
import { errorMessage } from '@/integrations/client';
import { cancelOrder, fmtDay, fmtWhen, getOrder, listMessages, listPayments, markMessagesRead, paymentMethodLabels, rwf, sendMessage } from '@/integrations/orders';
import type { Order } from '@/integrations/types';
import { OrderForm } from './order-form';
import { StatusBadge } from './orders-list';

const STEPS = [
	{ key: 'created_at', label: 'Request sent' },
	{ key: 'confirmed_at', label: 'Confirmed' },
	{ key: 'dispatched_at', label: 'On the way' },
	{ key: 'delivered_at', label: 'Delivered' },
] as const;

/** The order's thread with Kulmax. Opening it marks Kulmax's messages as read. */
function Thread({ order }: { order: Order }) {
	const messages = useApiData(() => listMessages(order.id), order.id);
	const [body, setBody] = useState('');
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const end = useRef<HTMLLIElement>(null);
	const closed = order.status === 'rejected' || order.status === 'cancelled';

	useEffect(() => {
		if (messages.data?.items.some((m) => m.sender_type === 'staff' && !m.read)) void markMessagesRead(order.id).catch(() => undefined);
		end.current?.scrollIntoView({ block: 'nearest' });
	}, [messages.data, order.id]);

	async function send(e: FormEvent) {
		e.preventDefault();
		if (!body.trim()) return;
		setBusy(true);
		setError('');
		try {
			await sendMessage(order.id, body.trim());
			setBody('');
			await messages.reload();
		} catch (err) {
			setError(errorMessage(err));
		} finally {
			setBusy(false);
		}
	}

	return (
		<section className="form-panel thread">
			<h3>Messages with Kulmax</h3>
			{messages.error ? (
				<p className="error">{errorMessage(messages.error)} <button onClick={() => void messages.reload()}>Try again</button></p>
			) : messages.isLoading && !messages.data ? (
				<p className="loading">Loading messages…</p>
			) : !messages.data?.items.length ? (
				<p className="muted">No messages yet. Ask us anything about this shipment.</p>
			) : (
				<ol className="messages">
					{messages.data.items.map((m) => (
						<li key={m.id} className={m.sender_type === 'client' ? 'mine' : 'theirs'}>
							<p>{m.body}</p>
							<small>{m.sender_name} · {fmtWhen(m.created_at)}</small>
						</li>
					))}
					<li ref={end} aria-hidden className="end" />
				</ol>
			)}
			{closed ? (
				<p className="muted">This order is closed, so its messages are read-only.</p>
			) : (
				<form onSubmit={send} className="message-form">
					<label className="sr-only" htmlFor="message-body">Your message</label>
					<textarea id="message-body" rows={2} maxLength={2000} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write a message…" />
					<button className="button primary" disabled={busy || !body.trim()}><Send size={16} /> {busy ? 'Sending…' : 'Send'}</button>
				</form>
			)}
			{error && <p className="error" role="alert">{error}</p>}
		</section>
	);
}

/** What the client paid on this order and what is still due (shown once there is a price). */
function Payments({ order }: { order: Order }) {
	const payments = useApiData(() => listPayments(order.id), `${order.id}:${order.amount_paid_rwf}`);
	if (order.agreed_price_rwf === null || order.amount_paid_rwf === null) return null;
	const balance = order.balance_rwf ?? 0;
	return (
		<section className="payments">
			<h3>Payment</h3>
			<dl className="order-facts">
				<div><dt>Agreed price</dt><dd>{rwf(order.agreed_price_rwf)}</dd></div>
				<div><dt>Paid so far</dt><dd>{rwf(order.amount_paid_rwf)}</dd></div>
				<div>
					<dt>{balance < 0 ? 'Paid in excess' : 'Still to pay'}</dt>
					<dd className={balance === 0 ? 'paid-up' : undefined}>{balance === 0 ? 'Nothing: fully paid' : rwf(Math.abs(balance))}</dd>
				</div>
			</dl>
			{payments.data?.items.length ? (
				<ul className="goods-lines">
					{payments.data.items.map((p) => (
						<li key={p.id}>
							<span>{fmtDay(p.sale_date)} · {paymentMethodLabels[p.payment_method]}{p.payment_reference ? ` · ${p.payment_reference}` : ''}</span>
							<strong>{rwf(p.amount)}</strong>
						</li>
					))}
				</ul>
			) : (
				<p className="muted">No payment received yet.</p>
			)}
		</section>
	);
}

export function OrderDetail({ id, onBack }: { id: string; onBack: () => void }) {
	const order = useApiData(() => getOrder(id), id);
	const [editing, setEditing] = useState(false);
	const [cancelling, setCancelling] = useState(false);
	const [reason, setReason] = useState('');
	const [error, setError] = useState('');

	if (order.error) return <section className="form-panel"><p className="error">{errorMessage(order.error, 'We couldn’t find this order.')}</p><button className="text-link" onClick={onBack}><ArrowLeft size={16} /> My orders</button></section>;
	if (!order.data) return <p className="loading">Loading the order…</p>;
	const o = order.data;
	if (editing) return <OrderForm order={o} onSaved={() => { setEditing(false); void order.reload(); }} onCancel={() => setEditing(false)} />;

	const cancel = async () => {
		setError('');
		try {
			await cancelOrder(o.id, reason.trim());
			setCancelling(false);
			await order.reload();
		} catch (err) {
			setError(errorMessage(err));
		}
	};
	const closedAt = o.rejected_at ?? o.cancelled_at;

	return (
		<div className="order-detail">
			<button className="text-link" onClick={onBack}><ArrowLeft size={16} /> My orders</button>
			<section className="form-panel">
				<div className="panel-heading">
					<div>
						<p className="eyebrow">ORDER</p>
						<h2>{o.reference}</h2>
					</div>
					<StatusBadge status={o.status} />
				</div>

				{closedAt ? (
					<p className={o.status === 'rejected' ? 'error' : 'muted'}>
						{o.status === 'rejected' ? `We couldn’t take this shipment: ${o.rejection_reason}` : `Cancelled on ${fmtWhen(closedAt)}${o.cancellation_reason ? `: ${o.cancellation_reason}` : ''}.`}
					</p>
				) : (
					<ol className="order-steps">
						{STEPS.map((step) => (
							<li key={step.key} className={o[step.key] ? 'done' : ''}>
								<strong>{step.label}</strong>
								<small>{o[step.key] ? fmtWhen(o[step.key]) : '—'}</small>
							</li>
						))}
					</ol>
				)}

				<dl className="order-facts">
					<div><dt>Route</dt><dd>{o.pickup_location} → {o.destination}</dd></div>
					<div><dt>Collection</dt><dd>{o.collection_date ? fmtDay(o.collection_date) : `You asked for ${fmtDay(o.requested_collection_date)}; we confirm the date.`}</dd></div>
					{o.service_type === 'cold_chain' && <div><dt><Snowflake size={14} /> Temperature</dt><dd>{o.min_temp_c} °C to {o.max_temp_c} °C</dd></div>}
					<div><dt>Price</dt><dd>{o.agreed_price_rwf !== null ? rwf(o.agreed_price_rwf) : 'We send the price when we confirm.'}</dd></div>
					{o.driver_name && <div><dt>Driver</dt><dd>{o.driver_name} · <a href={`tel:${o.driver_phone}`}>{o.driver_phone}</a>{o.vehicle_plate ? ` · ${o.vehicle_plate}` : ''}</dd></div>}
					<div><dt>Contact</dt><dd>{o.contact_name} · {o.contact_phone}</dd></div>
				</dl>

				<h3>Goods</h3>
				<ul className="goods-lines">
					{o.lines.map((l) => <li key={l.id}><span>{l.description}</span><strong>{l.quantity}</strong></li>)}
				</ul>
				{o.client_notes && <p className="muted">Your notes: {o.client_notes}</p>}
				<Payments order={o} />

				{o.status === 'pending' && (
					<div className="form-actions">
						<button className="button secondary" onClick={() => setEditing(true)}><Pencil size={16} /> Edit request</button>
						{cancelling ? (
							<div className="cancel-box">
								<label>Why are you cancelling? <span>(optional)</span><input value={reason} maxLength={1000} onChange={(e) => setReason(e.target.value)} /></label>
								<button className="button danger" onClick={() => void cancel()}>Cancel this request</button>
								<button className="text-link" onClick={() => setCancelling(false)}>Keep it</button>
							</div>
						) : (
							<button className="text-link" onClick={() => setCancelling(true)}><X size={16} /> Cancel request</button>
						)}
					</div>
				)}
				{o.status === 'confirmed' && <p className="form-hint">Need a change now that it’s confirmed? Send us a message below.</p>}
				{error && <p className="error" role="alert">{error}</p>}
			</section>
			<Thread order={o} />
		</div>
	);
}
