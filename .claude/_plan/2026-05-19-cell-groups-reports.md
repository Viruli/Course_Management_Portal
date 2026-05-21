# Implementation Plan: Cell Groups and Cell Reports

**Spec:** [`.claude/_specs/008-cell-groups-reports.md`](../_specs/008-cell-groups-reports.md)
**Branch:** `feat/cell-groups-reports`
**Created:** 2026-05-19
**Status:** 🟡 Draft
**Estimated effort:** 4–5 days

---

## 📋 Context

Wire the existing Cell Groups and Cell Reports UI (fully built as interactive prototypes) to the backend API. All 7 screens use hardcoded mock arrays today; this plan replaces them with real API calls and adds offline draft persistence for the report form. G12 Leaders get full feature parity with Leaders plus an oversight layer.

- **Spec:** 008-cell-groups-reports
- **API Reference:** Endpoints assumed from TCCR System Blueprint v2.0.0 — confirm with backend team before Phase 3
- **Replaces mock:** `MY_CELLS`, `OTHER_CELLS`, `MEETINGS`, `MEMBERS`, `PARTICIPANTS_INIT`, `ABSENT_INIT`, `VISITORS_INIT`, `MOCK_CELLS` across 7 screens

---

## 🎯 Design Decisions

| # | Decision | Rationale | Affects |
|---|----------|-----------|---------|
| 1 | Two new service files (`cellGroups.ts`, `cellReports.ts`) rather than extending an existing one | Clean separation; mirrors existing per-domain pattern (`enrollments.ts`, `courses.ts`) | `src/services/` |
| 2 | Per-screen local state only — no new Zustand store | Matches the existing pattern for progress tracking; cell data is not shared across screens | All 7 screens |
| 3 | G12 fetches own cells and oversight cells in parallel (`Promise.allSettled`) | Avoids waterfall; one section failing shouldn't block the other | `LeaderCellsScreen` |
| 4 | `isG12` prop (already passed via `LeaderTabs`) gates oversight UI; no role checks inside service calls | Keeps service layer role-agnostic; role enforcement lives on the backend | `LeaderCellsScreen`, `LeaderCellDetailScreen` |
| 5 | `LeaderCellDetailScreen` receives a `readOnly` prop (derived from whether the viewer is the cell's direct leader) | Reuses the same screen for both leader-owned cells and G12 oversight cells without branching logic in the navigator | `LeaderCellDetailScreen`, `LeaderTabs` |
| 6 | Offline draft persisted via `storage.ts` keyed as `cell-report-draft-{cellId}` | Reuses existing `storage.ts` helper; no new dependency needed | `LeaderReportFormScreen` |
| 7 | Draft debounced at 2 s; cleared on successful submit | Avoids excessive writes; ensures clean state after submit | `LeaderReportFormScreen` |
| 8 | UI field names are NOT changed to match API field names | API shape is unconfirmed; a mapping layer in `cellReports.ts` absorbs any mismatch | `src/services/cellReports.ts` |

---

## 🚀 Implementation Steps

### Phase 1: Service Layer (`src/services/`)

#### `src/services/cellGroups.ts` (new file)
- [ ] Define `ApiCellGroup` interface: `id`, `name`, `kind` (G12/Care/Children/Outreach), `leaderId`, `g12LeaderId?`, `memberCount`, `lastReportDate?`, `meetingDay?`, `meetingTime?`, `location?`
- [ ] Define `ApiCellMember` interface: `uid`, `firstName`, `lastName`, `role` ('leader' | 'member'), `isNew?`
- [ ] `listMyCells()` → `GET /cell-groups?leaderId=me`
- [ ] `listOversightCells()` → `GET /cell-groups?g12LeaderId=me`
- [ ] `getCellById(cellId)` → `GET /cell-groups/{cellId}`
- [ ] `createCell(payload)` → `POST /cell-groups`
- [ ] `updateCell(cellId, payload)` → `PUT /cell-groups/{cellId}`
- [ ] `getCellMembers(cellId)` → `GET /cell-groups/{cellId}/members`
- [ ] `addCellMember(cellId, uid)` → `POST /cell-groups/{cellId}/members`
- [ ] `removeCellMember(cellId, uid)` → `DELETE /cell-groups/{cellId}/members/{uid}`

#### `src/services/cellReports.ts` (new file)
- [ ] Define `ApiCellReport` interface mapping all 8 form sections to API fields
- [ ] Define `ApiCellReportDetail` (full report for view screen)
- [ ] `listCellReports(cellId)` → `GET /cell-groups/{cellId}/reports`
- [ ] `getCellReport(cellId, reportId)` → `GET /cell-groups/{cellId}/reports/{reportId}`
- [ ] `submitCellReport(cellId, payload)` → `POST /cell-groups/{cellId}/reports` — include field name mapping layer here if API names differ from UI names
- [ ] `voidCellReport(cellId, reportId)` → `POST /cell-groups/{cellId}/reports/{reportId}/void`

---

### Phase 2: Offline Draft Store (`src/services/storage.ts`)

- [ ] Add `saveCellReportDraft(cellId, draft)` — serialize form state to JSON and persist with key `cell-report-draft-{cellId}`
- [ ] Add `loadCellReportDraft(cellId)` — deserialize and return draft or `null` if none exists
- [ ] Add `clearCellReportDraft(cellId)` — remove key on successful submit

---

### Phase 3: UI Wiring — Leader/G12 Screens

#### `src/screens/leader/LeaderCellsScreen.tsx`
- [ ] On mount: call `listMyCells()`; if `isG12`, also call `listOversightCells()` in parallel via `Promise.allSettled`
- [ ] Replace `MY_CELLS` mock with API result; replace `OTHER_CELLS` mock with oversight result
- [ ] Show `ActivityIndicator` while loading; `EmptyState` when list is empty
- [ ] On API error: `toast.error` + keep showing empty list (do not crash)

#### `src/screens/leader/LeaderCellDetailScreen.tsx`
- [ ] Accept `cellId` route param (currently hardcoded)
- [ ] Accept `readOnly` route param (boolean — passed as `true` when G12 opens an oversight cell)
- [ ] On mount: call `getCellById(cellId)` + `getCellMembers(cellId)` + `listCellReports(cellId)` in parallel
- [ ] Replace `MEETINGS` mock with API reports list
- [ ] Replace `MEMBERS` mock with API members list
- [ ] When `readOnly === true`: hide "Fill report", "Edit cell", and "Add members" buttons

#### `src/screens/leader/LeaderCreateCellScreen.tsx`
- [ ] Wire Create button to `createCell(payload)` with loading state
- [ ] On success: `toast.success`, navigate back and signal parent to refresh cell list
- [ ] On error: `toast.error` with `err.message`
- [ ] Replace `MEMBERS` mock with empty initial list (members added after cell creation)

#### `src/screens/leader/LeaderReportFormScreen.tsx`
- [ ] Accept `cellId` route param
- [ ] On mount: call `getCellMembers(cellId)` to pre-populate attendance roster; replace `PARTICIPANTS_INIT` / `ABSENT_INIT` mocks
- [ ] On mount: call `loadCellReportDraft(cellId)` and restore form state if draft exists
- [ ] Debounce form state changes (2 s) → call `saveCellReportDraft(cellId, formState)`
- [ ] Wire Submit button to `submitCellReport(cellId, mappedPayload)` with loading state
- [ ] On `DUPLICATE_REPORT` error: show confirmation dialog — "A report for this date already exists. Submit anyway?" with Cancel / Submit anyway buttons; on confirm re-call with `force: true` param
- [ ] On `NETWORK_ERROR` / `TIMEOUT`: save draft, show retry banner "Draft saved — tap to retry"
- [ ] On success: `clearCellReportDraft(cellId)`, `toast.success`, navigate back

#### `src/screens/leader/LeaderReportViewScreen.tsx`
- [ ] Accept `cellId` + `reportId` route params
- [ ] On mount: call `getCellReport(cellId, reportId)`
- [ ] Replace all static mock display values with real report data
- [ ] Show `ActivityIndicator` while loading; error state if fetch fails

---

### Phase 4: UI Wiring — Member Screens

#### `src/screens/member/MemberCellsScreen.tsx`
- [ ] On mount: call `listMyCells()` (member sees only their own cell)
- [ ] Replace `MOCK_CELLS` mock with API result
- [ ] Show `ActivityIndicator` while loading; `EmptyState` — "You're not in a cell yet."

#### `src/screens/member/MemberCellDetailScreen.tsx`
- [ ] Accept `cellId` route param
- [ ] On mount: call `getCellById(cellId)` + `getCellMembers(cellId)`
- [ ] Replace mock member list with API result

---

### Phase 5: Navigation Updates (`src/navigation/LeaderTabs.tsx`)

- [ ] Pass `cellId` param when navigating to `LeaderCellDetailScreen` from cell list rows
- [ ] Pass `readOnly={true}` when a G12 user navigates from the oversight section
- [ ] Pass `cellId` param when navigating to `LeaderReportFormScreen` from the detail screen
- [ ] Pass `cellId` + `reportId` params when navigating to `LeaderReportViewScreen` from a report row
- [ ] Pass `cellId` param when navigating to `LeaderCellDetailScreen` from `MemberCellsScreen`

---

### Phase 6: Edge Cases & Polish

- [ ] `CELL_NOT_FOUND` → `toast.error` + `navigation.goBack()` in detail and report screens
- [ ] `INVALID_STATE` → `toast.error` in report form
- [ ] All new screens verified in dark mode (use `colors.pageBg`, `colors.surface`, adaptive tokens — no hardcoded hex)
- [ ] Remove all `toast.info('… coming soon')` calls on cell/report actions in modified screens
- [ ] Verify `isG12` flag correctly shows/hides oversight section and action buttons

---

## 📁 Key Files

| File | Change | Notes |
|------|--------|-------|
| `src/services/cellGroups.ts` | **new** | All cell group API calls + interfaces |
| `src/services/cellReports.ts` | **new** | All report API calls + UI→API field mapping |
| `src/services/storage.ts` | modified | Add draft save/load/clear helpers |
| `src/screens/leader/LeaderCellsScreen.tsx` | modified | Replace mock arrays; add parallel G12 fetch |
| `src/screens/leader/LeaderCellDetailScreen.tsx` | modified | Accept cellId + readOnly params; real data |
| `src/screens/leader/LeaderCreateCellScreen.tsx` | modified | Wire Create to API |
| `src/screens/leader/LeaderReportFormScreen.tsx` | modified | Wire Submit; offline draft; pre-populate roster |
| `src/screens/leader/LeaderReportViewScreen.tsx` | modified | Accept reportId param; real data |
| `src/screens/member/MemberCellsScreen.tsx` | modified | Replace mock cells |
| `src/screens/member/MemberCellDetailScreen.tsx` | modified | Accept cellId param; real members |
| `src/navigation/LeaderTabs.tsx` | modified | Pass route params; readOnly flag |

---

## 🧪 Manual Test Plan

- [ ] Start Metro: `npx expo start --lan --clear`
- [ ] Run on Android via Expo Go
- [ ] **Leader — happy path:**
  - Sign in as `leader@tccr.lk` / `tccr1234`
  - Cells tab shows real cells
  - Tap a cell → members + reports load
  - Fill and submit a report → appears in cell's report list
  - Tap report row → view screen shows correct data
  - Create a new cell → appears in list
- [ ] **G12 — happy path:**
  - Sign in as `g12@tccr.lk` / `tccr1234`
  - Cells tab shows own cells AND oversight section
  - Tap an oversight cell → detail opens in read-only (no "Fill report" / "Edit cell")
  - Own cell actions (create, report, manage members) all work
- [ ] **Offline draft:**
  - Open report form, fill a few fields, close the app
  - Re-open → draft is restored
  - Submit → draft is cleared
- [ ] **Error path:**
  - Kill the backend, try to load cells → shows error toast, empty list (no crash)
  - Try to submit report offline → draft saved, retry banner shown
- [ ] **Duplicate report:**
  - Submit a report for a date that already has one → confirmation dialog appears
- [ ] Toggle dark mode mid-flow → all screens remain readable
- [ ] Background → foreground → state survives (no unexpected resets)

---

## ✅ Verification Checklist

- [ ] `npx tsc --noEmit` passes with no errors
- [ ] No `console.error` introduced
- [ ] No leftover `toast.info('… coming soon')` on any cell/report action
- [ ] Loading + error UI states present in all 7 modified screens
- [ ] Offline draft save, restore, and clear all work correctly
- [ ] G12 oversight section renders; read-only mode hides action buttons
- [ ] All design decisions implemented
- [ ] All phases completed
- [ ] Spec `008-cell-groups-reports.md` status updated to `shipped`
- [ ] PR description references the spec

---

## 📝 Progress Tracking

**Status legend:**
- 🟡 Draft — Planning stage
- 🔵 In Progress — Implementation started
- 🟢 Complete — All phases done
- 🔴 Blocked — Waiting on dependency

**Current Phase:** Phase 1
**Completion:** 0%

---

## 📌 Notes

- **API endpoints are unconfirmed.** Phases 1–2 can proceed with assumed shapes; Phase 3+ should wait for backend confirmation to avoid double-rework of the mapping layer in `cellReports.ts`.
- `storage.ts` already exists — check its current API before adding draft helpers to avoid naming conflicts.
- The `LeaderEditCellScreen` (`src/screens/leader/LeaderEditCellScreen.tsx`) already exists and likely needs the same `cellId` param + `updateCell()` wiring — confirm with the existing screen before Phase 3.
- G12 leader picker in the report form remains a free-text field (async user search is out of scope).
- Analytics / trend chart data in `LeaderCellsScreen` remains mocked — do not remove the chart; just leave its data array as-is.
