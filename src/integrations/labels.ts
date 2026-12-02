import type { BusinessCategory, TransportNeeded } from './types';

/** Wording for the signup answers (the staff app shows the same labels). */
export const businessCategoryLabels: Record<BusinessCategory, string> = {
	agriculture: 'Agriculture',
	hospitality: 'Hospitality',
	food_beverage: 'Food & beverage',
	retail: 'Retail',
	other: 'Other',
};

export const transportNeededLabels: Record<TransportNeeded, string> = {
	refrigerated: 'Refrigerated transport',
	fresh_produce: 'Fresh produce transport',
	food_delivery: 'Food delivery',
	parcel_delivery: 'Parcel delivery',
	other: 'Other',
};

export const BUSINESS_CATEGORIES = Object.keys(businessCategoryLabels) as BusinessCategory[];
export const TRANSPORT_TYPES = Object.keys(transportNeededLabels) as TransportNeeded[];
