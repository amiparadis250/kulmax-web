import type { Route } from './+types/tracking';
import { seo } from '@/lib/seo';
import { heroImage } from '@/data/company';
import { PageIntro } from '@/components/page-intro';
import { TrackingSearch } from '@/components/tracking/tracking-search';
export function meta({ matches, location }: Route.MetaArgs) { return seo({ matches, location }, { title: 'Track your parcel | KulMax', description: 'Follow your KulMax parcel securely. Sign in with your customer account to view shipment status, destination details and the delivery timeline.', image: heroImage, noindex: true }); }
export default function Tracking() { return <main><PageIntro eyebrow="PARCEL TRACKING" title="Your delivery. In sight." description="Follow the journey of your goods, from collection to the final delivery." action={false} /><TrackingSearch /></main>; }
