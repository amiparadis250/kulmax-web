import { Link } from 'react-router';
import { ArrowUpRight, MapPin, Globe2, Truck } from 'lucide-react';
import { coverageAreas, expansionRegions, contactInfo } from '@/data/company';

export function CoverageContent() {
	return (
		<section className="section directory-section">
			<div className="coverage-page-grid">
				<div>
					<p className="eyebrow">COVERAGE & REGIONAL READINESS</p>
					<h2>Cold-chain logistics,<br />nationwide and growing.</h2>
					<p>KulMax operates refrigerated and frozen transport from a central Kigali hub, connecting producers, distributors and retailers across all five provinces of Rwanda. Our network is structured to extend into the wider East African Community as regional demand grows.</p>
					<Link to="/contact" className="button primary">Request a quotation <ArrowUpRight size={18} /></Link>
				</div>
				<div className="coverage-stat">
					<Truck size={28} strokeWidth={1.5} />
					<h3>Nationwide cold chain</h3>
					<p>Temperature-controlled transport and distribution across Rwanda, with cross-border readiness for East Africa.</p>
				</div>
			</div>

			<div className="coverage-blocks">
				<div className="coverage-block">
					<h3><MapPin size={20} /> Rwanda service areas</h3>
					<ul>
						{coverageAreas.map(area => (
							<li key={area.region}>
								<span>{area.region}</span>
								<p>{area.note}</p>
							</li>
						))}
					</ul>
				</div>
				<div className="coverage-block alt">
					<h3><Globe2 size={20} /> Regional expansion readiness</h3>
					<ul>
						{expansionRegions.map(area => (
							<li key={area.region}>
								<span>{area.region}</span>
								<p>{area.note}</p>
							</li>
						))}
					</ul>
				</div>
			</div>

			<div className="coverage-cta">
				<div>
					<p className="eyebrow">READY TO MOVE?</p>
					<h2>Ask about a route<br />in your region.</h2>
				</div>
				<Link className="button yellow" to="/contact">Talk to our team <ArrowUpRight size={19} /></Link>
			</div>

			<p className="form-hint coverage-foot">Hub: {contactInfo.street}, {contactInfo.city}, {contactInfo.country}. Contact us to confirm availability for your specific route and temperature requirements.</p>
		</section>
	);
}
