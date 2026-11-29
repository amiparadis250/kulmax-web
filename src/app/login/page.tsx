import { Suspense } from 'react';
import { seo } from '@/lib/seo';
import { heroImage } from '@/data/company';
import { AuthForm } from '@/components/auth/auth-form';

export const metadata = seo({
	title: 'Customer sign in | KulMax',
	description: 'Securely sign in to your KulMax customer account to request shipments, track parcels and manage delivery addresses.',
	path: '/login',
	image: heroImage,
	noindex: true,
});

export default function Login() {
	return (
		<main>
			{/* AuthForm reads ?next= from the URL, which is only known in the browser for a static page. */}
			<Suspense>
				<AuthForm />
			</Suspense>
		</main>
	);
}
