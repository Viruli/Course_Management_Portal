# Sprint 3: UI Wiring — Leader / G12 Screens

**Plan:** [`.claude/_plan/2026-05-19-cell-groups-reports.md`](../../_plan/2026-05-19-cell-groups-reports.md)
**Spec:** [`.claude/_specs/008-cell-groups-reports.md`](../../_specs/008-cell-groups-reports.md)
**Branch:** `feat/cell-groups-reports`
**Status:** 🟢 Complete
**Estimated:** 8–10 hours · **Actual:** 1.5 h
**Started:** 2026-05-19T06:32:00Z · **Completed:** 2026-05-19T08:00:00Z

---

## 🎯 Sprint Goal
Replace all hardcoded mock arrays in the five Leader/G12 screens with real API calls, add proper loading/empty/error states, and wire the report form's offline draft save/restore.

---

## 📋 Tasks

### `LeaderCellsScreen.tsx`
- [ ] On mount: call `listMyCells()`; if `isG12` prop is true, also call `listOversightCells()` — use `Promise.allSettled` so one failure doesn't block the other section
- [ ] Replace `MY_CELLS` constant with API result
- [ ] Replace `OTHER_CELLS` constant with oversight API result (G12 only; plain Leader sees nothing in this section)
- [ ] Show `ActivityIndicator` while loading
- [ ] Show `EmptyState` ("No cells yet. Create your first cell.") when own-cell list is empty
- [ ] On API error: `toast.error('Failed to load cells.')` — do not crash; show empty list
- [ ] Remove the `MY_CELLS` / `OTHER_CELLS` mock constant declarations

### `LeaderCellDetailScreen.tsx`
- [ ] Accept `cellId` route param (remove hardcoded cell reference)
- [ ] Accept `readOnly` route param (boolean, default `false`)
- [ ] On mount: call `getCellById(cellId)`, `getCellMembers(cellId)`, `listCellReports(cellId)` in parallel via `Promise.allSettled`
- [ ] Replace `MEETINGS` mock with API reports list
- [ ] Replace `MEMBERS` mock with API members list
- [ ] Show `ActivityIndicator` while loading
- [ ] Show `EmptyState` in Reports tab when no reports
- [ ] Show `EmptyState` in Members tab when no members
- [ ] When `readOnly === true`: hide "Fill report", "Edit cell", and "Add members" action buttons
- [ ] On `CELL_NOT_FOUND`: `toast.error` + `navigation.goBack()`

### `LeaderCreateCellScreen.tsx`
- [ ] Wire Create button to `createCell(payload)` with `saving` loading state on button
- [ ] On success: `toast.success('Cell created.')`, navigate back, signal parent to re-fetch cell list
- [ ] On error: `toast.error(err.message)`
- [ ] Replace `MEMBERS` mock with empty initial roster (members are added after creation)
- [ ] Remove the `MEMBERS` mock constant declaration

### `LeaderReportFormScreen.tsx`
- [ ] Accept `cellId` route param
- [ ] On mount: call `getCellMembers(cellId)` to pre-populate attendance roster — replace `PARTICIPANTS_INIT` / `ABSENT_INIT` mocks
- [ ] On mount: call `loadCellReportDraft(cellId)` and restore form state if draft exists; show a banner "Draft restored — tap to discard" if draft was loaded
- [ ] Wire form state changes to `saveCellReportDraft(cellId, formState)` debounced at 2 s
- [ ] Wire Submit button to `submitCellReport(cellId, mappedPayload)` with `submitting` loading state
- [ ] On `DUPLICATE_REPORT` error: show a confirmation dialog — "A report for this date already exists. Submit anyway?" — Cancel / "Submit anyway"; on confirm, re-call `submitCellReport(cellId, payload, true)`
- [ ] On `NETWORK_ERROR` / `TIMEOUT`: call `saveCellReportDraft`, show retry banner "Draft saved — tap to retry"
- [ ] On success: call `clearCellReportDraft(cellId)`, `toast.success('Report submitted.')`, navigate back
- [ ] Remove `PARTICIPANTS_INIT`, `ABSENT_INIT`, `VISITORS_INIT` mock constant declarations

### `LeaderReportViewScreen.tsx`
- [ ] Accept `cellId` + `reportId` route params
- [ ] On mount: call `getCellReport(cellId, reportId)`
- [ ] Replace all static mock display values with real report data fields
- [ ] Show `ActivityIndicator` while loading
- [ ] On error: `toast.error('Failed to load report.')` + `navigation.goBack()`

---

## 📁 Files to Touch

**New:** none

**Modified:**
- `src/screens/leader/LeaderCellsScreen.tsx`
- `src/screens/leader/LeaderCellDetailScreen.tsx`
- `src/screens/leader/LeaderCreateCellScreen.tsx`
- `src/screens/leader/LeaderReportFormScreen.tsx`
- `src/screens/leader/LeaderReportViewScreen.tsx`

**Deleted:** none

---

## 🔗 Dependencies
- **Requires:** Sprint 1 (service files) + Sprint 2 (draft helpers) complete
- **Blocks:** Sprint 5 (navigation param updates)
- **External:** Backend running locally for manual verification; Expo Go on device

---

## ✅ Acceptance Criteria
- [ ] All tasks above checked off
- [ ] `npx tsc --noEmit` passes
- [ ] No `MY_CELLS`, `OTHER_CELLS`, `MEETINGS`, `MEMBERS`, `PARTICIPANTS_INIT`, `ABSENT_INIT`, `VISITORS_INIT` mock constants remain in any of the five screens
- [ ] `isG12 === false` → oversight section not rendered; no oversight API call made
- [ ] `readOnly === true` → "Fill report", "Edit cell", "Add members" buttons not visible
- [ ] Report draft saves on form change and restores on re-open
- [ ] `DUPLICATE_REPORT` confirmation dialog appears and force-submit works
- [ ] No leftover `toast.info('… coming soon')` on any cell/report action in these screens

---

## 🧪 Verification

```bash
npx tsc --noEmit
```

Manual test (backend running):
- [ ] Sign in as `leader@tccr.lk` → Cells tab shows real cells (not mock)
- [ ] Sign in as `g12@tccr.lk` → Cells tab shows own cells + oversight section
- [ ] Tap oversight cell → detail opens with no "Fill report" / "Edit cell" buttons
- [ ] Tap own cell → detail shows real members + reports
- [ ] Create a new cell → success toast + cell appears in list
- [ ] Open report form → attendance pre-populated from cell members
- [ ] Fill partial report, close app → re-open → draft restored
- [ ] Submit report → success toast + clears draft + report appears in cell detail
- [ ] Kill backend → submit report → draft saved, retry banner shown
- [ ] Submit for same date twice → duplicate dialog appears → confirm → second submit goes through

---

## 📝 Notes
- The `LeaderEditCellScreen` also likely needs `cellId` param + `updateCell()` — check and wire it in this sprint if it's straightforward; raise a note in Issues if it's a larger change.
- Do not change any UI field labels, layouts, or form sections — API mismatches go in `cellReports.ts` mapping layer only.
- Analytics / trend chart data in `LeaderCellsScreen` stays mocked (out of scope) — leave those arrays as-is.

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

**Next:** [`sprint-04-ui-wiring-member.md`](./sprint-04-ui-wiring-member.md)
