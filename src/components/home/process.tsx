import { Link } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
import { processSteps } from '@/data/company';
export function Process() {
 return <section className="section process-section"><div className="section-heading"><div><p className="eyebrow">SIMPLE FROM THE START</p><h2>From your door.<br />To their business.</h2></div><Link to="/portal" className="text-link">Meet your customer portal <ArrowUpRight size={18} /></Link></div><ol className="process-list">{processSteps.map((step, i) => <li key={step.title}><span className="process-number">0{i + 1}</span><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol><div className="cta-band"><div><p className="eyebrow">LET’S GET MOVING</p><h2>A better journey starts<br />with a conversation.</h2></div><Link className="button yellow" to="/contact">Talk to our team <ArrowUpRight size={19} /></Link></div></section>;
}
