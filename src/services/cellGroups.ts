import { apiFetch, ApiResult } from './api';

// ─── Types ───────────────────────────────────────────────────────────────────

export type CellType = 'g12' | 'care' | 'children' | 'outreach';

// Spec §20 CellGroup — field names match the API response exactly
export interface ApiCellGroup {
  id:             string;
  name:           string;
  type:           CellType;
  area:           string;
  leaderUid:      string;
  leaderName?:    string;
  g12LeaderUid:   string;
  g12LeaderName?: string;
  // Members embedded in GET /cells/:id (§13.4); absent from list responses
  members?:       { uid: string; displayName: string }[];
  memberCount:    number;
  reportCount:    number;
  state:          'active' | 'archived';
  createdAt:      string;
  updatedAt:      string;
}

// ApiCellMember is a convenience shape derived from the embedded members array.
// The API does not have a separate /members endpoint — members come from GET /cells/:id.
export interface ApiCellMember {
  uid:         string;
  displayName: string;
}

export interface CreateCellPayload {
  name:          string;
  type:          CellType;
  area:          string;
  g12LeaderUid?: string;
  meetingDate?:  string; // ISO date string
}

export type UpdateCellPayload = Partial<CreateCellPayload>;

interface PaginatedCells {
  items:      ApiCellGroup[];
  nextCursor: string | null;
  total:      number;
}

// Shim: members come from GET /cells/:id, not a separate endpoint.
// Using same paginated wrapper so callers don't need to change.
interface CellMembersResult {
  items:      ApiCellMember[];
  nextCursor: null;
  total:      number;
}

// ─── Cell endpoints ───────────────────────────────────────────────────────────

// §13.2 — Cells the signed-in user belongs to (role-scoped)
export function listMyCells(): Promise<ApiResult<PaginatedCells>> {
  return apiFetch<PaginatedCells>('/cells/mine', {
    method: 'GET',
    tag:    'cells.listMine',
  });
}

// §13.1 — All cells visible to the caller (G12: full network; Leader: own cells)
export function listAllCells(): Promise<ApiResult<PaginatedCells>> {
  return apiFetch<PaginatedCells>('/cells', {
    method: 'GET',
    tag:    'cells.listAll',
  });
}

// §13.4 — Full cell with embedded members[]
export function getCellById(cellId: string): Promise<ApiResult<ApiCellGroup>> {
  return apiFetch<ApiCellGroup>(`/cells/${cellId}`, {
    method: 'GET',
    tag:    'cells.getById',
  });
}

// Members are embedded in GET /cells/:id — no separate /members endpoint.
// This wrapper fetches the cell and returns the members array so callers
// don't need to be rewritten.
export async function getCellMembers(
  cellId: string,
): Promise<ApiResult<CellMembersResult>> {
  const result = await getCellById(cellId);
  const raw: any[] = (result.data.members as any) ?? [];
  // Backend returns plain UID strings instead of { uid, displayName } objects
  const members: ApiCellMember[] = raw.map((m) =>
    typeof m === 'string' ? { uid: m, displayName: '' } : m
  );
  return {
    ...result,
    data: { items: members, nextCursor: null, total: members.length },
  };
}

// §13.3
export function createCell(
  payload: CreateCellPayload,
): Promise<ApiResult<ApiCellGroup>> {
  return apiFetch<ApiCellGroup>('/cells', {
    method: 'POST',
    body:   payload,
    tag:    'cells.create',
  });
}

// §13.5
export function updateCell(
  cellId:  string,
  payload: UpdateCellPayload,
): Promise<ApiResult<ApiCellGroup>> {
  return apiFetch<ApiCellGroup>(`/cells/${cellId}`, {
    method: 'PATCH',
    body:   payload,
    tag:    'cells.update',
  });
}

// §13.6
export function archiveCell(cellId: string): Promise<ApiResult<ApiCellGroup>> {
  return apiFetch<ApiCellGroup>(`/cells/${cellId}/archive`, {
    method: 'POST',
    tag:    'cells.archive',
  });
}

// §13.7 — Body takes an array of UIDs
export function addCellMembers(
  cellId:   string,
  userUids: string[],
): Promise<ApiResult<{ added: string[]; memberCount: number }>> {
  return apiFetch(`/cells/${cellId}/members`, {
    method: 'POST',
    body:   { userUids },
    tag:    'cells.addMembers',
  });
}

// §13.8
export function removeCellMember(
  cellId: string,
  uid:    string,
): Promise<ApiResult<{ removed: string; memberCount: number }>> {
  return apiFetch(`/cells/${cellId}/members/${uid}`, {
    method: 'DELETE',
    tag:    'cells.removeMember',
  });
}
