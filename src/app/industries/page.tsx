import { seo } from '@/lib/seo';
import { heroImage } from '@/data/company';
import { IndustriesPage } from '@/components/industries-page';

export const metadata = seo({
	title: 'Industries we serve | KulMax cold-chain logistics Rwanda',
	description: 'KulMax serves agribusiness, restaurants, hotels, supermarkets and food distributors in Rwanda with cold-chain logistics shaped around perishable goods.',
	path: '/industries',
	image: heroImage,
});

export default function Page() {
	return <IndustriesPage />;
}
