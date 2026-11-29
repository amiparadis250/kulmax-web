import { Link } from 'react-router';
import { Snowflake, Truck, Route, ArrowUpRight, Package } from 'lucide-react';
import { services } from '@/data/company';

const icons = [Snowflake, Truck, Route];
const coldServices = services.filter((s) => !s.ambient);
const ambientService = services.find((s) => s.ambient);

export function Services() {
	return (
		<section className="section services-section">
			<div className="section-heading">
				<div>
					<p className="eyebrow">OUR SERVICES</p>
					<h2>A fresh approach.<br />An end-to-end partner.</h2>
				</div>
				<div className="heading-aside">
					<p>Cold-chain logistics is what we do best — refrigerated and frozen transport built around your perishable goods. And when you have other products to move, we handle those too.</p>
					<Link className="text-link" to="/services">Discover all services <ArrowUpRight size={18} /></Link>
				</div>
			</div>
			<div className="service-grid">
				{coldServices.map((service, i) => {
					const Icon = icons[i];
					return (
						<Link to={`/services/${service.slug}`} className="service-card" key={service.slug}>
							<div className="service-card-top">
								<Icon size={30} strokeWidth={1.5} />
								<span>{service.number}</span>
							</div>
							<h3>{service.title}</h3>
							<p>{service.short}</p>
							<span className="card-arrow"><ArrowUpRight size={21} /></span>
						</Link>
					);
				})}
			</div>
			{ambientService && (
				<div className="ambient-band">
					<Package size={28} strokeWidth={1.5} className="ambient-icon" />
					<div>
						<p className="eyebrow">BEYOND THE COLD CHAIN</p>
						<h3>We also move ambient-temperature goods.</h3>
						<p>Not every product needs refrigeration. For parcels and other products that travel well at ambient temperature, we offer the same careful handling, planning and delivery visibility across Rwanda.</p>
					</div>
					<Link to={`/services/${ambientService.slug}`} className="text-link">Explore ambient transport <ArrowUpRight size={18} /></Link>
				</div>
			)}
		</section>
	);
}
