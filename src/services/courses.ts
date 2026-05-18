import { apiFetch, ApiResult } from './api';

// ─── Types (API v1.2.0) ──────────────────────────────────────────────────────

export type CourseState = 'draft' | 'published' | 'archived';

// The v1.2.0 spec doc only lists `title`, but the deployed backend also requires
// `description` on create and returns it on read. `coverImageUrl` and
// `createdByName` are tolerated but optional — backend may omit them.
export interface ApiCourse {
  id:             string;
  title:          string;
  description:    string;
  state:          CourseState;
  semesterCount:  number;
  createdBy:      string;
  publishedAt:    string | null;
  deletedAt:      string | null;
  createdAt:      string;
  updatedAt:      string;
  // Optional extras that the backend may or may not return:
  coverImageUrl?: string | null;
  createdByName?: string;
}

// v1.1 backend embeds attachments on subjects in the course detail tree.
export interface ApiAttachmentInTree {
  id:          string;
  fileName?:   string;   // v1.1 field name
  filename?:   string;   // v1.2 field name
  mimeType:    string;
  sizeBytes:   number;
  uploadedAt?: string;   // v1.1
  createdAt?:  string;   // v1.2
}

// Embedded subject inside GET /courses/:id.
// The v1.1 backend returns richer fields beyond the minimal v1.2 spec shape.
export interface ApiSubjectInTree {
  id:              string;
  title:           string;
  order:           number;
  createdAt:       string;
  updatedAt:       string;
  // v1.1 extra fields:
  description?:    string;
  youtubeVideoId?: string | null;
  sortOrder?:      number;
  attachments?:    ApiAttachmentInTree[];
}

// Embedded semester inside GET /courses/:id: id/title/subjectCount/order/+timestamps,
// plus the nested subjects array.
export interface ApiSemesterInTree {
  id:           string;
  title:        string;
  subjectCount: number;
  order:        number;
  subjects:     ApiSubjectInTree[];
  openDate?:    string | null;   // V2 — ISO date when semester becomes accessible
  endDate?:     string | null;   // V2 — ISO date after which semester is disabled
  createdAt:    string;
  updatedAt:    string;
}

export interface ApiCourseDetail extends ApiCourse {
  semesters: ApiSemesterInTree[];
}

interface PaginatedCourses {
  items:      ApiCourse[];
  nextCursor: string | null;
  total:      number;
}

// ─── Course CRUD + lifecycle ──────────────────────────────────────────────────

export function listCourses(params: {
  state?:  string;
  q?:      string;
  cursor?: string;
  limit?:  number;
} = {}): Promise<ApiResult<PaginatedCourses>> {
  const query = new URLSearchParams();
  if (params.state)  query.set('state',  params.state);
  if (params.q)      query.set('q',      params.q);
  if (params.cursor) query.set('cursor', params.cursor);
  if (params.limit)  query.set('limit',  String(params.limit));
  const qs = query.toString();
  return apiFetch<PaginatedCourses>(`/courses${qs ? `?${qs}` : ''}`, {
    method: 'GET',
    tag:    'courses.list',
  });
}

export function getCourseById(id: string): Promise<ApiResult<ApiCourseDetail>> {
  return apiFetch<ApiCourseDetail>(`/courses/${id}`, {
    method: 'GET',
    tag:    'courses.getById',
  });
}

// v1.2.0 spec lists only `title`, but the deployed backend requires `description`
// too (the spec is out of date). `coverImageUrl` is optional.
export function createCourse(payload: {
  title:         string;
  description:   string;
  coverImageUrl?: string;
}): Promise<ApiResult<ApiCourseDetail>> {
  return apiFetch<ApiCourseDetail>('/courses', {
    method: 'POST',
    body:   payload,
    tag:    'courses.create',
  });
}

export function updateCourse(
  id: string,
  patch: { title?: string; description?: string; coverImageUrl?: string },
): Promise<ApiResult<ApiCourse>> {
  return apiFetch<ApiCourse>(`/courses/${id}`, {
    method: 'PATCH',
    body:   patch,
    tag:    'courses.update',
  });
}

export function publishCourse(id: string): Promise<ApiResult<ApiCourse>> {
  return apiFetch<ApiCourse>(`/courses/${id}/publish`, {
    method: 'POST',
    tag:    'courses.publish',
  });
}

export function unpublishCourse(id: string): Promise<ApiResult<ApiCourse>> {
  return apiFetch<ApiCourse>(`/courses/${id}/unpublish`, {
    method: 'POST',
    tag:    'courses.unpublish',
  });
}

export function archiveCourse(id: string): Promise<ApiResult<ApiCourse>> {
  return apiFetch<ApiCourse>(`/courses/${id}/archive`, {
    method: 'POST',
    tag:    'courses.archive',
  });
}

export function deleteCourse(id: string): Promise<ApiResult<undefined>> {
  return apiFetch<undefined>(`/courses/${id}`, {
    method: 'DELETE',
    tag:    'courses.delete',
  });
}

// ─── V2 Batch (intake cohort) — admin CRUD ────────────────────────────────────

export type AdminBatchState = 'draft' | 'open' | 'closed';

export interface ApiAdminBatch {
  id:          string;
  courseId:    string;
  name:        string;
  intakeStart: string;          // ISO date — enrollment window opens
  intakeEnd:   string;          // ISO date — enrollment window closes
  startDate?:  string | null;   // ISO date — course begins for this cohort
  endDate?:    string | null;   // ISO date — course ends for this cohort
  state:       AdminBatchState;
  createdAt:   string;
  updatedAt:   string;
}

export interface BatchPayload {
  name:        string;
  intakeStart: string;
  intakeEnd:   string;
  startDate?:  string | null;
  endDate?:    string | null;
  state?:      AdminBatchState;
}

export function listAdminBatches(courseId: string): Promise<ApiResult<ApiAdminBatch[]>> {
  return apiFetch<ApiAdminBatch[]>(`/courses/${courseId}/batches`, {
    method: 'GET',
    tag:    'batches.list',
  });
}

export function createAdminBatch(
  courseId: string,
  payload: BatchPayload,
): Promise<ApiResult<ApiAdminBatch>> {
  return apiFetch<ApiAdminBatch>(`/courses/${courseId}/batches`, {
    method: 'POST',
    body:   payload,
    tag:    'batches.create',
  });
}

export function updateAdminBatch(
  courseId: string,
  batchId:  string,
  patch:    Partial<BatchPayload>,
): Promise<ApiResult<ApiAdminBatch>> {
  return apiFetch<ApiAdminBatch>(`/courses/${courseId}/batches/${batchId}`, {
    method: 'PATCH',
    body:   patch,
    tag:    'batches.update',
  });
}

export function deleteAdminBatch(
  courseId: string,
  batchId:  string,
): Promise<ApiResult<undefined>> {
  return apiFetch<undefined>(`/courses/${courseId}/batches/${batchId}`, {
    method: 'DELETE',
    tag:    'batches.delete',
  });
}
