'use client';

import { useState } from 'react';
import { MessageCircle, RefreshCw } from 'lucide-react';
import { useApiData } from '@/hooks/use-api-data';
import { errorMessage } from '@/integrations/client';
import { fmtDay, listOrders, rwf, statusLabels } from '@/integrations/orders';
import type { OrderStatus } from '@/integrations/types';

const PAGE_SIZE = 10;
const FILTERS: ('' | OrderStatus)[] = ['', 'pending', 'confirmed', 'dispatched', 'delivered', 'rejected', 'cancelled'];

export const StatusBadge = ({ status }: { status: OrderStatus }) => <span className={`status-badge status-${status}`}>{statusLabels[status]}</span>;

/** "My orders": the client's orders, newest first, with a status filter and paging. */
export function OrdersList({ onOpen }: { onOpen: (id: string) => void }) {
	const [status, setStatus] = useState<'' | OrderStatus>('');
	const [page, setPage] = useState(1);
	const orders = useApiData(() => listOrders({ page, limit: PAGE_SIZE, status: status || undefined }), `${status}:${page}`);
	const pages = Math.max(1, Math.ceil((orders.data?.total ?? 0) / PAGE_SIZE));

	return (
		<section className="form-panel">
			<div className="panel-heading">
				<h2>My orders</h2>
				<div className="list-tools">
					<label className="inline-select">Show
						<select value={status} onChange={(e) => { setStatus(e.target.value as '' | OrderStatus); setPage(1); }}>
							{FILTERS.map((f) => <option key={f} value={f}>{f ? statusLabels[f] : 'All orders'}</option>)}
						</select>
					</label>
					<button className="icon-button" aria-label="Refresh orders" onClick={() => void orders.reload()}><RefreshCw size={16} /></button>
				</div>
			</div>
			{orders.error ? (
				<p className="error" role="alert">{errorMessage(orders.error, 'We couldn’t load your orders.')} <button onClick={() => void orders.reload()}>Try again</button></p>
			) : orders.isLoading && !orders.data ? (
				<p className="loading">Loading your orders…</p>
			) : !orders.data?.items.length ? (
				<p className="empty-state">{status ? 'No orders with this status.' : 'No orders yet. Request your first shipment to see it here.'}</p>
			) : (
				<>
					<ul className="orders-list">
						{orders.data.items.map((o) => (
							<li key={o.id}>
								<button onClick={() => onOpen(o.id)}>
									<span className="order-main">
										<strong>{o.reference}</strong>
										<span>{o.pickup_location} → {o.destination}</span>
										<small>{o.goods_summary}</small>
									</span>
									<span className="order-side">
										<StatusBadge status={o.status} />
										<small>{o.collection_date ? `Collection ${fmtDay(o.collection_date)}` : `Asked for ${fmtDay(o.requested_collection_date)}`}</small>
										{o.agreed_price_rwf !== null && <small className="price">{rwf(o.agreed_price_rwf)}</small>}
										{o.unread_messages > 0 && <span className="unread-badge"><MessageCircle size={13} /> {o.unread_messages} new</span>}
									</span>
								</button>
							</li>
						))}
					</ul>
					{pages > 1 && (
						<div className="pager">
							<button className="button secondary small" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
							<span>Page {page} of {pages}</span>
							<button className="button secondary small" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>Next</button>
						</div>
					)}
				</>
			)}
		</section>
	);
}
