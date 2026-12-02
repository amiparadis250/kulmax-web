import type { NextConfig } from 'next';

/** Headers the old Express server applied to `/api/*` responses only. */
const API_SECURITY_HEADERS = [
	{ key: 'Cache-Control', value: 'no-store' },
	{ key: 'Content-Security-Policy', value: "default-src 'none'; frame-ancestors 'none'" },
	{ key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
	{ key: 'Referrer-Policy', value: 'no-referrer' },
	{ key: 'X-Content-Type-Options', value: 'nosniff' },
	{ key: 'X-Frame-Options', value: 'DENY' },
	{ key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
];

const nextConfig: NextConfig = {
	// Self-contained server in .next/standalone for the Docker image (see Dockerfile).
	output: 'standalone',
	poweredByHeader: false,
	images: {
		remotePatterns: [
			{ protocol: 'https', hostname: 'images.hostinger.com' },
			{ protocol: 'https', hostname: 'horizons-cdn.hostinger.com' },
		],
	},
	async headers() {
		return [
			{ source: '/api/:path*', headers: API_SECURITY_HEADERS },
			{ source: '/((?!api/).*)', headers: [{ key: 'Link', value: '</sitemap.xml>; rel="sitemap"; type="application/xml"' }] },
		];
	},
};

export default nextConfig;
