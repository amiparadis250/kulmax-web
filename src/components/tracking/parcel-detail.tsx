'use client';

import { CheckCircle2, MapPin, Thermometer, CalendarDays } from 'lucide-react';
import { useRecords } from '@/hooks/use-records';
import { db } from '@/lib/db-client';
import type { Parcel, DeliveryEvent } from '@/lib/portal-types';
export function ParcelDetail({ parcel }: { parcel: Parcel }) {
 const events = useRecords<DeliveryEvent>('delivery_events', { filter: db.filter('parcel = {:id}', { id: parcel.id }), sort: '-occurred_at', realtime: true });
 return <article className="form-panel tracking-result"><div className="panel-heading"><div><p className="eyebrow">YOUR PARCEL</p><h2>{parcel.tracking_number}</h2></div><span className="status-badge">{parcel.status}</span></div><p>{parcel.description}</p><div className="tracking-details"><p><MapPin size={20} /><span>Destination<strong>{parcel.destination || 'Not yet provided'}</strong></span></p><p><Thermometer size={20} /><span>Temperature requirement<strong>{parcel.temperature || 'Not yet provided'}</strong></span></p><p><CalendarDays size={20} /><span>Expected delivery<strong>{parcel.expected_delivery || 'To be confirmed'}</strong></span></p></div><h3>Delivery timeline</h3>{events.isLoading ? <p>Loading delivery events…</p> : events.error ? <p className="error">We couldn’t load the delivery timeline. <button onClick={() => void events.reload()}>Try again</button></p> : events.records.length === 0 ? <p className="muted">No delivery events have been recorded yet. The current parcel status is shown above.</p> : <ol className="delivery-timeline">{events.records.map(event => <li key={event.id}><CheckCircle2 size={20} /><div><strong>{event.status}</strong><p>{event.details}</p><time>{new Date(event.occurred_at).toLocaleString('en-GB', { timeZone: 'UTC', dateStyle: 'medium', timeStyle: 'short' })} UTC</time></div></li>)}</ol>}</article>;
}
