import { apiFetch, ApiResult } from './api';

// ── V2 Batch (intake cohort) ──────────────────────────────────────────────────
export type BatchState = 'draft' | 'open' | 'closed';

export interface ApiCourseBatch {
  id:          string;
  courseId:    string;
  name:        string;
  intakeStart: string;   // ISO date — enrollment window opens
  intakeEnd:   string;   // ISO date — enrollment window closes
  startDate?:  string;   // ISO date — course begins for this cohort
  endDate?:    string;   // ISO date — course ends for this cohort
  capacity?:   number | null;
  enrolled?:   number;   // approved enrolments so far
  state:       BatchState;
  createdAt:   string;
  updatedAt:   string;
}

export function listCourseBatches(courseId: string): Promise<ApiResult<ApiCourseBatch[]>> {
  return apiFetch<ApiCourseBatch[]>(`/courses/${courseId}/batches`, {
    method: 'GET',
    tag:    'enrollment.listBatches',
  });
}

// The GET /me/enrollments response (§8.2) returns IDs and timestamps only.
// courseTitle is not in the spec — kept optional in case the backend adds it.
export interface ApiEnrollment {
  id:           string;
  courseId:     string;
  studentUid:   string;
  state:        'pending' | 'approved' | 'rejected' | 'withdrawn';
  reason?:      string | null;
  approvedAt?:  string | null;
  rejectedAt?:  string | null;
  withdrawnAt?: string | null;
  createdAt:    string;
  updatedAt:    string;
  courseTitle?: string;   // optional — backend may include this
}

interface PaginatedEnrollments {
  items:      ApiEnrollment[];
  nextCursor: string | null;
  total:      number;
}

export function enrollInCourse(courseId: string, batchId?: string): Promise<ApiResult<ApiEnrollment>> {
  return apiFetch<ApiEnrollment>('/enrollments', {
    method: 'POST',
    tag:    'enrollment.enroll',
    body:   { courseId, ...(batchId ? { batchId } : {}) },
  });
}

export function listMyEnrollments(cursor?: string): Promise<ApiResult<PaginatedEnrollments>> {
  const qs = cursor ? `?limit=50&cursor=${cursor}` : '?limit=50';
  return apiFetch<PaginatedEnrollments>(`/me/enrollments${qs}`, {
    method: 'GET',
    tag:    'enrollment.list',
  });
}

export function withdrawEnrollment(enrollmentId: string): Promise<ApiResult<ApiEnrollment>> {
  return apiFetch<ApiEnrollment>(`/enrollments/${enrollmentId}/withdraw`, {
    method: 'POST',
    tag:    'enrollment.withdraw',
    // No body
  });
}
