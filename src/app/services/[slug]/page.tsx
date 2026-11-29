import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { seo } from '@/lib/seo';
import { heroImage, services } from '@/data/company';
import { ServicesPage } from '@/components/services-page';

type Props = { params: Promise<{ slug: string }> };

const find = (slug: string) => services.find(entry => entry.slug === slug);

export const dynamicParams = false;

export function generateStaticParams() {
	return services.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const item = find((await params).slug);

	if (!item) {
		return {};
	}

	return seo({
		title: `${item.title} in Rwanda | KulMax`,
		description: item.description.slice(0, 157),
		path: `/services/${item.slug}`,
		image: heroImage,
	});
}

export default async function Page({ params }: Props) {
	const item = find((await params).slug);

	if (!item) {
		notFound();
	}

	return <ServicesPage item={item} />;
}
