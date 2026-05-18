import { apiFetch, ApiResult } from './api';
import type { ApiUserProfile } from './auth';

export interface UpdateProfilePayload {
  firstName?: string;
  lastName?:  string;
  phone?:     string | null;
  // profilePhotoUrl deferred — requires cloud storage upload first
}

export function updateMyProfile(patch: UpdateProfilePayload): Promise<ApiResult<ApiUserProfile>> {
  return apiFetch<ApiUserProfile>('/me', {
    method: 'PATCH',
    body: patch,
    tag: 'profile.update',
  });
}

export function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<ApiResult<{ message: string }>> {
  return apiFetch<{ message: string }>('/me/change-password', {
    method: 'POST',
    body: { currentPassword, newPassword },
    tag: 'profile.changePassword',
    redactFields: ['currentPassword', 'newPassword'],
  });
}
