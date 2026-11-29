import { preload } from 'react-dom';
import { seo } from '@/lib/seo';
import { heroImage, contactInfo, coverageAreas, expansionRegions } from '@/data/company';
import { JsonLd } from '@/components/json-ld';
import { Hero } from '@/components/home/hero';
import { Services } from '@/components/home/services';
import { Industries } from '@/components/home/industries';
import { Capabilities } from '@/components/home/capabilities';
import { Story } from '@/components/home/story';
import { Process } from '@/components/home/process';
import { Coverage } from '@/components/home/coverage';
import { Faq } from '@/components/home/faq';

export const metadata = seo({
	title: 'KulMax | Cold-chain & refrigerated transport in Rwanda',
	description: 'KulMax provides temperature-controlled transport, refrigerated and frozen logistics, and cold-chain distribution for perishable goods across Rwanda and East Africa. Request a quotation.',
	path: '/',
	image: heroImage,
});

const jsonLd = [
	{
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		name: 'KulMax',
		description: 'Cold-chain and refrigerated transport logistics in Rwanda.',
	},
	{
		'@context': 'https://schema.org',
		'@type': 'LocalBusiness',
		name: 'KulMax',
		description: 'Cold-chain and refrigerated transport logistics for perishable goods in Rwanda and East Africa.',
		address: {
			'@type': 'PostalAddress',
			streetAddress: contactInfo.street,
			addressLocality: contactInfo.city,
			addressCountry: 'RW',
		},
		telephone: contactInfo.phone,
		email: contactInfo.email,
		areaServed: [...coverageAreas.map(a => a.region), ...expansionRegions.map(a => a.region)],
	},
];

export default function HomePage() {
	preload(heroImage, {
		as: 'image',
		imageSrcSet: `${heroImage}?width=768 768w, ${heroImage}?width=1440 1440w, ${heroImage} 1472w`,
		imageSizes: '100vw',
		fetchPriority: 'high',
	});

	return (
		<main>
			<JsonLd data={jsonLd} />
			<Hero />
			<Services />
			<Industries />
			<Capabilities />
			<Story />
			<Process />
			<Coverage />
			<Faq />
		</main>
	);
}
