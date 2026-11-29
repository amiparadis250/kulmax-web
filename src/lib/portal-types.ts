import type { RecordModel } from '@/lib/db-client';
export interface ShippingRequest extends RecordModel { company: string; goods: string; collection_address: string; collection_country: string; collection_district: string; collection_gps: string; delivery_address: string; delivery_country: string; delivery_district: string; delivery_gps: string; collection_date: string; temperature: string; quantity: number; status: string; owner: string; }
export interface Parcel extends RecordModel { tracking_number: string; description: string; status: string; destination: string; expected_delivery: string; temperature: string; owner: string; }
export interface DeliveryEvent extends RecordModel { parcel: string; status: string; details: string; occurred_at: string; }
export interface Address extends RecordModel { label: string; address: string; contact_name: string; phone: string; }
export interface Notification extends RecordModel { title: string; message: string; read: boolean; }
