import type { Route } from './+types/faq';
import { seo } from '@/lib/seo';
import { heroImage, faqs } from '@/data/company';
import { PageIntro } from '@/components/page-intro';
import { FaqContent } from '@/components/faq/faq-content';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Cold-chain logistics FAQ | KulMax',
		description: 'Answers about KulMax refrigerated and frozen transport, coverage across Rwanda, cross-border East African cold chain and how to request a quotation.',
		image: heroImage,
		jsonLd: {
			'@context': 'https://schema.org',
			'@type': 'FAQPage',
			mainEntity: faqs.map(faq => ({
				'@type': 'Question',
				name: faq.question,
				acceptedAnswer: { '@type': 'Answer', text: faq.answer },
			})),
		},
	});
}

export default function FaqPage() {
	return (
		<main>
			<PageIntro eyebrow="FAQ" title="Cold-chain logistics questions, answered." description="Everything you need to know about moving perishable goods with KulMax." action={false} />
			<FaqContent />
		</main>
	);
}
