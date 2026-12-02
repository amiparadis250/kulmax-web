import { Suspense } from 'react';
import { seo } from '@/lib/seo';
import { heroImage } from '@/data/company';
import { VerifyEmail } from '@/components/auth/verify-email';

export const metadata = seo({
	title: 'Confirm your email | KulMax',
	description: 'Confirm the email address of your KulMax customer account.',
	path: '/verify-email',
	image: heroImage,
	noindex: true,
});

export default function VerifyEmailPage() {
	return (
		<main>
			{/* The token is in the URL, which is only known in the browser for a static page. */}
			<Suspense>
				<VerifyEmail />
			</Suspense>
		</main>
	);
}
