import { Link } from 'react-router';
import { ArrowUpRight, MapPin, Globe2 } from 'lucide-react';
import { coverageAreas, expansionRegions } from '@/data/company';

export function Coverage() {
	return (
		<section className="section coverage-section">
			<div className="section-heading">
				<div>
					<p className="eyebrow">WHERE WE OPERATE</p>
					<h2>Cold-chain coverage<br />across Rwanda.</h2>
				</div>
				<div className="heading-aside">
					<p>From our Kigali hub to every province, KulMax keeps perishable goods moving at the right temperature — and we are structured to grow into the wider East African region.</p>
					<Link className="text-link" to="/coverage">View coverage & regional readiness <ArrowUpRight size={18} /></Link>
				</div>
			</div>
			<div className="coverage-grid">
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
		</section>
	);
}
