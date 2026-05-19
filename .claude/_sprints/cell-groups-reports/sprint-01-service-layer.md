# Sprint 1: Service Layer

**Plan:** [`.claude/_plan/2026-05-19-cell-groups-reports.md`](../../_plan/2026-05-19-cell-groups-reports.md)
**Spec:** [`.claude/_specs/008-cell-groups-reports.md`](../../_specs/008-cell-groups-reports.md)
**Branch:** `feat/cell-groups-reports`
**Status:** 🟢 Complete
**Estimated:** 4 hours · **Actual:** 0.5 h
**Started:** 2026-05-19T06:26:21Z · **Completed:** 2026-05-19T06:30:00Z

---

## 🎯 Sprint Goal
Create the two new service files (`cellGroups.ts`, `cellReports.ts`) with all typed interfaces and `apiFetch` calls — no UI touched yet.

---

## 📋 Tasks

### `src/services/cellGroups.ts` (new)
- [x] Define `ApiCellGroup` interface: `id`, `name`, `kind` ('G12'|'Care'|'Children'|'Outreach'), `leaderId`, `g12LeaderId?`, `memberCount`, `lastReportDate?`, `meetingDay?`, `meetingTime?`, `location?` _(2026-05-19)_
- [x] Define `ApiCellMember` interface: `uid`, `firstName`, `lastName`, `role` ('leader'|'member'), `isNew?` _(2026-05-19)_
- [x] Define `CreateCellPayload` and `UpdateCellPayload` types _(2026-05-19)_
- [x] `listMyCells()` → `GET /cell-groups?leaderId=me` _(2026-05-19)_
- [x] `listOversightCells()` → `GET /cell-groups?g12LeaderId=me` _(2026-05-19)_
- [x] `getCellById(cellId)` → `GET /cell-groups/{cellId}` _(2026-05-19)_
- [x] `createCell(payload)` → `POST /cell-groups` _(2026-05-19)_
- [x] `updateCell(cellId, payload)` → `PATCH /cell-groups/{cellId}` (PUT not in apiFetch allowed methods; used PATCH) _(2026-05-19)_
- [x] `getCellMembers(cellId)` → `GET /cell-groups/{cellId}/members` _(2026-05-19)_
- [x] `addCellMember(cellId, uid)` → `POST /cell-groups/{cellId}/members` _(2026-05-19)_
- [x] `removeCellMember(cellId, uid)` → `DELETE /cell-groups/{cellId}/members/{uid}` _(2026-05-19)_

### `src/services/cellReports.ts` (new)
- [x] Define `ApiCellReport` (list item): `id`, `cellId`, `date`, `didMeet`, `attendanceCount`, `absentCount`, `satisfaction`, `subject?`, `submittedAt`, `submittedByUid` _(2026-05-19)_
- [x] Define `ApiCellReportDetail` (full view): all fields from the 8-section form _(2026-05-19)_
- [x] Define `SubmitReportPayload` mapping UI field names → API field names (absorb any mismatch here) _(2026-05-19)_
- [x] `listCellReports(cellId)` → `GET /cell-groups/{cellId}/reports` _(2026-05-19)_
- [x] `getCellReport(cellId, reportId)` → `GET /cell-groups/{cellId}/reports/{reportId}` _(2026-05-19)_
- [x] `submitCellReport(cellId, payload, force?)` → `POST /cell-groups/{cellId}/reports` (include optional `force: true` for duplicate override) _(2026-05-19)_
- [x] `voidCellReport(cellId, reportId)` → `POST /cell-groups/{cellId}/reports/{reportId}/void` _(2026-05-19)_

---

## 📁 Files to Touch

**New:**
- `src/services/cellGroups.ts`
- `src/services/cellReports.ts`

**Modified:** none

**Deleted:** none

---

## 🔗 Dependencies
- **Requires:** none (pure service layer, backend not needed to compile)
- **Blocks:** Sprint 2, Sprint 3, Sprint 4
- **External:** Backend confirmation of endpoint shapes (work proceeds with assumed shapes; mapping layer absorbs divergences)

---

## ✅ Acceptance Criteria
- [ ] All tasks above checked off
- [ ] `npx tsc --noEmit` passes — all types resolve with no `any` leakage into screen code
- [ ] No new `console.error` introduced
- [ ] Every function uses `apiFetch` with a `tag:` string for DebugPanel visibility
- [ ] `SubmitReportPayload` comments document each field mapping (UI name → API name) so future maintainers can update without touching screen code

---

## 🧪 Verification

```bash
npx tsc --noEmit
```

Manual smoke test (requires backend running):
- [ ] Import `listMyCells` in a screen temporarily, call it, confirm the DebugPanel shows the `cells.listMine` tag and returns data or a typed `ApiError`
- [ ] Confirm `listOversightCells` returns `[]` when signed in as a plain Leader (not G12)

---

## 📝 Notes
- Keep all `apiFetch` calls consistent with the pattern in `src/services/enrollments.ts` (pagination shape, error normalisation).
- `submitCellReport` must accept an optional `force?: boolean` param for the duplicate-report confirmation flow — pass it as `{ ...payload, force: true }` in the body.
- If the backend team confirms different endpoint paths before this sprint ships, update only the URL strings inside these two files — screens don't need to change.

---

## 🐛 Issues Encountered

| Issue | Resolution | Time lost |
|-------|------------|-----------|
|       |            |           |

---

## 📊 Retrospective
- **What went well:**
- **What could improve:**
- **Action items for next sprint:**

---

**Next:** [`sprint-02-offline-draft-store.md`](./sprint-02-offline-draft-store.md)
