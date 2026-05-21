import { apiFetch, ApiResult, ApiError } from './api';
import { getAuthToken } from './getAuthToken';
import type { ApiUserProfile } from './auth';

const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;

// ─── Update profile ───────────────────────────────────────────────────────────

export interface UpdateProfilePayload {
  firstName?:          string;
  lastName?:           string;
  preferredLanguage?:  string;   // "si" | "ta" | "en"
  profilePhotoUrl?:    string | null;
  phoneNumber?:        string | null;  // DB field name used by backend
}

// §3.2
export function updateMyProfile(patch: UpdateProfilePayload): Promise<ApiResult<ApiUserProfile>> {
  return apiFetch<ApiUserProfile>('/me', {
    method: 'PATCH',
    body:   patch,
    tag:    'profile.update',
  });
}

// ─── Change password ──────────────────────────────────────────────────────────

// §3.3
export function changePassword(
  currentPassword: string,
  newPassword:     string,
): Promise<ApiResult<void>> {
  return apiFetch<void>('/me/change-password', {
    method:       'POST',
    body:         { currentPassword, newPassword },
    tag:          'profile.changePassword',
    redactFields: ['currentPassword', 'newPassword'],
  });
}

// ─── Avatar upload ────────────────────────────────────────────────────────────

// §3.4 — multipart/form-data; field name "photo"; max 2 MB.
// Uses raw fetch (not apiFetch) because apiFetch hardcodes Content-Type: application/json.
export async function uploadAvatar(
  photoUri: string,
  mimeType: 'image/jpeg' | 'image/png',
): Promise<ApiResult<{ profilePhotoUrl: string }>> {
  if (!BASE_URL) throw new Error('API base URL not configured.');

  const token = await getAuthToken();
  const url   = `${BASE_URL}/me/avatar`;

  const form = new FormData();
  form.append('photo', { uri: photoUri, name: `avatar.${mimeType === 'image/png' ? 'png' : 'jpg'}`, type: mimeType } as any);

  const startedAt = Date.now();
  const response  = await fetch(url, {
    method:  'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body:    form,
  });

  const text = await response.text();
  const data = text ? (() => { try { return JSON.parse(text); } catch { return null; } })() : null;

  if (!response.ok) {
    throw new ApiError(data?.error?.message ?? `Upload failed (${response.status}).`, {
      code:      data?.error?.code ?? 'UNKNOWN_ERROR',
      status:    response.status,
      details:   data?.error?.details,
      requestId: data?.requestId,
    });
  }

  return {
    data:       data as { profilePhotoUrl: string },
    status:     response.status,
    requestId:  response.headers.get('x-request-id') ?? undefined,
    url,
    durationMs: Date.now() - startedAt,
  };
}

// ─── Provider link / unlink ───────────────────────────────────────────────────

// §3.5 — Link a Google or Apple identity to the account.
export function linkProvider(
  provider: 'google' | 'apple',
  idToken:  string,
): Promise<ApiResult<{ providers: string[] }>> {
  return apiFetch<{ providers: string[] }>('/me/providers/link', {
    method: 'POST',
    body:   { provider, idToken },
    tag:    'profile.linkProvider',
  });
}

// §3.6 — Unlink a federated provider. Throws INVALID_STATE if it's the last sign-in method.
export function unlinkProvider(
  provider: 'google' | 'apple',
): Promise<ApiResult<{ providers: string[] }>> {
  return apiFetch<{ providers: string[] }>(`/me/providers/${provider}`, {
    method: 'DELETE',
    tag:    'profile.unlinkProvider',
  });
}

// ─── FCM token ────────────────────────────────────────────────────────────────

// §3.7 — Fire-and-forget: register FCM token after login. Never throws.
export async function registerFcmToken(token: string): Promise<void> {
  try {
    await apiFetch<void>('/me/fcm-token', {
      method: 'POST',
      body:   { token },
      tag:    'profile.registerFcm',
    });
  } catch { /* intentionally swallowed */ }
}

// §3.8 — Fire-and-forget: deregister FCM token on logout. Never throws.
export async function deregisterFcmToken(token: string): Promise<void> {
  try {
    await apiFetch<void>('/me/fcm-token', {
      method: 'DELETE',
      body:   { token },
      tag:    'profile.deregisterFcm',
    });
  } catch { /* intentionally swallowed */ }
}

// ─── Notification preferences ─────────────────────────────────────────────────

// §3.9
export function updateNotificationPreferences(
  prefs: { email: boolean; push: boolean },
): Promise<ApiResult<{ email: boolean; push: boolean }>> {
  return apiFetch<{ email: boolean; push: boolean }>('/me/notifications/preferences', {
    method: 'PATCH',
    body:   prefs,
    tag:    'profile.notificationPrefs',
  });
}
