import { Link } from 'react-router';
import { ArrowUpRight, Sprout, Utensils, Building2, ShoppingBasket, Boxes, Apple } from 'lucide-react';
import { industries } from '@/data/company';
const icons = [Sprout, Utensils, Building2, ShoppingBasket, Boxes, Apple];
export function Industries() {
 return <section className="industries-section"><div className="section"><div className="industry-heading"><p className="eyebrow">THE INDUSTRIES WE KEEP MOVING</p><h2>Different businesses.<br />The same commitment.</h2><p>Fresh produce. Busy kitchens. Stocked shelves.<br />Wherever freshness matters, KulMax belongs.</p><Link to="/industries" className="text-link">Find your industry <ArrowUpRight size={18} /></Link></div><div className="industry-list">{industries.map((industry, i) => { const Icon = icons[i]; return <Link key={industry.slug} to={`/industries/${industry.slug}`}><Icon size={22} strokeWidth={1.5} /><span>{industry.title}</span><ArrowUpRight size={20} /></Link>; })}</div></div></section>;
}
