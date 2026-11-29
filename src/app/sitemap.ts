import type { MetadataRoute } from 'next';
import { services, industries } from '@/data/company';
import { siteOrigin } from '@/lib/site';

const STATIC_PATHS = ['/', '/about', '/services', '/industries', '/coverage', '/faq', '/contact', '/privacy'];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const origin = await siteOrigin();
	const paths = [
		...STATIC_PATHS,
		...services.map(item => `/services/${item.slug}`),
		...industries.map(item => `/industries/${item.slug}`),
	];

	return paths.map(path => ({ url: `${origin}${path}` }));
}
