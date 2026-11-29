import { industries } from '@/data/company';
import { PageIntro } from '@/components/page-intro';
import { DirectoryContent } from '@/components/directory-content';
import { JsonLd } from '@/components/json-ld';

type Item = (typeof industries)[number];

export function IndustriesPage({ item }: { item?: Item }) {
	return (
		<main>
			<JsonLd data={item ? { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Industries served by KulMax cold-chain logistics' } : { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Industries served by KulMax cold-chain logistics' }} />
			<PageIntro eyebrow="INDUSTRIES WE SERVE" title={item ? `Fresh solutions for ${item.title.toLowerCase()}.` : 'Where freshness matters, we deliver care.'} description={item?.description ?? 'Every industry has its own rhythm. We shape our transport and distribution approach around yours.'} />
			<DirectoryContent entries={industries} base="/industries" detail={item ? { ...item, points: item.needs } : undefined} />
		</main>
	);
}
