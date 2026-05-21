import { apiFetch, ApiResult } from './api';

export interface ApiUser {
  uid:             string;
  email:           string;
  role:            string;
  status:          'pending_approval' | 'approved' | 'rejected' | 'suspended';
  firstName:       string;
  lastName:        string;
  phone?:          string | null;       // legacy alias
  phoneNumber?:    string | null;       // canonical DB field
  enrolledCourses: number;
  createdAt:       string;
}

export interface ApiUserEnrollment {
  courseId:          string;
  courseTitle:       string;
  enrollmentState:   string;
  completionPercent: number;
  approvedAt?:       string;
}

export interface ApiUserDetail extends ApiUser {
  profilePhotoUrl: string | null;
  phone?:          string | null;
  phoneNumber?:    string | null;
  enrollments:     ApiUserEnrollment[];
}

interface PaginatedUsers {
  items:      ApiUser[];
  nextCursor: string | null;
  total:      number;
}

export function listUsers(params: {
  status?: string;
  role?:   string;
  q?:      string;
  cursor?: string;
} = {}): Promise<ApiResult<PaginatedUsers>> {
  const query = new URLSearchParams({ limit: '25' });
  if (params.status) query.set('status', params.status);
  if (params.role)   query.set('role',   params.role);
  if (params.q)      query.set('q',      params.q);
  if (params.cursor) query.set('cursor', params.cursor);
  return apiFetch<PaginatedUsers>(`/users?${query.toString()}`, {
    method: 'GET',
    tag:    'users.list',
  });
}

export function getUserById(uid: string): Promise<ApiResult<ApiUserDetail>> {
  return apiFetch<ApiUserDetail>(`/users/${uid}`, {
    method: 'GET',
    tag:    'users.getById',
  });
}

export function suspendUser(
  uid: string,
  reason?: string,
): Promise<ApiResult<{ uid: string; status: string }>> {
  const trimmed = reason?.trim();
  return apiFetch(`/users/${uid}/suspend`, {
    method: 'POST',
    // Per API Reference v2.3.0 §4.5, the body shape is `{ "reason": "..." }`.
    // The backend's schema validator rejects an empty `{}` (returns
    // VALIDATION_ERROR "Request validation failed"), so when the admin
    // doesn't supply a reason we send no body at all — same pattern as the
    // reactivate endpoint.
    body: trimmed ? { reason: trimmed } : undefined,
    tag:    'users.suspend',
  });
}

export function reactivateUser(
  uid: string,
): Promise<ApiResult<{ uid: string; status: string }>> {
  return apiFetch(`/users/${uid}/reactivate`, {
    method: 'POST',
    tag:    'users.reactivate',
    // No body — must not send body for this endpoint
  });
}

// ─── POST /users — API Reference v2.3.0 §4.7 ────────────────────────────────
// Create a new leader or G12 account. Roles: admin, super_admin.
// G12 may receive 403 — handle gracefully in the caller.
export interface CreateLeaderPayload {
  firstName:       string;
  lastName:        string;
  email:           string;
  initialPassword: string;
  role:            'leader' | 'g12';
}

export function createLeaderUser(
  payload: CreateLeaderPayload,
): Promise<ApiResult<ApiUser>> {
  return apiFetch<ApiUser>('/users', {
    method: 'POST',
    body:   payload,
    tag:    'users.create',
  });
}

// ─── PATCH /users/:uid/roles — API Reference v2.3.0 §4.3 ─────────────────────
// (See `patchUserRoles` below.) The same empty-body validation gotcha that
// affected suspendUser also affects the suspend/reject endpoints in
// adminManagement.ts, registrations.ts, and enrollments.ts — see those files.


export interface PatchUserRolesBody {
  add?:    string[];
  remove?: string[];
}

export interface PatchUserRolesResult {
  uid:   string;
  roles: string[];
}

export function patchUserRoles(
  uid:  string,
  body: PatchUserRolesBody,
): Promise<ApiResult<PatchUserRolesResult>> {
  // Per API Reference v2.3.0 §4.3, the body shape is `{ "add": [...], "remove": [...] }`.
  // The backend's schema validator requires BOTH keys to be present (returns
  // VALIDATION_ERROR "Request validation failed" otherwise). Default any
  // missing key to an empty array.
  return apiFetch<PatchUserRolesResult>(`/users/${uid}/roles`, {
    method: 'PATCH',
    body: {
      add:    body.add    ?? [],
      remove: body.remove ?? [],
    },
    tag:    'users.patchRoles',
  });
}
