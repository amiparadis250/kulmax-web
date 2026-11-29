'use client';

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
	return (
		<main>
			<section className="page-intro">
				<div className="section">
					<p className="eyebrow">ERROR</p>
					<h1>An unexpected error occurred.</h1>
					<p className="intro-description">Please try again in a moment.</p>
					<button type="button" className="button primary" onClick={reset}>Try again</button>
				</div>
			</section>
		</main>
	);
}
