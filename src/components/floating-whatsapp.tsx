import { contactInfo } from '@/data/company';
import { whatsappUrl } from '@/lib/contact-links';

/**
 * Persistent floating WhatsApp shortcut, visible on every page on desktop and
 * mobile. Links to KulMax's customer-care WhatsApp number.
 */
export function FloatingWhatsApp() {
	const href = whatsappUrl({
		phone: contactInfo.phone,
		text: `Hello ${contactInfo.company}, I would like to enquire about your cold-chain logistics services.`,
	});

	return (
		<a
			className="floating-whatsapp"
			href={href}
			target="_blank"
			rel="noreferrer"
			aria-label={`Chat with ${contactInfo.company} on WhatsApp at ${contactInfo.phone}`}
		>
			<span className="floating-whatsapp-pulse" aria-hidden="true" />
			<svg className="floating-whatsapp-icon" viewBox="0 0 24 24" aria-hidden="true">
				<path
					fill="currentColor"
					d="M12.04 2a9.94 9.94 0 0 0-8.55 15.02L2.2 22l5.14-1.35A9.94 9.94 0 1 0 12.04 2Zm0 18.08a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-3.05.8.82-2.97-.2-.31a8.14 8.14 0 1 1 6.86 3.79Z"
				/>
				<path
					fill="currentColor"
					d="M16.76 13.95c-.26-.13-1.53-.76-1.77-.85-.24-.09-.41-.13-.58.13-.17.26-.67.85-.82 1.02-.15.17-.3.19-.56.06-.26-.13-1.1-.4-2.1-1.28-.78-.69-1.3-1.54-1.45-1.8-.15-.26-.02-.4.11-.53.12-.12.26-.3.39-.45.13-.15.17-.26.26-.43.09-.17.04-.32-.02-.45-.06-.13-.58-1.4-.8-1.91-.21-.5-.42-.43-.58-.44h-.5c-.17 0-.45.06-.69.32-.24.26-.9.88-.9 2.15s.92 2.49 1.05 2.66c.13.17 1.81 2.76 4.39 3.87.61.26 1.09.42 1.46.54.61.19 1.16.16 1.59.1.49-.07 1.53-.63 1.75-1.24.22-.61.22-1.13.15-1.24-.06-.11-.24-.17-.5-.3Z"
				/>
			</svg>
		</a>
	);
}
