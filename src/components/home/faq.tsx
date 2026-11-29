'use client';

import Link from 'next/link';
import { ArrowUpRight, Plus, Minus } from 'lucide-react';
import { useState } from 'react';
import { faqs } from '@/data/company';

export function Faq() {
	const [open, setOpen] = useState<number | null>(0);
	return (
		<section className="section faq-section">
			<div className="section-heading">
				<div>
					<p className="eyebrow">COLD-CHAIN QUESTIONS</p>
					<h2>Answers for your<br />logistics.</h2>
				</div>
				<div className="heading-aside">
					<p>Common questions about KulMax cold-chain transport, coverage and quotations in Rwanda.</p>
					<Link className="text-link" href="/faq">See all FAQs <ArrowUpRight size={18} /></Link>
				</div>
			</div>
			<div className="faq-list">
				{faqs.slice(0, 4).map((faq, i) => {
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
		</section>
	);
}
