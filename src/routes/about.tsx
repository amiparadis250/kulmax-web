import type { Route } from './+types/about';
import { seo } from '@/lib/seo';
import { heroImage } from '@/data/company';
import { PageIntro } from '@/components/page-intro';
import { Story } from '@/components/home/story';
import { Process } from '@/components/home/process';
export function meta({ matches, location }: Route.MetaArgs) { return seo({ matches, location }, { title: 'About KulMax | Cold-chain logistics partner in Rwanda', description: 'KulMax is a Rwanda-based cold-chain logistics partner for perishable goods. Product-first handling, refrigerated transport planning and clear communication across East Africa.', image: heroImage, jsonLd: { '@context': 'https://schema.org', '@type': 'AboutPage', mainEntity: { '@type': 'Organization', name: 'KulMax', description: 'Cold-chain and refrigerated transport logistics in Rwanda.' } } }); }
export default function About() { return <main><PageIntro eyebrow="ABOUT KULMAX" title="Fresh thinking. Responsible logistics." description="We serve the businesses that feed, host and supply our communities. Every shipment is a responsibility we take seriously." /><Story /><Process /></main>; }
