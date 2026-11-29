'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Menu, X, UserRound } from 'lucide-react';
import { useDisclosure } from '@/hooks/use-disclosure';
import { brandLogo } from '@/data/company';

export function SiteHeader() {
 const menu = useDisclosure();
 const pathname = usePathname();
 const isActive = (to: string) => (to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`));
 const links = [['/', 'Home'], ['/services', 'Services'], ['/industries', 'Industries'], ['/coverage', 'Coverage'], ['/about', 'About'], ['/faq', 'FAQ'], ['/contact', 'Contact']];
 return <header className="site-header"><div className="header-rail"><Link href="/" className="brand-logo" aria-label="KulMax home"><img src={brandLogo} alt="KulMax" width={1553} height={1075} /></Link><nav className="desktop-nav" aria-label="Main navigation">{links.map(([to, label]) => <Link key={to} href={to} className={isActive(to) ? 'active' : undefined} aria-current={isActive(to) ? 'page' : undefined}>{label}</Link>)}</nav><div className="header-actions"><Link href="/portal" className="portal-link"><UserRound size={16} /> Customer portal</Link><Link href="/portal?tab=request" className="button primary small">Request a shipment <ArrowUpRight size={16} /></Link><button className="menu-toggle" {...menu.triggerProps} aria-label={menu.isOpen ? 'Close menu' : 'Open menu'}>{menu.isOpen ? <X /> : <Menu />}</button></div></div>{menu.isOpen && <nav className="mobile-nav" {...menu.panelProps} aria-label="Mobile navigation">{links.map(([to, label]) => <Link key={to} href={to} onClick={menu.close}>{label}</Link>)}<Link href="/portal" onClick={menu.close}>Customer portal</Link><Link href="/portal?tab=request" onClick={menu.close}>Request a shipment</Link></nav>}</header>;
}
