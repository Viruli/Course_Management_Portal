import { apiFetch, ApiResult, ApiError } from './api';
import { getAuthToken } from './getAuthToken';

const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;

// ─── Response types ───────────────────────────────────────────────────────────

// §20 CellReport — list item (summary in cell detail reports tab)
export interface ApiCellReport {
  id:           string;
  cellId:       string;
  filledByUid:  string;
  clientReqId:  string;
  date:         string;   // ISO date "YYYY-MM-DD"
  didMeet:      boolean;
  voided:       boolean;
  // Optional summary fields (present on list responses)
  attendanceCount?: number;
  absentCount?:     number;
  satisfactionRate?: number | null;  // 1–5
  subjectDiscussed?: string | null;
  createdAt:    string;
}

// §20 AttendanceEntry
export interface ApiAttendanceEntry {
  userUid?: string;
  name:     string;
  status:   'present' | 'absent';
  isNew:    boolean;   // true = walk-in / new visitor
}

// §20 CellReport — full detail (report view screen)
export interface ApiCellReportDetail extends ApiCellReport {
  noMeetReason?:          string | null;
  leaderPresent:          boolean;
  conductedByIfAbsent?:   string | null;
  location?:              string | null;
  timeStarted?:           string | null;   // ISO datetime with timezone
  timeEnded?:             string | null;
  language?:              string | null;   // "si" | "ta" | "en"
  otherSubjectReason?:    string | null;
  cellType?:              string | null;
  g12LeaderUid?:          string | null;
  immediateG12LeaderText?: string | null;
  attendance:             ApiAttendanceEntry[];
  contactedAbsentees?:    'yes' | 'no' | 'future';
  absenteeNotes?:         string | null;
  additionalVisitors:     number;
  childrenCount:          number;
  additionalInfo?:        string | null;
  photoUrls?:             string[];
}

// ─── Submit payload ───────────────────────────────────────────────────────────
// Field names match the API spec §14.2 data JSON exactly.
// UI form state must be mapped to these names before calling submitCellReport.
export interface SubmitReportPayload {
  date:                   string;    // "YYYY-MM-DD"
  didMeet:                boolean;
  noMeetReason?:          string;
  leaderPresent?:         boolean;   // required when didMeet=true
  conductedByIfAbsent?:   string;    // required when leaderPresent=false
  location?:              string;
  timeStarted?:           string;    // ISO datetime with timezone "2026-05-15T18:00:00+05:30"
  timeEnded?:             string;
  language?:              string;    // "si" | "ta" | "en"
  subjectDiscussed?:      string;    // "sunday_sermon" | "other"
  otherSubjectReason?:    string;
  cellType?:              string;
  g12LeaderUid?:          string;
  immediateG12LeaderText?: string;
  attendance?:            { userUid?: string; name?: string; status: 'present' | 'absent'; isNew: boolean }[];
  contactedAbsentees?:    'yes' | 'no' | 'future';
  absenteeNotes?:         string;
  additionalVisitors?:    number;
  childrenCount?:         number;
  satisfactionRate?:      number;    // 1–5 (spec §20 says 1–5; field table says 1–6 — use 1–5)
  additionalInfo?:        string;
}

interface PaginatedReports {
  items:      ApiCellReport[];
  nextCursor: string | null;
  total:      number;
}

// ─── Endpoints ────────────────────────────────────────────────────────────────

// §14.1
export function listCellReports(
  cellId: string,
): Promise<ApiResult<PaginatedReports>> {
  return apiFetch<PaginatedReports>(`/cells/${cellId}/reports`, {
    method: 'GET',
    tag:    'cellReports.list',
  });
}

// §14.3
export function getCellReport(
  cellId:   string,
  reportId: string,
): Promise<ApiResult<ApiCellReportDetail>> {
  return apiFetch<ApiCellReportDetail>(
    `/cells/${cellId}/reports/${reportId}`,
    { method: 'GET', tag: 'cellReports.get' },
  );
}

// §14.2 — multipart/form-data; requires X-Idempotency-Key header.
// Pass idempotencyKey from the caller. For a duplicate-override re-submit,
// pass a new key so the server treats it as a distinct request.
export async function submitCellReport(
  cellId:          string,
  payload:         SubmitReportPayload,
  idempotencyKey?: string,
): Promise<ApiResult<ApiCellReport>> {
  if (!BASE_URL) throw new Error('API base URL not configured.');

  const token = await getAuthToken();
  const key   = idempotencyKey ?? `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const url   = `${BASE_URL}/cells/${cellId}/reports`;

  const form = new FormData();
  form.append('data', JSON.stringify(payload));
  // photos field omitted — photo upload (§14.0) is out of scope for this sprint

  const startedAt = Date.now();
  let response: Response;
  try {
    response = await fetch(url, {
      method:  'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        'X-Idempotency-Key': key,
      },
      body: form,
    });
  } catch (err) {
    const aborted = (err as Error).name === 'AbortError';
    throw new ApiError(
      aborted
        ? 'The request timed out. Check your connection and try again.'
        : "Couldn't reach the server. Check your connection and try again.",
      { code: aborted ? 'TIMEOUT' : 'NETWORK_ERROR', status: 0 },
    );
  }

  const text = await response.text();
  const data = text ? (() => { try { return JSON.parse(text); } catch { return null; } })() : null;

  if (!response.ok) {
    throw new ApiError(data?.error?.message ?? `Submit failed (${response.status}).`, {
      code:      data?.error?.code ?? 'UNKNOWN_ERROR',
      status:    response.status,
      details:   data?.error?.details,
      requestId: data?.requestId,
    });
  }

  return {
    data:       data as ApiCellReport,
    status:     response.status,
    requestId:  response.headers.get('x-request-id') ?? undefined,
    url,
    durationMs: Date.now() - startedAt,
  };
}

// §14.4
export function voidCellReport(
  cellId:   string,
  reportId: string,
  reason?:  string,
): Promise<ApiResult<ApiCellReport>> {
  return apiFetch<ApiCellReport>(`/cells/${cellId}/reports/${reportId}/void`, {
    method: 'POST',
    body:   reason ? { reason } : undefined,
    tag:    'cellReports.void',
  });
}
