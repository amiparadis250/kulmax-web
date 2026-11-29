'use client';

import { useState } from 'react';
import { Bell, Check } from 'lucide-react';
import { useRecords } from '@/hooks/use-records';
import type { Notification } from '@/lib/portal-types';
export function Notifications() {
 const notices = useRecords<Notification>('notifications', { sort: '-created', realtime: true }); const [error, setError] = useState('');
 async function mark(id: string) { try { await notices.update(id, { read: true }); setError(''); } catch { setError('We couldn’t mark this notification as read. Please try again.'); } }
 return <section className="form-panel"><h2>Notifications</h2>{notices.isLoading ? <p className="loading">Loading notifications…</p> : notices.error ? <p className="error">We couldn’t load notifications. <button onClick={() => void notices.reload()}>Try again</button></p> : notices.records.length === 0 ? <div className="empty-state"><Bell size={34} /><h3>You’re all caught up.</h3><p>Updates from the KulMax team will appear here.</p></div> : <div className="notifications-list">{notices.records.map(n => <article key={n.id} className={n.read ? 'read' : ''}><Bell size={20} /><div><h3>{n.title}</h3><p>{n.message}</p></div>{n.read ? <span className="muted"><Check size={18} /> Read</span> : <button onClick={() => void mark(n.id)}>Mark as read</button>}</article>)}</div>}{error && <p role="alert" className="error">{error}</p>}</section>;
}
