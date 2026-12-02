'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowUpRight, ClipboardList, LayoutDashboard, LogOut, MessageCircle, PackagePlus, UserRound } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useApiData } from '@/hooks/use-api-data';
import { resendVerification } from '@/integrations/auth';
import { errorMessage } from '@/integrations/client';
import { listOrders } from '@/integrations/orders';
import { OrderDetail } from '@/components/portal/order-detail';
import { OrderForm } from '@/components/portal/order-form';
import { OrdersList, StatusBadge } from '@/components/portal/orders-list';
import { Profile } from '@/components/portal/profile';

const TABS = [
	{ id: 'overview', label: 'Overview', icon: LayoutDashboard },
	{ id: 'orders', label: 'My orders', icon: ClipboardList },
	{ id: 'new', label: 'New shipment', icon: PackagePlus },
	{ id: 'profile', label: 'My account', icon: UserRound },
] as const;
type Tab = (typeof TABS)[number]['id'];

/** Old links (`?tab=request`, `?tab=requests`) still land on the right tab. */
const tabFrom = (value: string | null): Tab =>
	value === 'request' ? 'new' : value === 'requests' ? 'orders' : (TABS.find((t) => t.id === value)?.id ?? 'overview');

/** Shown until the client clicks the link in the signup email (orders need a verified email). */
function VerifyBanner({ email }: { email: string }) {
	const [state, setState] = useState<{ busy: boolean; note: string }>({ busy: false, note: '' });
	const resend = () => {
		setState({ busy: true, note: '' });
		resendVerification().then(
			(r) => setState({ busy: false, note: r.message }),
			(error: unknown) => setState({ busy: false, note: errorMessage(error) }),
		);
	};
	return (
		<div className="verify-banner" role="status">
			<span>
				<strong>Please confirm your email.</strong> We sent a link to {email}. You need it before you can request shipments.
				{state.note && <><br />{state.note}</>}
			</span>
			<button type="button" onClick={resend} disabled={state.busy}>{state.busy ? 'Sending…' : 'Send the link again'}</button>
		</div>
	);
}

function Overview({ go, open }: { go: (tab: Tab) => void; open: (id: string) => void }) {
	const user = useAuth().user!;
	const recent = useApiData(() => listOrders({ limit: 5 }), 'recent');
	const active = useApiData(() => Promise.all((['pending', 'confirmed', 'dispatched'] as const).map((status) => listOrders({ status, limit: 1 }))), 'active');
	const [pending, confirmed, onTheWay] = active.data?.map((p) => p.total) ?? [];
	const unread = recent.data?.items.reduce((n, o) => n + o.unread_messages, 0) ?? 0;

	return (
		<>
			<div className="welcome-panel">
				<h2>Good to have you on board, {user.full_name.split(' ')[0]}.</h2>
				<p>Your shipments, delivery details and updates, together in one place.</p>
				<button className="button yellow" onClick={() => go('new')}>Request a shipment <ArrowUpRight size={18} /></button>
			</div>
			<div className="portal-stats">
				<div><ClipboardList size={23} /><span>{active.data ? pending : '—'}</span><p>Waiting for confirmation</p></div>
				<div><PackagePlus size={23} /><span>{active.data ? confirmed : '—'}</span><p>Confirmed</p></div>
				<div><MessageCircle size={23} /><span>{recent.data ? unread : '—'}</span><p>New messages</p></div>
			</div>
			{onTheWay ? <p className="form-hint">{onTheWay} shipment{onTheWay === 1 ? ' is' : 's are'} on the way.</p> : null}
			<section className="form-panel">
				<div className="panel-heading">
					<h2>Recent orders</h2>
					<button className="text-link" onClick={() => go('orders')}>All orders <ArrowUpRight size={16} /></button>
				</div>
				{recent.error ? (
					<p className="error">{errorMessage(recent.error)} <button onClick={() => void recent.reload()}>Try again</button></p>
				) : !recent.data ? (
					<p className="loading">Loading…</p>
				) : !recent.data.items.length ? (
					<p className="empty-state">No orders yet.</p>
				) : (
					<ul className="orders-list compact">
						{recent.data.items.map((o) => (
							<li key={o.id}>
								<button onClick={() => open(o.id)}>
									<span className="order-main"><strong>{o.reference}</strong><span>{o.pickup_location} → {o.destination}</span></span>
									<span className="order-side"><StatusBadge status={o.status} />{o.unread_messages > 0 && <span className="unread-badge"><MessageCircle size={13} /> {o.unread_messages}</span>}</span>
								</button>
							</li>
						))}
					</ul>
				)}
			</section>
		</>
	);
}

export function Dashboard() {
	const auth = useAuth();
	const router = useRouter();
	const params = useSearchParams();
	const tab = tabFrom(params.get('tab'));
	const orderId = params.get('order');
	const user = auth.user!;

	const go = (next: Tab, order?: string) => router.push(`/portal?tab=${next}${order ? `&order=${order}` : ''}`, { scroll: false });
	const title = tab === 'orders' && orderId ? 'Order' : TABS.find((t) => t.id === tab)!.label;

	return (
		<main className="portal-shell">
			<aside className="portal-sidebar">
				<p className="eyebrow">CUSTOMER PORTAL</p>
				<nav aria-label="Portal sections">
					{TABS.map((item) => (
						<button key={item.id} onClick={() => go(item.id)} className={tab === item.id ? 'selected' : ''}>
							<item.icon size={18} />
							{item.label}
						</button>
					))}
				</nav>
				<div className="portal-account">
					<strong>{user.company_name ?? user.full_name}</strong>
					<small>{user.email}</small>
					<button onClick={() => void auth.logout().then(() => router.push('/login'))}><LogOut size={17} />Sign out</button>
				</div>
			</aside>
			<div className="portal-main">
				<div className="portal-title">
					<div>
						<p className="eyebrow">YOUR LOGISTICS, CONNECTED</p>
						<h1>{title}</h1>
					</div>
					<Link href="/contact" className="text-link">Get support <ArrowUpRight size={17} /></Link>
				</div>
				{!user.email_verified && <VerifyBanner email={user.email} />}
				{tab === 'profile' ? (
					<Profile />
				) : tab === 'new' ? (
					user.email_verified ? (
						<OrderForm onSaved={(order) => go('orders', order.id)} />
					) : (
						<section className="form-panel"><h2>Confirm your email first</h2><p className="panel-description">Open the link we emailed you, then come back here to request a shipment.</p></section>
					)
				) : tab === 'orders' ? (
					orderId ? <OrderDetail id={orderId} onBack={() => go('orders')} /> : <OrdersList onOpen={(id) => go('orders', id)} />
				) : (
					<Overview go={go} open={(id) => go('orders', id)} />
				)}
			</div>
		</main>
	);
}
