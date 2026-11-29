'use client';

import { useState } from 'react';
import { MapPin, Trash2 } from 'lucide-react';
import { useFormSubmission } from '@/hooks/use-form-submission';
import { useRecords } from '@/hooks/use-records';
import type { Address } from '@/lib/portal-types';
export function Addresses({ owner }: { owner: string }) {
 const addresses = useRecords<Address>('delivery_addresses', { sort: 'label' }); const [error, setError] = useState('');
 const form = useFormSubmission({ submit: (_values, data) => { data.set('owner', owner); return addresses.create(data); } });
 async function remove(id: string) { if (!window.confirm('Remove this saved address?')) return; try { await addresses.remove(id); setError(''); } catch { setError('We couldn’t remove this address. Please try again.'); } }
 return <section className="form-panel"><h2>Delivery addresses</h2><p className="panel-description">Keep your regular delivery locations close at hand.</p>{addresses.isLoading ? <p>Loading addresses…</p> : addresses.error ? <p className="error">We couldn’t load your addresses. <button onClick={() => void addresses.reload()}>Try again</button></p> : addresses.records.length === 0 ? <p className="muted">No saved addresses yet. Add your first location below.</p> : <div className="address-grid">{addresses.records.map(a => <article key={a.id}><MapPin size={22} /><h3>{a.label}</h3><p>{a.address}</p><small>{a.contact_name} {a.phone}</small><button className="icon-button" onClick={() => void remove(a.id)} aria-label={`Remove ${a.label}`}><Trash2 size={17} /></button></article>)}</div>}{error && <p className="error" role="alert">{error}</p>}<form onSubmit={form.onSubmit} className="address-form"><h3>Add a delivery address</h3><input {...form.honeypotProps} /><div className="form-grid"><label>Address label<input name="label" required maxLength={100} placeholder="e.g. Main kitchen" /></label><label>Contact name<input name="contact_name" maxLength={200} /></label><label className="full">Full delivery address<textarea name="address" required maxLength={1000} rows={3} /></label><label>Contact phone<input name="phone" type="tel" maxLength={60} /></label></div><button className="button primary" disabled={form.isSubmitting}>{form.isSubmitting ? 'Saving…' : 'Save address'}</button>{form.isSuccess && <p className="success" role="status">Address saved.</p>}{form.isError && <p className="error" role="alert">We couldn’t save this address. Check the details and try again.</p>}</form></section>;
}
