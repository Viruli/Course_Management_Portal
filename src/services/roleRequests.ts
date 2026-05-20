import { apiFetch, ApiResult } from './api';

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

interface PaginatedRoleRequests {
  items:      ApiRoleRequest[];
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

// §5.2 — List own role requests with status and decision details
export function getMyRoleRequests(): Promise<ApiResult<PaginatedRoleRequests>> {
  return apiFetch<PaginatedRoleRequests>('/role-requests/mine', {
    method: 'GET',
    tag:    'roleRequests.mine',
  });
}
