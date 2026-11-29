import 'server-only';
import { headers } from 'next/headers';

const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '0.0.0.0', '[::1]']);

/**
 * `https://<host>` for a public host, `http://` for a local one. TLS ends at the
 * proxy, so the request itself always says `http`.
 */
export const originFromHost = (host: string): string => {
	const hostname = host.replace(/:\d+$/, '');

	return `${LOCAL_HOSTNAMES.has(hostname) ? 'http' : 'https'}://${host}`;
};

/**
 * The site's public origin, e.g. `https://kulmax.rw`, for canonical links,
 * Open Graph and the sitemap. `SITE_URL` wins; without it the request's host is used.
 */
export async function siteOrigin(): Promise<string> {
	const configured = process.env.SITE_URL?.trim();

	if (configured) {
		return configured.replace(/\/+$/, '');
	}

	return originFromHost((await headers()).get('host') ?? 'localhost:3000');
}
