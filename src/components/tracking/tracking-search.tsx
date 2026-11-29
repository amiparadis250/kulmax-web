'use client';

import Form from 'next/form';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, ShieldCheck, PackageSearch } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useRecords } from '@/hooks/use-records';
import { db } from '@/lib/db-client';
import { ParcelDetail } from '@/components/tracking/parcel-detail';
import type { Parcel } from '@/lib/portal-types';
export function TrackingSearch() {
 const params = useSearchParams(); const code = (params.get('code') ?? '').trim(); const auth = useAuth();
 const parcels = useRecords<Parcel>('parcels', { enabled: !auth.isLoading && auth.isAuthed && Boolean(code), filter: db.filter('tracking_number = {:code}', { code }), perPage: 1, realtime: true });
 return <section className="section tracking-page"><Form action="/tracking" className="form-panel"><label htmlFor="tracking-number">Your tracking number</label><div className="tracking-form"><input id="tracking-number" name="code" required maxLength={100} key={code} defaultValue={code} placeholder="Enter your KulMax tracking number" /><button className="button primary">Track parcel <ArrowRight size={18} /></button></div><p className="form-hint">Tracking details are available only to the customer who owns the shipment.</p></Form>{auth.isLoading ? <p className="loading">Checking your session…</p> : !auth.isAuthed ? <div className="tracking-signin"><ShieldCheck size={30} /><h2>Private shipments. Secure tracking.</h2><p>Sign in to view your parcel’s status and delivery timeline.</p><Link className="button primary" href={`/login?next=${encodeURIComponent(`/tracking?code=${code}`)}`}>Sign in to track <ArrowRight size={18} /></Link></div> : !code ? <div className="empty-state"><PackageSearch size={36} /><p>Enter a tracking number to follow your shipment.</p></div> : parcels.isLoading ? <p className="loading">Looking up your parcel…</p> : parcels.error ? <p className="error" role="alert">We couldn’t retrieve tracking information. Please try again.</p> : parcels.records[0] ? <ParcelDetail key={parcels.records[0].id} parcel={parcels.records[0]} /> : <div className="empty-state"><PackageSearch size={36} /><h2>No matching parcel found.</h2><p>Check the tracking number and make sure the parcel is assigned to your account.</p><Link className="text-link" href="/contact">Contact our team for help <ArrowRight size={16} /></Link></div>}</section>;
}
