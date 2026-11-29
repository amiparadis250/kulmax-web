import { seo } from '@/lib/seo';
import { heroImage, coverageAreas, expansionRegions } from '@/data/company';
import { JsonLd } from '@/components/json-ld';
import { PageIntro } from '@/components/page-intro';
import { CoverageContent } from '@/components/coverage-page/coverage-content';

export const metadata = seo({
	title: 'Coverage & regional expansion | KulMax cold-chain logistics',
	description: 'KulMax operates refrigerated and frozen transport across all five provinces of Rwanda from a Kigali hub, with cross-border cold-chain readiness for East Africa.',
	path: '/coverage',
	image: heroImage,
});

export default function CoveragePage() {
	return (
		<main>
			<JsonLd
				data={{
					'@context': 'https://schema.org',
					'@type': 'Service',
					name: 'Cold-chain transport coverage in Rwanda',
					provider: { '@type': 'Organization', name: 'KulMax' },
					areaServed: [...coverageAreas.map(a => a.region), ...expansionRegions.map(a => a.region)],
				}}
			/>
			<PageIntro eyebrow="COVERAGE & REGIONAL READINESS" title="From Kigali. Across Rwanda. Into East Africa." description="Nationwide cold-chain coverage today, structured for regional expansion tomorrow." />
			<CoverageContent />
		</main>
	);
}
