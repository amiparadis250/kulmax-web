import { Suspense } from 'react';
import { seo } from '@/lib/seo';
import { heroImage } from '@/data/company';
import { PageIntro } from '@/components/page-intro';
import { TrackingSearch } from '@/components/tracking/tracking-search';

export const metadata = seo({
	title: 'Track your parcel | KulMax',
	description: 'Follow your KulMax parcel securely. Sign in with your customer account to view shipment status, destination details and the delivery timeline.',
	path: '/tracking',
	image: heroImage,
	noindex: true,
});

export default function Tracking() {
	return (
		<main>
			<PageIntro eyebrow="PARCEL TRACKING" title="Your delivery. In sight." description="Follow the journey of your goods, from collection to the final delivery." action={false} />
			<Suspense fallback={<section className="section tracking-page"><p className="loading">Loading tracking…</p></section>}>
				<TrackingSearch />
			</Suspense>
		</main>
	);
}
