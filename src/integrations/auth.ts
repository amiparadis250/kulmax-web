/**
 * Client account calls (backend `clients` feature, docs/specs/clients.md). Every function talks
 * to `/api/v1/client/...` through `api` and keeps the stored session in step.
 */
import { api } from './client';
import { readSession, updateSessionClient, writeSession } from './session';
import type { ClientMe, ClientTokens, InquiryBody, MessageOut, ProfileUpdateBody, SignupBody } from './types';

export async function login(email: string, password: string): Promise<ClientMe> {
	const tokens = await api.post<ClientTokens>('/auth/login', { email: email.trim(), password }, { auth: false });
	const client = await api.get<ClientMe>('/me', { token: tokens.access_token });
	writeSession({ access_token: tokens.access_token, refresh_token: tokens.refresh_token, client });
	return client;
}

/** Revokes the refresh token on the server (best effort), then forgets the session. */
export async function logout(): Promise<void> {
	const session = readSession();
	writeSession(null);
	if (session) await api.post('/auth/logout', { refresh_token: session.refresh_token }, { auth: false }).catch(() => undefined);
}

export const signup = (body: SignupBody) => api.post<MessageOut>('/auth/signup', body, { auth: false });

export const forgotPassword = (email: string) => api.post<MessageOut>('/auth/forgot-password', { email: email.trim() }, { auth: false });

export const resetPassword = (token: string, newPassword: string) =>
	api.post<MessageOut>('/auth/reset-password', { token, new_password: newPassword }, { auth: false });

/** Uses the link's token; if this browser is signed in as that client, the stored profile is refreshed. */
export async function verifyEmail(token: string): Promise<ClientMe> {
	const client = await api.post<ClientMe>('/auth/verify-email', { token }, { auth: false });
	if (readSession()?.client.id === client.id) updateSessionClient(client);
	return client;
}

export const resendVerification = () => api.post<MessageOut>('/auth/resend-verification');

export async function reloadMe(): Promise<ClientMe> {
	const client = await api.get<ClientMe>('/me');
	updateSessionClient(client);
	return client;
}

export async function updateProfile(body: ProfileUpdateBody): Promise<ClientMe> {
	const client = await api.patch<ClientMe>('/me', body);
	updateSessionClient(client);
	return client;
}

export const changeEmail = (newEmail: string, currentPassword: string) =>
	api.post<MessageOut>('/me/change-email', { new_email: newEmail.trim(), current_password: currentPassword });

/** The public website contact form (backend `inquiries`). */
export const sendInquiry = (body: InquiryBody) => api.post<MessageOut>('/inquiries', body, { auth: false });
