import { Link } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
export function PageIntro({ eyebrow, title, description, action = true }: { eyebrow: string; title: string; description: string; action?: boolean }) {
 return <section className="page-intro"><div className="section"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="intro-description">{description}</p>{action && <Link to="/portal?tab=request" className="button primary">Request a shipment <ArrowUpRight size={18} /></Link>}</div></section>;
}
