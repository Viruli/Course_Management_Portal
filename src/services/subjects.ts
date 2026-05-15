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

// v1.2.0 §6.4 — Lesson stores a raw 11-char YouTube video ID.
// `url` is a legacy v1.1.0 field (full URL); kept for backward-compat because
// the deployed backend may still return it. Always prefer `youtubeVideoId`.
// `attachmentIds` references Attachment documents uploaded to the parent Subject.
export interface ApiLesson {
  id:             string;
  subjectId:      string;
  courseId:       string;
  semesterId:     string;
  title:          string;
  description:    string;
  youtubeVideoId: string | null;
  url?:           string;          // legacy field — full YouTube URL or bare ID
  attachmentIds:  string[];
  order:          number;
  deletedAt:      string | null;
  createdAt:      string;
  updatedAt:      string;
}

// Returns the canonical bare YouTube video ID regardless of whether the backend
// stored a full URL (deployed contract) or a bare ID (spec contract).
// Always call this for display — never use youtubeVideoId directly.
export function lessonVideoId(lesson: Pick<ApiLesson, 'youtubeVideoId' | 'url'>): string | null {
  const raw = lesson.youtubeVideoId || lesson.url || '';
  return raw ? (youtubeIdFromInput(raw) ?? null) : null;
}

// Builds the full YouTube URL to send to the API.
// The deployed backend validates youtubeVideoId as a URL, not a bare ID.
export function toYoutubeApiUrl(input: string): string | null {
  const id = youtubeIdFromInput(input.trim());
  if (!id) return null;
  // If the user already typed a full URL, preserve it; otherwise construct one.
  const t = input.trim();
  return t.startsWith('http') ? t : `https://youtu.be/${id}`;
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

export function createLesson(
  subjectId: string,
  payload: {
    title:            string;
    description?:     string;
    youtubeVideoId?:  string | null;
    url?:             string;         // also send full URL for backward-compat backends
    attachmentIds?:   string[];
  },
): Promise<ApiResult<ApiLesson>> {
  return apiFetch<ApiLesson>(`/subjects/${subjectId}/lessons`, {
    method: 'POST',
    body:   payload,
    tag:    'lessons.create',
  });
}

export function updateLesson(
  id: string,
  patch: {
    title?:           string;
    description?:     string;
    youtubeVideoId?:  string | null;
    url?:             string;         // also send full URL for backward-compat backends
    attachmentIds?:   string[];
  },
): Promise<ApiResult<ApiLesson>> {
  return apiFetch<ApiLesson>(`/lessons/${id}`, {
    method: 'PATCH',
    body:   patch,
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

// v1.2.0 stores the raw 11-char YouTube video ID. Accept either a pasted URL or
// a bare ID and return the canonical ID (or null if neither).
export function youtubeIdFromInput(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  // Bare 11-char ID
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const patterns = [
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})/,
    /youtube\.com\/embed\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/shorts\/([A-Za-z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = trimmed.match(p);
    if (m) return m[1];
  }
  return null;
}
