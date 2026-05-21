import { apiFetch, ApiResult } from './api';

// ─── v1.2.0 §17 Subject + Lesson data models ─────────────────────────────────

// The deployed backend's Subject shape actually mirrors a Lesson: it owns its
// own description, YouTube video, and attachment list (the v1.2.0 doc is out
// of date on this).
export interface ApiSubject {
  id:             string;
  semesterId:     string;
  courseId:       string;
  title:          string;
  description:    string;
  youtubeVideoId: string | null;
  attachmentIds:  string[];
  order:          number;
  deletedAt:      string | null;
  createdAt:      string;
  updatedAt:      string;
}

// API Reference v2.3.0 §9.5: lessons store the raw 11-char YouTube video ID
// in the `youtubeVideoId` field. Earlier prototypes of the deployed backend
// returned a full `url` field — kept as an optional fallback so any legacy
// data still renders during the transition.
export interface ApiLesson {
  id:              string;
  subjectId:       string;
  courseId:        string;
  semesterId:      string;
  title:           string;
  description:     string;
  youtubeVideoId:  string | null;   // v2.3 canonical field
  url?:            string;          // v1 compat — full YouTube URL
  attachmentIds?:  string[];
  order:           number;
  deletedAt:       string | null;
  createdAt:       string;
  updatedAt:       string;
}

// ─── Subject CRUD ────────────────────────────────────────────────────────────
// Backend accepts title (required) plus the same optional content fields as
// lessons: description, raw youtubeVideoId, attachmentIds.

// Fallback list endpoint — used only when the course-detail embedded tree
// doesn't include subjects.
export function listSubjects(semesterId: string): Promise<ApiResult<ApiSubject[]>> {
  return apiFetch<ApiSubject[]>(`/semesters/${semesterId}/subjects`, {
    method: 'GET',
    tag:    'subjects.list',
  });
}

export function createSubject(
  semesterId: string,
  payload: {
    title:           string;
    description?:    string;
    youtubeVideoId?: string | null;
    attachmentIds?:  string[];
  },
): Promise<ApiResult<ApiSubject>> {
  return apiFetch<ApiSubject>(`/semesters/${semesterId}/subjects`, {
    method: 'POST',
    body:   payload,
    tag:    'subjects.create',
  });
}

export function updateSubject(
  id: string,
  patch: {
    title?:          string;
    description?:    string;
    youtubeVideoId?: string | null;
    attachmentIds?:  string[];
  },
): Promise<ApiResult<ApiSubject>> {
  return apiFetch<ApiSubject>(`/subjects/${id}`, {
    method: 'PATCH',
    body:   patch,
    tag:    'subjects.update',
  });
}

export function deleteSubject(id: string): Promise<ApiResult<undefined>> {
  return apiFetch<undefined>(`/subjects/${id}`, {
    method: 'DELETE',
    tag:    'subjects.delete',
  });
}

// ─── Lesson CRUD (v1.2.0 §6.4–6.7) ────────────────────────────────────────────
// Lessons hold the actual learning content: description, raw youtubeVideoId,
// and an attachmentIds array that references Attachment documents owned by the
// parent Subject. `order` is server-assigned.

export function listLessons(subjectId: string): Promise<ApiResult<ApiLesson[]>> {
  return apiFetch<ApiLesson[]>(`/subjects/${subjectId}/lessons`, {
    method: 'GET',
    tag:    'lessons.list',
  });
}

// API Reference v2.3.0 §9.6 — body uses `youtubeVideoId` (accepts either a
// bare 11-char ID or a full URL; the backend normalises to the ID).
//
// IMPORTANT: the deployed backend uses STRICT schema validation. Any extra
// field (e.g. the pre-v2.3.0 `url` field) causes 400 VALIDATION_ERROR. The
// allowed keys here are exactly the four shown in §9.6:
//   title, description, youtubeVideoId, attachmentIds.
// `attachmentIds: []` is sent unconditionally because the spec example includes
// it and an unconditional empty array sidesteps any "field required" validators.
export function createLesson(
  subjectId: string,
  payload: {
    title:           string;
    youtubeVideoId:  string;
    description?:    string;
    attachmentIds?:  string[];
  },
): Promise<ApiResult<ApiLesson>> {
  return apiFetch<ApiLesson>(`/subjects/${subjectId}/lessons`, {
    method: 'POST',
    body: {
      title:          payload.title,
      youtubeVideoId: payload.youtubeVideoId,
      description:    payload.description ?? '',
      attachmentIds:  payload.attachmentIds ?? [],
    },
    tag: 'lessons.create',
  });
}

export function updateLesson(
  id: string,
  patch: {
    title?:           string;
    youtubeVideoId?:  string;
    description?:     string;
    attachmentIds?:   string[];
  },
): Promise<ApiResult<ApiLesson>> {
  // PATCH semantics — only include keys the caller actually supplied. NO extra
  // keys (the backend's strict validator rejects unknown fields with 400
  // VALIDATION_ERROR — see the comment on createLesson above).
  const body: Record<string, unknown> = {};
  if (patch.title         !== undefined) body.title          = patch.title;
  if (patch.youtubeVideoId !== undefined) body.youtubeVideoId = patch.youtubeVideoId;
  if (patch.description   !== undefined) body.description    = patch.description;
  if (patch.attachmentIds !== undefined) body.attachmentIds  = patch.attachmentIds;
  return apiFetch<ApiLesson>(`/lessons/${id}`, {
    method: 'PATCH',
    body,
    tag:    'lessons.update',
  });
}

export function deleteLesson(id: string): Promise<ApiResult<undefined>> {
  return apiFetch<undefined>(`/lessons/${id}`, {
    method: 'DELETE',
    tag:    'lessons.delete',
  });
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

// Extract the 11-char YouTube video ID from any URL format or a bare ID.
export function youtubeIdFromInput(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const patterns = [
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/watch\?(?:.*&)?v=([A-Za-z0-9_-]{11})/,
    /youtube\.com\/embed\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/shorts\/([A-Za-z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = trimmed.match(p);
    if (m) return m[1];
  }
  return null;
}

// Build the canonical full URL the backend requires for the youtubeVideoId field.
// The deployed backend validates that youtubeVideoId is a valid YouTube URL —
// it rejects bare 11-char IDs with VALIDATION_ERROR.
export function youtubeUrlFromId(id: string): string {
  return `https://www.youtube.com/watch?v=${id}`;
}
