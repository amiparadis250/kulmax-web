import { type RouteConfig, index, route } from '@react-router/dev/routes';

export default [
	index('routes/home.tsx'),
	route('about', 'routes/about.tsx'),
	route('services/:slug?', 'routes/services.tsx'),
	route('industries/:slug?', 'routes/industries.tsx'),
	route('coverage', 'routes/coverage.tsx'),
	route('faq', 'routes/faq.tsx'),
	route('contact', 'routes/contact.tsx'),
	route('tracking', 'routes/tracking.tsx'),
	route('login', 'routes/login.tsx'),
	route('portal', 'routes/portal.tsx'),
	route('privacy', 'routes/privacy.tsx'),
	route('sitemap.xml', 'routes/sitemap.xml.ts'),
	route('robots.txt', 'routes/robots.txt.ts'),
	route('api/health', 'routes/api.health.ts'),
	route('api/*', 'routes/api.$.ts'),
] satisfies RouteConfig;
