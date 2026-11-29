/**
 * Builds a page's Next.js `Metadata` — title, description, canonical URL,
 * Open Graph and X/Twitter card — from one call. Relative URLs resolve against
 * `metadataBase`, which the root layout sets to the site's public origin.
 */
import type { Metadata } from 'next';

export type SeoInput = {
	/** Unique to this page, under ~60 characters. */
	title: string;
	/** Unique to this page, 120-160 characters. */
	description: string;
	/** Canonical path of the page, e.g. `/services/frozen-transport`. */
	path: string;
	/** Social card image, absolute or root-relative. */
	image?: string;
	type?: 'website' | 'article';
	/** Keeps the page out of search results while still letting crawlers follow its links. */
	noindex?: boolean;
};

export function seo({ title, description, path, image, type = 'website', noindex }: SeoInput): Metadata {
	const images = image ? [image] : undefined;

	return {
		title,
		description,
		alternates: { canonical: path },
		openGraph: { title, description, type, url: path, images },
		twitter: { card: image ? 'summary_large_image' : 'summary', title, description, images },
		...(noindex && { robots: { index: false, follow: true } }),
	};
}
