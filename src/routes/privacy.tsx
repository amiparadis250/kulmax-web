import type { Route } from './+types/privacy';
import { seo } from '@/lib/seo';
import { heroImage } from '@/data/company';
import { PageIntro } from '@/components/page-intro';
import { PrivacyContent } from '@/components/privacy-content';
export function meta({ matches, location }: Route.MetaArgs) { return seo({ matches, location }, { title: 'Privacy & data protection | KulMax', description: 'Learn how KulMax uses inquiry and customer portal information, protects delivery data and handles requests about your personal information.', image: heroImage }); }
export default function Privacy() { return <main><PageIntro eyebrow="PRIVACY & DATA PROTECTION" title="Your information. Handled with care." description="How we handle the information you share through our website and customer portal." action={false} /><PrivacyContent /></main>; }
