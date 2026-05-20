import { apiFetch, ApiResult } from './api';

// ── V2 Batch (intake cohort) ──────────────────────────────────────────────────
export type BatchState = 'draft' | 'open' | 'closed';

export interface ApiCourseBatch {
  id:           string;
  courseId:     string;
  name:         string;
  intakeStart:  string;          // ISO date — enrolment window opens
  intakeEnd:    string;          // ISO date — enrolment window closes
  capacity?:    number | null;   // v2.3 — optional max student cap
  startDate?:   string;          // v1 compat — course start date
  endDate?:     string;          // v1 compat — course end date
  state:        BatchState;
  createdAt:    string;
  updatedAt:    string;
}

// Student-facing batch list — open batches only
export function listOpenBatches(courseId: string): Promise<ApiResult<ApiCourseBatch[]>> {
  return apiFetch<ApiCourseBatch[]>(`/courses/${courseId}/batches?state=open`, {
    method: 'GET',
    tag:    'batches.list',
  });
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
  courseName?:  string | null;   // v2.3 — backend may embed
  courseTitle?: string | null;   // v1 compat alias
  batchId?:     string | null;   // v2.3 — required for progress calls
  batchName?:   string | null;   // v2.3 — display label
  userUid?:     string;          // v2.3 field name (was studentUid)
  studentUid?:  string;          // v1 compat
  // v2.3 uses 'status'; v1 used 'state' — handle both
  status?:      'pending' | 'approved' | 'rejected' | 'withdrawn';
  state?:       'pending' | 'approved' | 'rejected' | 'withdrawn';
  enrolledAt?:  string | null;
  createdAt:    string;
  updatedAt:    string;
}

/** Normalise v1 `state` → v2.3 `status` so callers only check one field */
export function enrollmentStatus(e: ApiEnrollment): 'pending' | 'approved' | 'rejected' | 'withdrawn' {
  return e.status ?? e.state ?? 'pending';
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
  // v2.3 uses /enrollments/mine (v1 alias /me/enrollments still works)
  return apiFetch<PaginatedEnrollments>(`/enrollments/mine${qs}`, {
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
