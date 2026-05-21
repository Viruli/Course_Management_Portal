import { apiFetch, ApiResult } from './api';

// The API (§10.1) returns only core IDs and timestamps.
// studentName / studentEmail / courseTitle are NOT in the spec response;
// they are kept as optional in case a future backend version adds them.
export interface ApiAdminEnrollment {
  id:           string;
  studentUid:   string;
  userUid?:     string;   // v2.3 field name alias
  courseId:     string;
  courseName?:  string;
  // V1 uses 'state', V2 uses 'status' — both kept for compat
  state:        'pending' | 'approved' | 'rejected' | 'withdrawn';
  status?:      'pending' | 'approved' | 'rejected' | 'withdrawn';
  reason?:      string | null;
  approvedAt?:  string | null;
  rejectedAt?:  string | null;
  withdrawnAt?: string | null;
  enrolledAt?:  string | null;
  createdAt:    string;
  updatedAt:    string;
  // Embedded display fields (may or may not be returned by backend)
  studentName?:  string;
  studentEmail?: string;
  courseTitle?:  string;
  batchId?:      string;
  batchName?:    string;
  submittedAt?:  string;
}

interface PaginatedEnrollments {
  items:      ApiAdminEnrollment[];
  nextCursor: string | null;
  total:      number;
}

// §11.4 — Admin: list all enrollments (V2 endpoint is /enrollments, not /admin/enrollments)
export function listAdminEnrollments(params: {
  status?:   string;
  courseId?: string;
  batchId?:  string;
  search?:   string;
  cursor?:   string;
  limit?:    number;
} = {}): Promise<ApiResult<PaginatedEnrollments>> {
  const query = new URLSearchParams({ limit: String(params.limit ?? 50) });
  if (params.status)   query.set('status',   params.status);
  if (params.courseId) query.set('courseId', params.courseId);
  if (params.batchId)  query.set('batchId',  params.batchId);
  if (params.search)   query.set('search',   params.search);
  if (params.cursor)   query.set('cursor',   params.cursor);
  return apiFetch<PaginatedEnrollments>(`/enrollments?${query.toString()}`, {
    method: 'GET',
    tag:    'enrollments.list',
  });
}

// §11.5 — Admin: approve an enrollment
export function approveEnrollment(
  id:    string,
  note?: string,
): Promise<ApiResult<{ id: string; courseId: string; status: string; approvedAt: string }>> {
  return apiFetch(`/enrollments/${id}/approve`, {
    method: 'POST',
    body:   note ? { note } : undefined,
    tag:    'enrollments.approve',
  });
}

// §11.6 — Admin: reject an enrollment
export function rejectEnrollment(
  id:     string,
  reason?: string,
): Promise<ApiResult<{ id: string; courseId: string; status: string; rejectedAt: string }>> {
  const trimmed = reason?.trim();
  return apiFetch(`/enrollments/${id}/reject`, {
    method: 'POST',
    body:   trimmed ? { reason: trimmed } : undefined,
    tag:    'enrollments.reject',
  });
}
