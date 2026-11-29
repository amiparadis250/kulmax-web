import { seo } from '@/lib/seo';
import { heroImage } from '@/data/company';
import { ServicesPage } from '@/components/services-page';

export const metadata = seo({
	title: 'Cold-chain & refrigerated transport services | KulMax Rwanda',
	description: 'Explore KulMax services in Rwanda: refrigerated and frozen cold-chain transport, distribution and tailored logistics for perishable goods, plus ambient-temperature transport for other products and parcels.',
	path: '/services',
	image: heroImage,
});

export default function Page() {
	return <ServicesPage />;
}
