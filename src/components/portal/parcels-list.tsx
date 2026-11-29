'use client';

import Link from 'next/link';
import { PackageSearch, ArrowUpRight, RefreshCw } from 'lucide-react';
import { useRecords } from '@/hooks/use-records';
import type { Parcel } from '@/lib/portal-types';
export function ParcelsList({ history = false }: { history?: boolean }) {
 const parcels = useRecords<Parcel>('parcels', { sort: '-updated', realtime: true, filter: history ? "status = 'Delivered'" : undefined, perPage: 10 });
 return <section className="form-panel"><div className="panel-heading"><h2>{history ? 'Delivery history' : 'My parcels'}</h2><button className="icon-button" aria-label="Refresh parcels" onClick={() => void parcels.reload()}><RefreshCw size={18} /></button></div>{parcels.isLoading ? <p className="loading">Loading your parcels…</p> : parcels.error ? <p className="error" role="alert">We couldn’t load your parcels. Please refresh to try again.</p> : parcels.records.length === 0 ? <div className="empty-state"><PackageSearch size={35} /><h3>{history ? 'No completed deliveries yet.' : 'No parcels assigned yet.'}</h3><p>{history ? 'Delivered parcels will appear here with their tracking history.' : 'After our team confirms and assigns your shipment, its parcel details will appear here.'}</p></div> : <><div className="parcel-list">{parcels.records.map(p => <Link key={p.id} href={`/tracking?code=${encodeURIComponent(p.tracking_number)}`}><div><strong>{p.tracking_number}</strong><p>{p.description || 'Your KulMax parcel'}</p><small>{p.destination}</small></div><span className="status-badge">{p.status}</span><ArrowUpRight size={20} /></Link>)}</div><div className="pagination"><button disabled={parcels.page <= 1} onClick={() => parcels.setPage(parcels.page - 1)}>Previous</button><span>Page {parcels.page} of {parcels.totalPages}</span><button disabled={parcels.page >= parcels.totalPages} onClick={() => parcels.setPage(parcels.page + 1)}>Next</button></div></>}</section>;
}
