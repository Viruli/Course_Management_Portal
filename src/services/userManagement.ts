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

// ─── PATCH /users/:uid/roles — deployed backend uses { role, action } shape ───
// The spec doc says { add:[], remove:[] } but the deployed backend validates
// for { "role": "leader", "action": "add" } instead. If multiple roles are
// supplied, one request is fired per role sequentially.

export interface PatchUserRolesBody {
  add?:    string[];
  remove?: string[];
}

export interface PatchUserRolesResult {
  uid:   string;
  roles: string[];
}

export async function patchUserRoles(
  uid:  string,
  body: PatchUserRolesBody,
): Promise<ApiResult<PatchUserRolesResult>> {
  const ops: { role: string; action: 'add' | 'remove' }[] = [
    ...(body.add    ?? []).map((r) => ({ role: r, action: 'add'    as const })),
    ...(body.remove ?? []).map((r) => ({ role: r, action: 'remove' as const })),
  ];
  if (ops.length === 0) {
    throw new Error('patchUserRoles: at least one role must be in add or remove');
  }
  let last: ApiResult<PatchUserRolesResult> | undefined;
  for (const op of ops) {
    last = await apiFetch<PatchUserRolesResult>(`/users/${uid}/roles`, {
      method: 'PATCH',
      body:   { role: op.role, action: op.action },
      tag:    'users.patchRoles',
    });
  }
  return last!;
}
