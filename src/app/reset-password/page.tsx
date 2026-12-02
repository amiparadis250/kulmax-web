import { Suspense } from 'react';
import { seo } from '@/lib/seo';
import { heroImage } from '@/data/company';
import { ResetPassword } from '@/components/auth/reset-password';

export const metadata = seo({
	title: 'Reset your password | KulMax',
	description: 'Choose a new password for your KulMax customer account.',
	path: '/reset-password',
	image: heroImage,
	noindex: true,
});

export default function ResetPasswordPage() {
	return (
		<main>
			{/* The token is in the URL, which is only known in the browser for a static page. */}
			<Suspense>
				<ResetPassword />
			</Suspense>
		</main>
	);
}
