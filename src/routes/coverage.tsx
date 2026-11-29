import type { Route } from './+types/coverage';
import { seo } from '@/lib/seo';
import { heroImage, coverageAreas, expansionRegions } from '@/data/company';
import { PageIntro } from '@/components/page-intro';
import { CoverageContent } from '@/components/coverage-page/coverage-content';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Coverage & regional expansion | KulMax cold-chain logistics',
		description: 'KulMax operates refrigerated and frozen transport across all five provinces of Rwanda from a Kigali hub, with cross-border cold-chain readiness for East Africa.',
		image: heroImage,
		jsonLd: {
			'@context': 'https://schema.org',
			'@type': 'Service',
			name: 'Cold-chain transport coverage in Rwanda',
			provider: { '@type': 'Organization', name: 'KulMax' },
			areaServed: [...coverageAreas.map(a => a.region), ...expansionRegions.map(a => a.region)],
		},
	});
}

export default function CoveragePage() {
	return (
		<main>
			<PageIntro eyebrow="COVERAGE & REGIONAL READINESS" title="From Kigali. Across Rwanda. Into East Africa." description="Nationwide cold-chain coverage today, structured for regional expansion tomorrow." />
			<CoverageContent />
		</main>
	);
}
