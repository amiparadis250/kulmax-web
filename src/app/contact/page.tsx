import { seo } from '@/lib/seo';
import { heroImage } from '@/data/company';
import { JsonLd } from '@/components/json-ld';
import { PageIntro } from '@/components/page-intro';
import { InquiryForm } from '@/components/contact/inquiry-form';

export const metadata = seo({
	title: 'Request a quotation | KulMax cold-chain logistics Rwanda',
	description: 'Request a quotation for refrigerated and frozen transport in Rwanda. Share your commodity, origin, destination and temperature requirements with KulMax.',
	path: '/contact',
	image: heroImage,
});

export default function Contact() {
	return (
		<main>
			<JsonLd data={{ '@context': 'https://schema.org', '@type': 'ContactPage', mainEntity: { '@type': 'Organization', name: 'KulMax', email: 'hello@kulmax.rw', contactType: 'sales' } }} />
			<PageIntro eyebrow="REQUEST A QUOTATION" title="Good logistics start with a conversation." description="Share your shipment details and our team will prepare a qualified cold-chain quotation for your perishable goods." action={false} />
			<InquiryForm />
		</main>
	);
}
