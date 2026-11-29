'use client';

import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { useFormSubmission } from '@/hooks/use-form-submission';
import { db } from '@/lib/db-client';
import { services } from '@/data/company';

export function InquiryForm() {
	const form = useFormSubmission({ submit: (_values, data) => db.collection('inquiries').create(data) });
	return (
		<section className="section contact-layout">
			<div>
								<h2>Tell us what<br />you need to move.</h2>
				<p>Share your shipment details and our team will prepare a qualified cold-chain quotation. The more we know about your goods, route and temperature requirements, the more accurate your quote will be.</p>
				<div className="contact-note">
					<h3>Already a KulMax customer?</h3>
					<p>Use your customer portal to submit shipping requests and view your parcels. Please do not include passwords or payment information in your message.</p>
				</div>
			</div>
			<form className="form-panel" onSubmit={form.onSubmit}>
				<input {...form.honeypotProps} />
				<div className="form-grid">
					<label>Full name<input name="name" autoComplete="name" required maxLength={200} placeholder="Your full name" /></label>
					<label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@company.com" /></label>
					<label>Company<input name="company" autoComplete="organization" maxLength={200} placeholder="Your business" /></label>
					<label>Phone number <span>(optional)</span><input name="phone" type="tel" autoComplete="tel" maxLength={60} placeholder="Including country code" /></label>
					<label className="full">Service needed<select name="service"><option>General inquiry</option>{services.map(s => <option key={s.slug}>{s.title}</option>)}<option>Cross-border cold chain</option><option>Delivery support</option></select></label>
					<label className="full">Commodity / goods<input name="commodity" maxLength={500} placeholder="e.g. fresh produce, dairy, frozen meat, pharmaceuticals" /></label>
					<label>Collection point (origin)<input name="origin" maxLength={500} placeholder="e.g. Kigali, Musanze" /></label>
					<label>Delivery point (destination)<input name="destination" maxLength={500} placeholder="e.g. Rubavu, Huye" /></label>
					<label>Temperature range<select name="temperature_range"><option value="">Select if applicable</option><option>Chilled (+2°C to +8°C)</option><option>Frozen (−18°C)</option><option>Ambient</option><option>Multiple temperatures</option></select></label>
					<label>Volume / weight <span>(optional)</span><input name="volume" maxLength={200} placeholder="e.g. 2 pallets, 500 kg" /></label>
					<label className="full">Timeline / delivery date <span>(optional)</span><input name="timeline" maxLength={100} placeholder="e.g. weekly recurring, specific date" /></label>
					<label className="full">Additional details<textarea name="message" rows={4} maxLength={5000} placeholder="Tell us about your products, routes or questions…" /></label>
				</div>
				<label className="check-label"><input type="checkbox" required /> I have read the privacy notice and agree to be contacted about this quotation request.</label>
				<p className="form-hint">Your contact details are kept private and used to respond to your inquiry.</p>
				<button className="button primary" disabled={form.isSubmitting}>{form.isSubmitting ? 'Sending request…' : 'Request a quotation'}<ArrowUpRight size={18} /></button>
				{form.isSuccess && <p className="success" role="status"><CheckCircle2 size={18} /> Your quotation request has been received. Our team will review your requirements and respond shortly. Thank you for contacting KulMax.</p>}
				{form.isError && <div role="alert" className="error"><p>We couldn’t send your request. Check your details and try again.</p>{Object.entries(form.fieldErrors).map(([field, message]) => <p key={field}>{field.replaceAll('_', ' ')}: {message}</p>)}</div>}
			</form>
		</section>
	);
}
