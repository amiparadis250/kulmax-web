/**
 * Client orders and their message threads (backend `orders` / `order_messages`,
 * docs/specs/orders.md). The backend only ever returns this client's own orders.
 */
import { api } from './client';
import type { Message, Order, OrderCreateBody, OrderListItem, OrderStatus, OrderUpdateBody, Page, Payment, PaymentMethod } from './types';

const qs = (params: Record<string, string | number | undefined>) => {
	const search = new URLSearchParams();
	for (const [key, value] of Object.entries(params)) if (value !== undefined && value !== '') search.set(key, String(value));
	const text = search.toString();
	return text ? `?${text}` : '';
};

export const listOrders = (params: { page?: number; limit?: number; status?: OrderStatus } = {}) =>
	api.get<Page<OrderListItem>>(`/orders${qs(params)}`);
export const getOrder = (id: string) => api.get<Order>(`/orders/${id}`);
export const createOrder = (body: OrderCreateBody) => api.post<Order>('/orders', body);
export const updateOrder = (id: string, body: OrderUpdateBody) => api.patch<Order>(`/orders/${id}`, body);
export const cancelOrder = (id: string, reason?: string) => api.post<Order>(`/orders/${id}/cancel`, { reason: reason || null });

export const listMessages = (id: string) => api.get<Page<Message>>(`/orders/${id}/messages?limit=100`);
export const sendMessage = (id: string, body: string) => api.post<Message>(`/orders/${id}/messages`, { body });
export const listPayments = (id: string) => api.get<Page<Payment>>(`/orders/${id}/payments?limit=100`);

export const markMessagesRead = (id: string) => api.post<null>(`/orders/${id}/messages/read`);

/** How each status reads to a client. */
export const statusLabels: Record<OrderStatus, string> = {
	pending: 'Waiting for confirmation',
	confirmed: 'Confirmed',
	dispatched: 'On the way',
	delivered: 'Delivered',
	rejected: 'Declined',
	cancelled: 'Cancelled',
};

export const paymentMethodLabels: Record<PaymentMethod, string> = {
	cash: 'Cash',
	mobile_money: 'Mobile money',
	bank_transfer: 'Bank transfer',
	cheque: 'Cheque',
	other: 'Other',
};

export const rwf = (value: number) => `RWF ${Math.round(value).toLocaleString('en-US')}`;

/** `YYYY-MM-DD` → "3 Dec 2026" (business dates have no time zone). */
export const fmtDay = (value: string | null | undefined) =>
	value ? new Date(`${value}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '—';

export const fmtWhen = (value: string | null | undefined) =>
	value ? new Date(value).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Kigali' }) : '—';

/** Today in Kigali as `YYYY-MM-DD` (the earliest date a request can ask for). */
export const kigaliToday = () => new Date(Date.now() + 2 * 3_600_000).toISOString().slice(0, 10);
