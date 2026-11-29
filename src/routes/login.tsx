import type { Route } from './+types/login';
import { seo } from '@/lib/seo';
import { AuthForm } from '@/components/auth/auth-form';
import { heroImage } from '@/data/company';
export function meta({ matches, location }: Route.MetaArgs) { return seo({ matches, location }, { title: 'Customer sign in | KulMax', description: 'Securely sign in to your KulMax customer account to request shipments, track parcels and manage delivery addresses.', image: heroImage, noindex: true }); }
export default function Login() { return <main><AuthForm /></main>; }
