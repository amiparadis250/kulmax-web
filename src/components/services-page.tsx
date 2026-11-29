import { services } from '@/data/company';
import { PageIntro } from '@/components/page-intro';
import { DirectoryContent } from '@/components/directory-content';
import { JsonLd } from '@/components/json-ld';

type Item = (typeof services)[number];

export function ServicesPage({ item }: { item?: Item }) {
	return (
		<main>
			<JsonLd data={item ? { '@context': 'https://schema.org', '@type': 'Service', name: item.title, provider: { '@type': 'Organization', name: 'KulMax' }, areaServed: 'Rwanda' } : { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'KulMax cold-chain services' }} />
			<PageIntro eyebrow="OUR SERVICES" title={item?.title ?? 'The right solution. For every journey.'} description={item?.short ?? 'Temperature-controlled transport, coordinated distribution and practical logistics — built around what your business needs to move, cold chain or ambient.'} />
			<DirectoryContent entries={services} base="/services" detail={item ? { ...item, points: item.features } : undefined} />
		</main>
	);
}
