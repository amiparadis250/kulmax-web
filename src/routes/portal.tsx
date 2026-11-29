import type { Route } from './+types/portal';
import { seo } from '@/lib/seo';
import { requireAuth } from '@/lib/require-auth';
import { Dashboard } from '@/components/portal/dashboard';
import { heroImage } from '@/data/company';
export function meta({ matches, location }: Route.MetaArgs) { return seo({ matches, location }, { title: 'Customer portal | KulMax', description: 'Manage your KulMax shipping requests, parcels, delivery history, addresses and notifications in your secure customer portal.', image: heroImage, noindex: true }); }
export function clientLoader({ url }: Route.ClientLoaderArgs) { return { user: requireAuth(`/login?next=${encodeURIComponent(`/portal${url.search}`)}`) }; }
clientLoader.hydrate = true as const;
export function HydrateFallback() { return <main className="portal-loading"><p>Opening your secure customer portal…</p></main>; }
export default function Portal({ loaderData }: Route.ComponentProps) { return <Dashboard owner={loaderData.user.id} />; }
