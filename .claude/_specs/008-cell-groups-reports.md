# Cell Groups and Cell Reports

**Spec ID:** 008-cell-groups-reports
**Branch:** `feat/cell-groups-reports`
**Status:** draft
**Created:** 2026-05-19

---

## Overview

Wire the existing Cell Groups and Cell Reports UI to the backend API. The screens are fully built as interactive prototypes (Leader and Member views, create-cell form, full 8-section report form, report view). This feature replaces all in-screen mock arrays with real API data, wires form submissions to the correct endpoints, and adds offline draft persistence for the report form.

**G12 Leaders have full feature parity with Leaders** for all cell group and report actions (create cell, manage members, fill and submit reports). In addition, G12 Leaders see an oversight layer — the cells and leaders reporting to them. Both roles share the same screens via `LeaderTabs`; the `isG12` prop already present in the navigation gates the extra G12 panels.

> **UI freeze:** The form fields and screen layouts are considered correct and must not be changed without explicit approval. API shape changes should be absorbed in the service layer, not by altering the UI.

---

## User Stories

- As a **Leader or G12 Leader**, I want to see my own cell groups listed, so that I can manage them from the app.
- As a **Leader or G12 Leader**, I want to create a new cell group and have it persisted, so that it appears in the platform.
- As a **Leader or G12 Leader**, I want to add and remove members from my cell, so that the roster stays accurate.
- As a **Leader or G12 Leader**, I want to fill in a cell report after a meeting and submit it, so that leadership can track attendance and satisfaction.
- As a **Leader or G12 Leader**, I want an in-progress report to be saved locally if I leave the screen, so that I don't lose data on a bad connection.
- As a **Leader or G12 Leader**, I want to view any past submitted report in detail, so that I can review what was recorded.
- As a **G12 Leader**, I want to also see the cells and reports of leaders under my oversight, so that I can monitor their activity across the group.
- As a **Member**, I want to see my cell group's info and members, so that I stay connected.

---

## API Contract

> ⚠️ The API shape is not yet finalised. Endpoints below are inferred from the TCCR System Blueprint v2.0.0. **Do not change existing UI field names to match API field names without checking with the team first.** Absorb any mismatch in the service/mapping layer.

### Cell Groups

| Action | Who | Endpoint (assumed) |
|---|---|---|
| List my own cells | Leader + G12 | `GET /cell-groups?leaderId=me` |
| List oversight cells | G12 only | `GET /cell-groups?g12LeaderId=me` |
| Get cell detail | Leader + G12 | `GET /cell-groups/{cellId}` |
| Create cell | Leader + G12 | `POST /cell-groups` |
| Update cell | Leader + G12 | `PUT /cell-groups/{cellId}` |
| Get cell members | Leader + G12 | `GET /cell-groups/{cellId}/members` |
| Add member to cell | Leader + G12 | `POST /cell-groups/{cellId}/members` |
| Remove member from cell | Leader + G12 | `DELETE /cell-groups/{cellId}/members/{uid}` |

### Cell Reports

| Action | Who | Endpoint (assumed) |
|---|---|---|
| List reports for a cell | Leader + G12 | `GET /cell-groups/{cellId}/reports` |
| Get single report | Leader + G12 | `GET /cell-groups/{cellId}/reports/{reportId}` |
| Submit report | Leader + G12 | `POST /cell-groups/{cellId}/reports` |
| Void report (corrections) | Leader + G12 | `POST /cell-groups/{cellId}/reports/{reportId}/void` |

**Create cell request body (assumed):**
```
name, meetingDay, meetingTime, location, cellType (G12/Care/Children/Outreach),
g12LeaderId, memberIds[]
```

**Submit report request body (assumed — maps from 8-section form):**
```
cellId, date, didMeet (bool),
noMeetReason?,
location?, startTime?, endTime?, language?, subject?, subjectOther?,
cellType?, g12LeaderId?, immediateG12?,
attendance[]: { uid, status: present|absent|new, isVisitor: bool, name? },
contactedAbsentees (bool), absenteeNotes?,
visitorCount?, children?,
satisfaction (1-5), additionalInfo?
```

**Error codes to handle:**
- `DUPLICATE_REPORT` → warn "A report for this date already exists. Submit anyway?"
- `CELL_NOT_FOUND` → toast error + navigate back
- `INVALID_STATE` → toast error
- `NETWORK_ERROR` / `TIMEOUT` → save draft locally, show retry banner

---

## Screens / Navigation

**No new screens needed.** All screens already exist; this feature wires them to real data. Both `leader` and `g12` roles use `LeaderTabs` — the same screens serve both roles. The `isG12` prop already present in `LeaderDashboardScreen` (and passed via `LeaderTabs`) gates the extra G12 oversight panels; the core cell/report actions are identical for both roles.

**Modified screens:**
- `src/screens/leader/LeaderCellsScreen.tsx` — replace `MY_CELLS` / `OTHER_CELLS` mock arrays with API fetch; G12 fetches both own cells (`leaderId=me`) and oversight cells (`g12LeaderId=me`) in parallel
- `src/screens/leader/LeaderCellDetailScreen.tsx` — replace `MEETINGS` / `MEMBERS` mock with API fetch; used by both Leader and G12 for any cell they can access
- `src/screens/leader/LeaderCreateCellScreen.tsx` — wire Create button to POST endpoint; available to both roles
- `src/screens/leader/LeaderReportFormScreen.tsx` — wire Submit to POST endpoint; add offline draft save; available to both roles
- `src/screens/leader/LeaderReportViewScreen.tsx` — load real report data by reportId; available to both roles
- `src/screens/member/MemberCellsScreen.tsx` — replace `MOCK_CELLS` with API fetch
- `src/screens/member/MemberCellDetailScreen.tsx` — replace mock member list with API fetch

**Navigation changes:**
- `LeaderCellDetailScreen` must receive `cellId` param (currently uses hardcoded mock)
- `LeaderReportFormScreen` must receive `cellId` param to POST to the correct cell
- `LeaderReportViewScreen` must receive `cellId` + `reportId` to fetch the correct report
- G12 oversight cells (cells led by others) navigate to the same `LeaderCellDetailScreen` with the appropriate `cellId`; the screen renders in read-only mode when the current user is not the cell's direct leader

---

## State / Stores

**New service file:** `src/services/cellGroups.ts`
- `listMyCells()` — fetch cells where current user is direct leader (Leader + G12)
- `listOversightCells()` — fetch cells under G12 oversight; returns empty for plain Leader
- `getCellById(cellId)` — full cell detail (Leader + G12 for any accessible cell)
- `createCell(payload)` — POST new cell (Leader + G12)
- `updateCell(cellId, payload)` — PUT cell edits (Leader + G12)
- `getCellMembers(cellId)` — member roster (Leader + G12)
- `addCellMember(cellId, uid)` — add member (Leader + G12)
- `removeCellMember(cellId, uid)` — remove member (Leader + G12)

**New service file:** `src/services/cellReports.ts`
- `listCellReports(cellId)` — list reports for a cell (Leader + G12 for any accessible cell)
- `getCellReport(cellId, reportId)` — single report detail (Leader + G12)
- `submitCellReport(cellId, payload)` — POST report (Leader + G12 for their own cells)
- `voidCellReport(cellId, reportId)` — void and correct (Leader + G12)

**Offline draft store:**
- Extend or reuse existing `storage.ts` / syncQueue pattern
- Key: `cell-report-draft-{cellId}`
- Save on every significant form change (debounced 2 s)
- Clear on successful submit
- Restore draft on mount if cellId matches

**No new Zustand store required** — use per-screen local state (matching the existing pattern for progress tracking).

---

## UI States

**Loading:**
- Cell list: show `ActivityIndicator` in place of list while fetching
- Cell detail: show skeleton or spinner while fetching members + reports
- Report form: show spinner on submit button while POSTing

**Empty:**
- Cell list: `EmptyState` — "No cells yet. Create your first cell."
- Reports tab in detail: `EmptyState` — "No reports filed yet."
- Members tab: `EmptyState` — "No members yet."

**Error:**
- Network errors: `toast.error` matching existing pattern; do not navigate away
- `DUPLICATE_REPORT`: show confirmation dialog before allowing re-submit
- `CELL_NOT_FOUND`: `toast.error` + `navigation.goBack()`

**Offline / network failure:**
- Report form: save draft locally, show banner "Draft saved. Will submit when online."
- Cell list: show stale data with a subtle "Last updated X" note if available

---

## Functional Requirements

### Shared — Leader and G12 Leader
- [ ] Cell list loads the user's own real cells from API on mount
- [ ] Cell detail loads real members and reports from API for any accessible cell
- [ ] Create cell form submits to API; navigates back on success and refreshes list
- [ ] Edit cell (name, meeting time, etc.) submits to API
- [ ] Add / remove member from a cell submits to API
- [ ] Report form pre-populates attendance with real cell members from API
- [ ] Report form submits all 8 sections to API in one call
- [ ] Report form saves draft to local storage on change (debounced); restores on re-open
- [ ] `DUPLICATE_REPORT` error shows a confirmation dialog; user can force-submit or cancel
- [ ] Submitted report is viewable in `LeaderReportViewScreen` with real data
- [ ] All API calls use `apiFetch` from `src/services/api.ts` with appropriate `tag` for DebugPanel
- [ ] **UI fields are not changed** — any API field name differences are mapped in the service layer

### G12 Leader — additional
- [ ] Cell list also loads oversight cells (cells led by leaders under this G12) in a separate section
- [ ] G12 can open any oversight cell's detail in read-only mode (no "Fill report" or "Edit cell" buttons)
- [ ] G12 can view past reports for any oversight cell
- [ ] The `isG12` flag passed via `LeaderTabs` controls visibility of the oversight section and G12-only actions; no role checks are duplicated in service calls

### Member
- [ ] Member cell list loads real cells from API
- [ ] Member cell detail shows real member roster

---

## Non-Functional Requirements

- [ ] **Performance** — 60 fps on lists, no jank when navigating
- [ ] **Accessibility** — touch targets ≥ 44pt, works in dark mode, screen-reader labels
- [ ] **Security** — token handled per project policy, no secrets logged
- [ ] **Offline behaviour** — report draft persists locally; cell list degrades gracefully

---

## Acceptance Criteria

- [ ] Leader can see their real cells listed without hardcoded mock data
- [ ] Leader can create a new cell via the form and see it appear in the list
- [ ] Leader can open a cell, see its real members and past reports
- [ ] Leader can fill and submit a report; the submitted report appears in the cell's report list
- [ ] Leader can add and remove members from their cell
- [ ] If the app is closed mid-report, the draft is restored on re-opening the form for that cell
- [ ] G12 Leader has all of the above (own cells — create, manage members, fill reports, view reports)
- [ ] G12 Leader additionally sees oversight cells in a separate section of the cell list
- [ ] G12 Leader can open an oversight cell's detail and view its reports in read-only mode
- [ ] Oversight cell detail does not show "Fill report" or "Edit cell" actions for the G12 user
- [ ] Member sees their real cell and member list
- [ ] No mock arrays remain in any of the 7 modified screens (or are clearly flagged with `// TODO: replace with API`)
- [ ] `npx tsc --noEmit` passes with no errors

---

## Mock vs Real

**Replaces mock:**
- `MY_CELLS` / `OTHER_CELLS` in `LeaderCellsScreen`
- `MEETINGS` / `MEMBERS` in `LeaderCellDetailScreen`
- `MEMBERS` in `LeaderCreateCellScreen`
- `PARTICIPANTS_INIT` / `ABSENT_INIT` / `VISITORS_INIT` in `LeaderReportFormScreen`
- Static report data in `LeaderReportViewScreen`
- `MOCK_CELLS` in `MemberCellsScreen`
- Mock member list in `MemberCellDetailScreen`

**Still mocked (out of scope for this feature):**
- Cell group analytics / trend chart data in `LeaderCellsScreen`
- Notification fan-out from reports
- G12 leader picker (async user search) — remains a text input for now

---

## Out of Scope

- Analytics dashboard and trend charts
- Push notifications triggered by report submission
- Void-and-resubmit report correction flow (UI doesn't exist yet)
- Admin-side cell management (admin can view via Users screen)
- Cell group invitation / join request flow

---

## Definition of Done

- [ ] Spec doc updated (Status → shipped)
- [ ] `src/services/cellGroups.ts` created and all functions exported
- [ ] `src/services/cellReports.ts` created and all functions exported
- [ ] All 7 modified screens wired to real API; no mock arrays in hot paths
- [ ] G12 oversight section in `LeaderCellsScreen` fetches and renders correctly
- [ ] `LeaderCellDetailScreen` renders in read-only mode when current user is not the cell's direct leader
- [ ] Offline draft save/restore working for report form
- [ ] Loading + error states implemented in all modified screens
- [ ] `npx tsc --noEmit` passes
- [ ] Manual test on phone via Expo Go — happy path + network-error path on report submit
- [ ] No leftover `toast.info('… coming soon')` on any cell/report action
- [ ] PR description references this spec

---

## References Used

- `CLAUDE.md`
- `.claude/Blueprint/TCCR_System_Blueprint.md` (v2.0.0)
- `src/screens/leader/` — all Leader screens (UI already complete)
- `src/screens/member/MemberCellsScreen.tsx`, `MemberCellDetailScreen.tsx`
- `src/navigation/LeaderTabs.tsx`
- `src/services/api.ts` — apiFetch pattern
- `src/services/enrollments.ts` — pagination + error handling reference
