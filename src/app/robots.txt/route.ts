/**
 * robots.txt, written by hand rather than with `app/robots.ts` because it carries
 * Content-Signal lines (contentsignals.org) that Next's robots helper cannot emit.
 */
import { originFromHost } from '@/lib/site';

/** Preview and pre-launch hosts: they should not reach a search index. */
const UNPUBLISHED_HOST_SUFFIXES = [
	'.app-preview.com',
	'.app-preview.io',
	'.hostingersite.com',
	'.hostingersite.dev',
];

/** Assistants that fetch a page to answer a question and cite the site back: allowed. */
const AI_ANSWER_AGENTS = [
	'OAI-SearchBot',
	'ChatGPT-User',
	'Claude-SearchBot',
	'Claude-User',
	'PerplexityBot',
	'Perplexity-User',
	'DuckAssistBot',
	'MistralAI-User',
	'meta-webindexer',
	'meta-externalfetcher',
	'Amzn-SearchBot',
	'Amzn-User',
];

/** Crawlers and tokens whose meaning is permission to train models: disallowed. */
const AI_TRAINING_AGENTS = [
	'GPTBot',
	'ClaudeBot',
	'Google-Extended',
	'Applebot-Extended',
	'meta-externalagent',
	'Amazonbot',
	'Bytespider',
];

/** A named group replaces the wildcard group, so the signal is repeated inside each one. */
const CONTENT_SIGNAL = 'Content-Signal: search=yes, ai-input=yes, ai-train=no';

function publishedRules(origin: string): string[] {
	return [
		'User-agent: *',
		CONTENT_SIGNAL,
		'Allow: /',
		'',
		...AI_ANSWER_AGENTS.flatMap(agent => [`User-agent: ${agent}`, CONTENT_SIGNAL, 'Allow: /', '']),
		...AI_TRAINING_AGENTS.flatMap(agent => [`User-agent: ${agent}`, 'Disallow: /', '']),
		`Sitemap: ${origin}/sitemap.xml`,
	];
}

export function GET(request: Request) {
	const configured = process.env.SITE_URL?.trim().replace(/\/+$/, '');
	const origin = configured || originFromHost(request.headers.get('host') ?? new URL(request.url).host);
	const { hostname } = new URL(origin);
	const isUnpublished = UNPUBLISHED_HOST_SUFFIXES.some(suffix => hostname.endsWith(suffix));
	const lines = isUnpublished ? ['User-agent: *', 'Disallow: /'] : publishedRules(origin);

	return new Response(`${lines.join('\n')}\n`, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=3600',
		},
	});
}
