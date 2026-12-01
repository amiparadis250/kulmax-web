import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { brandLogo } from '@/data/company';
import { siteOrigin } from '@/lib/site';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { FloatingWhatsApp } from '@/components/floating-whatsapp';
import './globals.css';

// Same typeface as the staff portal (Kulmax-frontend). Inter is a variable font: every weight
// the site uses (400–800, including the 650 headline) comes from one file.
const inter = Inter({
	subsets: ['latin'],
	variable: '--font-inter',
	display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
	return {
		metadataBase: new URL(await siteOrigin()),
		title: 'KulMax | Cold-chain & refrigerated transport in Rwanda',
		icons: { icon: { url: brandLogo, type: 'image/png' } },
	};
}

export const viewport: Viewport = {
	width: 'device-width',
	initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		// suppressHydrationWarning absorbs attributes injected by browser extensions; one element deep.
		<html lang="en" className={inter.variable} suppressHydrationWarning>
			<body suppressHydrationWarning>
				<div id="root">
					<SiteHeader />
					{children}
					<SiteFooter />
					<FloatingWhatsApp />
				</div>
			</body>
		</html>
	);
}
