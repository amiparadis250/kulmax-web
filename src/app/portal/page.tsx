import { Suspense } from 'react';
import { seo } from '@/lib/seo';
import { heroImage } from '@/data/company';
import { PortalGate, PortalLoading } from '@/components/portal/portal-gate';

export const metadata = seo({
	title: 'Customer portal | KulMax',
	description: 'Manage your KulMax shipping requests, parcels, delivery history, addresses and notifications in your secure customer portal.',
	path: '/portal',
	image: heroImage,
	noindex: true,
});

export default function Portal() {
	return (
		<Suspense fallback={<PortalLoading />}>
			<PortalGate />
		</Suspense>
	);
}
