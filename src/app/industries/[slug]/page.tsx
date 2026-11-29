import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { seo } from '@/lib/seo';
import { heroImage, industries } from '@/data/company';
import { IndustriesPage } from '@/components/industries-page';

type Props = { params: Promise<{ slug: string }> };

const find = (slug: string) => industries.find(entry => entry.slug === slug);

export const dynamicParams = false;

export function generateStaticParams() {
	return industries.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const item = find((await params).slug);

	if (!item) {
		return {};
	}

	return seo({
		title: `${item.title} cold-chain logistics in Rwanda | KulMax`,
		description: item.description,
		path: `/industries/${item.slug}`,
		image: heroImage,
	});
}

export default async function Page({ params }: Props) {
	const item = find((await params).slug);

	if (!item) {
		notFound();
	}

	return <IndustriesPage item={item} />;
}
