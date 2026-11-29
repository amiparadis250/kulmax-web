import { Snowflake, ThermometerSnowflake, Boxes, Truck, MapPinned, LayoutDashboard } from 'lucide-react';
import { capabilities } from '@/data/company';

const icons = [ThermometerSnowflake, Snowflake, Boxes, Truck, MapPinned, LayoutDashboard];

export function Capabilities() {
	return (
		<section className="capabilities-section">
			<div className="section">
				<div className="section-heading">
					<div>
						<p className="eyebrow">COLD-CHAIN CAPABILITIES</p>
						<h2>Built for the<br />cold chain.</h2>
					</div>
					<div className="heading-aside">
						<p>Refrigerated transport, temperature monitoring and coordinated distribution — the capabilities that keep perishable goods fresh and businesses supplied across Rwanda.</p>
					</div>
				</div>
				<div className="capability-grid">
					{capabilities.map((item, i) => {
						const Icon = icons[i];
						return (
							<div className="capability-card" key={item.title}>
								<Icon size={26} strokeWidth={1.5} />
								<h3>{item.title}</h3>
								<p>{item.text}</p>
							</div>
						);
					})}
				</div>
			</div>
		</section>
	);
}
