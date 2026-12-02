import { redirect } from 'next/navigation';

/**
 * Parcel tracking numbers were part of the old portal. Shipments are now followed as orders in
 * the customer portal (owner decision 2026-12-02), so old links land there.
 */
export default function Tracking() {
	redirect('/portal');
}
