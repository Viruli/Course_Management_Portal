import { apiFetch, ApiResult } from './api';

// Member view
export interface ApiRoleRequest {
  id:              string;
  requesterUid:    string;
  requestedRole:   'student';
  status:          'pending' | 'approved' | 'rejected';
  createdAt:       string;
  decidedAt:       string | null;
  decisionByName:  string | null;
  decisionNote:    string | null;
}

// Admin view — requester name/email embedded per §5.3
export interface ApiAdminRoleRequest extends ApiRoleRequest {
  requesterName?:  string | null;
  requesterEmail?: string | null;
  firstName?:      string | null;
  lastName?:       string | null;
  email?:          string | null;
}

interface PaginatedRoleRequests<T = ApiRoleRequest> {
  items:      T[];
  nextCursor: string | null;
  total:      number;
}

// §5.1 — Member requests to be granted the student role
export function requestStudentRole(): Promise<ApiResult<ApiRoleRequest>> {
  return apiFetch<ApiRoleRequest>('/role-requests', {
    method: 'POST',
    body:   { requestedRole: 'student' },
    tag:    'roleRequests.create',
  });
}

// §5.2 — List own role requests
export function getMyRoleRequests(): Promise<ApiResult<PaginatedRoleRequests>> {
  return apiFetch<PaginatedRoleRequests>('/role-requests/mine', {
    method: 'GET',
    tag:    'roleRequests.mine',
  });
}

// §5.3 — Admin: list all role requests
export function listRoleRequests(params: {
  status?: 'pending' | 'approved' | 'rejected';
  search?: string;
  limit?:  number;
  cursor?: string;
} = {}): Promise<ApiResult<PaginatedRoleRequests<ApiAdminRoleRequest>>> {
  const query = new URLSearchParams({ limit: String(params.limit ?? 50) });
  if (params.status) query.set('status', params.status);
  if (params.search) query.set('search', params.search);
  if (params.cursor) query.set('cursor', params.cursor);
  return apiFetch<PaginatedRoleRequests<ApiAdminRoleRequest>>(`/role-requests?${query.toString()}`, {
    method: 'GET',
    tag:    'roleRequests.list',
  });
}

// §5.5 — Admin: approve a role request
export function approveRoleRequest(
  id:   string,
  note?: string,
): Promise<ApiResult<{ roleRequestId: string; userRoles: string[]; message: string }>> {
  return apiFetch(`/role-requests/${id}/approve`, {
    method: 'POST',
    body:   note ? { note } : undefined,
    tag:    'roleRequests.approve',
  });
}

// §5.6 — Admin: reject a role request
export function rejectRoleRequest(
  id:     string,
  note?:  string,
): Promise<ApiResult<ApiRoleRequest>> {
  return apiFetch<ApiRoleRequest>(`/role-requests/${id}/reject`, {
    method: 'POST',
    body:   note ? { note } : undefined,
    tag:    'roleRequests.reject',
  });
}
