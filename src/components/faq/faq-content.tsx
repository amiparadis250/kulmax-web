'use client';

import Link from 'next/link';
import { ArrowUpRight, Plus, Minus } from 'lucide-react';
import { useState } from 'react';
import { faqs } from '@/data/company';

export function FaqContent() {
	const [open, setOpen] = useState<number | null>(0);
	return (
		<section className="section faq-section">
			<div className="faq-page-intro">
				<p className="eyebrow">FREQUENTLY ASKED QUESTIONS</p>
				<h2>Cold-chain logistics,<br />explained.</h2>
				<p>Answers to common questions about KulMax refrigerated transport, coverage and quotations in Rwanda and the East African region.</p>
			</div>
			<div className="faq-list">
				{faqs.map((faq, i) => {
					const isOpen = open === i;
					return (
						<div className="faq-item" key={faq.question}>
							<button className="faq-question" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen}>
								<span>{faq.question}</span>
								{isOpen ? <Minus size={20} /> : <Plus size={20} />}
							</button>
							{isOpen && <p className="faq-answer">{faq.answer}</p>}
						</div>
					);
				})}
			</div>
			<div className="coverage-cta">
				<div>
					<p className="eyebrow">STILL HAVE QUESTIONS?</p>
					<h2>Let’s talk about<br />your cold-chain needs.</h2>
				</div>
				<Link className="button yellow" href="/contact">Request a quotation <ArrowUpRight size={19} /></Link>
			</div>
		</section>
	);
}
