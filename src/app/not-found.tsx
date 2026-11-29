import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export default function NotFound() {
	return (
		<main>
			<section className="page-intro">
				<div className="section">
					<p className="eyebrow">404</p>
					<h1>The requested page could not be found.</h1>
					<p className="intro-description">The link may be broken, or the page may have moved.</p>
					<Link href="/" className="button primary">Back to home <ArrowUpRight size={18} /></Link>
				</div>
			</section>
		</main>
	);
}
