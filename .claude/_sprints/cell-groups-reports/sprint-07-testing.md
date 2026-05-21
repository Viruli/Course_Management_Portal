# Sprint 7: Full Testing

**Plan:** [`.claude/_plan/2026-05-19-cell-groups-reports.md`](../../_plan/2026-05-19-cell-groups-reports.md)
**Spec:** [`.claude/_specs/008-cell-groups-reports.md`](../../_specs/008-cell-groups-reports.md)
**Branch:** `feat/cell-groups-reports`
**Status:** 🟡 Not Started
**Estimated:** 3–4 hours · **Actual:** ___
**Started:** ___ · **Completed:** ___

---

## 🎯 Sprint Goal
Comprehensive end-to-end manual testing of every role (Leader, G12, Member) across happy paths, error paths, offline scenarios, and UI consistency checks. No code changes expected — only bug fixes if issues are found.

---

## 📋 Pre-flight Checklist
Before starting any manual tests:
- [ ] `npx tsc --noEmit` passes with zero errors
- [ ] Metro started: `npx expo start --lan --clear`
- [ ] Expo Go on physical Android device (or simulator) connected
- [ ] Backend API running and accessible from device
- [ ] Three test accounts available and confirmed working:
  - Leader: `leader@tccr.lk` / `tccr1234`
  - G12 Leader: `g12@tccr.lk` / `tccr1234`
  - Member: use a real member account or confirm mock member login works

---

## 🧪 Test Suite

### 1. TypeScript & Code Quality
- [ ] `npx tsc --noEmit` — zero errors
- [ ] No `console.error` in Metro logs during any test below
- [ ] No unhandled promise rejection warnings in Metro logs
- [ ] No leftover `toast.info('… coming soon')` on any cell/report action
- [ ] No hardcoded mock constant arrays (`MY_CELLS`, `MOCK_CELLS`, `MEETINGS`, `MEMBERS`, `PARTICIPANTS_INIT`, `ABSENT_INIT`, `VISITORS_INIT`) in any of the 7 screens

---

### 2. Leader — Happy Path

**Cell list:**
- [ ] Sign in as Leader → Cells tab shows real cells from API (not hardcoded mock)
- [ ] Oversight section is NOT visible for a plain Leader
- [ ] Pull-to-refresh (if implemented) or re-mount refreshes the list

**Cell detail:**
- [ ] Tap a cell → correct cell name in header
- [ ] Members tab shows real roster from API
- [ ] Reports tab shows real past reports from API
- [ ] "Fill report", "Edit cell", "Add members" buttons are all visible

**Create cell:**
- [ ] Tap "Create cell" → fill in name + meeting date → tap Create
- [ ] Success toast shown
- [ ] Navigate back → new cell appears in list

**Report form:**
- [ ] Tap "Fill report" from a cell detail → form opens for the correct cell
- [ ] Attendance section is pre-populated with the cell's real members
- [ ] Fill all 8 sections → tap Submit
- [ ] Success toast → navigate back → new report appears in cell detail reports tab

**Report view:**
- [ ] Tap a report row → view screen shows correct data (student names, date, attendance count, satisfaction score match what was submitted)

**Edit cell / Add members (if wired):**
- [ ] Edit cell name → save → updated name visible in list and detail
- [ ] Add a new member → member appears in cell roster
- [ ] Remove a member → member no longer appears in roster

---

### 3. G12 Leader — Happy Path

**Cell list:**
- [ ] Sign in as G12 → "My cells" section shows own cells
- [ ] "Cells under you" (or equivalent oversight section) shows oversight cells
- [ ] Both sections load independently — one failing does not block the other

**Own cell — full feature parity with Leader:**
- [ ] Tap own cell → detail shows real members + reports
- [ ] "Fill report", "Edit cell", "Add members" buttons present
- [ ] Create cell, submit report, view report all work (same as Leader tests above)

**Oversight cell — read-only:**
- [ ] Tap oversight cell → detail opens
- [ ] "Fill report" button NOT visible
- [ ] "Edit cell" button NOT visible
- [ ] "Add members" button NOT visible
- [ ] Members tab shows real members from API (read-only)
- [ ] Reports tab shows real reports from API (read-only)
- [ ] Tap a report row → view screen opens correctly

---

### 4. Member — Happy Path

- [ ] Sign in as Member → Cells tab shows the member's real cell
- [ ] Tap cell → member detail shows real roster
- [ ] No "Fill report" / "Edit cell" buttons visible anywhere in member flow

---

### 5. Empty States

- [ ] Leader with no cells assigned → "No cells yet. Create your first cell." empty state shown
- [ ] Cell with no past reports → "No reports filed yet." empty state in reports tab
- [ ] Cell with no members → "No members yet." empty state in members tab
- [ ] Member with no cell → "You're not in a cell yet." empty state shown

---

### 6. Offline Draft — Report Form

- [ ] Open report form → fill in at least: Did Meet = Yes, Date, Location, one attendance row
- [ ] Close the app completely (force-quit)
- [ ] Re-open the app and navigate back to the same cell's "Fill report"
- [ ] Confirm draft is restored — previously filled values are present
- [ ] "Draft restored" banner (or equivalent UI) is visible
- [ ] Tap "Discard draft" (if implemented) → form resets to empty
- [ ] Fill form fully → submit → navigate back → re-open "Fill report" for same cell → form is empty (draft was cleared)

---

### 7. Error & Network Failure Paths

**Backend down (kill the server or disable Wi-Fi):**
- [ ] Load cells list → `toast.error` shown, empty list rendered (no crash, no frozen spinner)
- [ ] Load cell detail → `toast.error` shown, navigate back gracefully
- [ ] Submit report → draft saved locally, retry banner shown

**Backend returns `CELL_NOT_FOUND`:**
- [ ] Navigate to a cell that no longer exists (use a deleted `cellId` in the URL) → `toast.error` + navigates back automatically

**Duplicate report (`DUPLICATE_REPORT`):**
- [ ] Submit a report for a cell on a date that already has a report
- [ ] Confirmation dialog appears: "A report for this date already exists. Submit anyway?"
- [ ] Tap Cancel → dialog dismissed, form still open, nothing submitted
- [ ] Tap "Submit anyway" → report submitted successfully, toast shown

**`INVALID_STATE`:**
- [ ] Trigger an invalid state (e.g. submit to a closed cell if applicable) → `toast.error(err.message)` shown, no crash

---

### 8. UI Consistency

**Dark mode:**
- [ ] Switch device to dark mode
- [ ] Open each of the 7 screens one by one:
  - `LeaderCellsScreen` — backgrounds, text, icons all legible
  - `LeaderCellDetailScreen` — members + reports tabs legible
  - `LeaderCreateCellScreen` — form inputs legible
  - `LeaderReportFormScreen` — all 8 sections legible, slider, toggles visible
  - `LeaderReportViewScreen` — report data legible
  - `MemberCellsScreen` — cells list legible
  - `MemberCellDetailScreen` — member roster legible
- [ ] No white text on white background, no invisible buttons

**Background colour consistency:**
- [ ] All 7 screens use `colors.pageBg` (warm beige in light / dark green in dark) as the outer background — consistent with the rest of the app

**Orientation:**
- [ ] Rotate to landscape mid-form → no layout breakage (text not cut off, buttons still reachable)

**Back navigation:**
- [ ] Back button on every screen navigates correctly (no double-pops, no stuck screens)
- [ ] Android hardware back button works on all screens

**App state:**
- [ ] Background the app mid-report → foreground → form state preserved (local React state survives)
- [ ] Background for 5+ minutes → foreground → app re-authenticates if needed (Firebase token refresh handles this)

---

### 9. Regression — Existing Features

Verify that wiring cell/report screens did not break anything outside this feature:

- [ ] Student sign-in → student home, browse, enrol in course — all working
- [ ] Admin sign-in → dashboard, approvals, courses, users — all working
- [ ] Leader dashboard stats and charts still render (even if mocked)
- [ ] Navigation between Leader tabs (Dashboard → Cells → Profile) works without errors

---

## 📁 Files to Touch
Only bug-fix changes if issues are found during testing. No planned new code.

---

## 🔗 Dependencies
- **Requires:** All Sprints 1–6 complete
- **Blocks:** nothing (this is the final sprint before PR)
- **External:** Backend running, Expo Go on physical Android device, three test accounts active

---

## ✅ Acceptance Criteria
- [ ] All test sections above passed with no failures
- [ ] `npx tsc --noEmit` passes
- [ ] No `console.error` or unhandled rejections in Metro output during full test run
- [ ] All bugs found during testing are fixed and re-tested
- [ ] Spec `008-cell-groups-reports.md` status updated to `shipped`
- [ ] Plan `2026-05-19-cell-groups-reports.md` status updated to 🟢 Complete
- [ ] PR opened for `feat/cell-groups-reports` → `development` referencing the spec

---

## 📝 Notes
- Run tests on a real Android device if possible — Expo Go on a simulator may hide real-device rendering issues.
- If the backend is not yet deployed, mark backend-dependent tests as **BLOCKED** and note them in Issues. Complete all offline/UI/dark-mode tests regardless.
- Record any API shape divergences found during testing in the Issues table — these should be fixed in `cellGroups.ts` / `cellReports.ts` mapping layer, not in the screens.

---

## 🐛 Issues Encountered

| Issue | Screen / Flow | Resolution | Time lost |
|-------|---------------|------------|-----------|
|       |               |            |           |

---

## 📊 Retrospective
- **What went well:**
- **What could improve:**
- **Action items for next feature:**

---

**This is the final sprint.** When all checks pass:
1. Update `.claude/_specs/008-cell-groups-reports.md` → `**Status:** shipped`
2. Update `.claude/_plan/2026-05-19-cell-groups-reports.md` → `**Status:** 🟢 Complete`
3. `git add .` → `git commit -m "feat(cell-groups): wire cell groups and reports to API"`
4. Open PR: `feat/cell-groups-reports` → `development`
