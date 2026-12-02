/**
 * API types for the client portal. Generated from the backend's OpenAPI into `schema.d.ts`
 * (`npm run api:types`, never edited by hand); only the client-facing ones are re-exported here.
 */
import type { components } from './schema';

type Schemas = components['schemas'];

export type ClientMe = Schemas['ClientMeOut'];
export type ClientType = Schemas['ClientType'];
export type BusinessCategory = Schemas['BusinessCategory'];
export type TransportNeeded = Schemas['TransportNeeded'];
export type ClientTokens = Schemas['ClientTokenOut'];
export type SignupBody = Schemas['SignupIn'];
export type ProfileUpdateBody = Schemas['ProfileUpdateIn'];
export type InquiryBody = Schemas['InquiryIn'];
export type MessageOut = Schemas['MessageOut'];
export type ApiErrorBody = Schemas['ErrorResponse'];
export type OrderStatus = Schemas['OrderStatus'];
export type ServiceType = Schemas['ServiceType'];
export type OrderListItem = Schemas['OrderClientListOut'];
export type Order = Schemas['OrderClientOut'];
export type OrderCreateBody = Schemas['OrderClientCreate'];
export type OrderUpdateBody = Schemas['OrderClientUpdate'];
export type OrderLine = Schemas['LineOut'];
export type Message = Schemas['MessageClientOut'];
export type Payment = Schemas['PaymentClientOut'];
export type PaymentMethod = Schemas['PaymentMethod'];

/** `Page[T]` from the backend's pagination. */
export type Page<T> = { items: T[]; total: number; page: number; limit: number };
