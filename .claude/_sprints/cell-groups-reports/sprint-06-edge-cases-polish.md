# Sprint 6: Edge Cases & Polish

**Plan:** [`.claude/_plan/2026-05-19-cell-groups-reports.md`](../../_plan/2026-05-19-cell-groups-reports.md)
**Spec:** [`.claude/_specs/008-cell-groups-reports.md`](../../_specs/008-cell-groups-reports.md)
**Branch:** `feat/cell-groups-reports`
**Status:** 🟢 Complete
**Estimated:** 3 hours · **Actual:** 0.2 h
**Started:** 2026-05-19T08:40:00Z · **Completed:** 2026-05-19T08:50:00Z

---

## 🎯 Sprint Goal
Handle all error codes, validate dark mode rendering, remove every remaining `coming soon` stub, and confirm the G12 flag correctly gates every conditional UI path.

---

## 📋 Tasks

### Error handling
- [ ] `CELL_NOT_FOUND` in `LeaderCellDetailScreen` → `toast.error` + `navigation.goBack()`
- [ ] `CELL_NOT_FOUND` in `LeaderReportFormScreen` → `toast.error` + `navigation.goBack()`
- [ ] `CELL_NOT_FOUND` in `MemberCellDetailScreen` → `toast.error` + `navigation.goBack()`
- [ ] `INVALID_STATE` in report submit → `toast.error(err.message)`
- [ ] `NETWORK_ERROR` / `TIMEOUT` in report submit → draft saved, retry banner shown (not a crash)
- [ ] Any other `ApiError` in cell list / detail → `toast.error(err.message)` — no unhandled promise rejections

### Dark mode
- [ ] Open each of the 7 modified screens in dark mode — confirm all text, icons, and backgrounds use adaptive tokens (`colors.pageBg`, `colors.surface`, `colors.primary`, etc.) with no hardcoded hex values introduced during wiring

### Coming soon cleanup
- [ ] Search all 7 modified screens for `toast.info('… coming soon')` or similar stubs — remove any that cover a now-implemented action
- [ ] Confirm no leftover `setTimeout` simulate-success patterns remain from the original mock implementation

### G12 flag audit
- [ ] Confirm oversight section in `LeaderCellsScreen` is hidden when `isG12 === false`
- [ ] Confirm "Fill report" / "Edit cell" / "Add members" are hidden when `readOnly === true` in `LeaderCellDetailScreen`
- [ ] Confirm no role-check logic was accidentally duplicated inside service calls (role enforcement is backend-only)

### `LeaderAddMembersScreen` (if flagged in Sprint 5)
- [ ] Wire add-member action to `addCellMember(cellId, uid)` if not done in Sprint 3
- [ ] Wire remove-member action to `removeCellMember(cellId, uid)` if not done in Sprint 3

---

## 📁 Files to Touch

**New:** none

**Modified:**
- `src/screens/leader/LeaderCellsScreen.tsx` (if any polish needed)
- `src/screens/leader/LeaderCellDetailScreen.tsx` (if any polish needed)
- `src/screens/leader/LeaderReportFormScreen.tsx` (if any polish needed)
- `src/screens/member/MemberCellsScreen.tsx` (if any polish needed)
- `src/screens/member/MemberCellDetailScreen.tsx` (if any polish needed)
- `src/screens/leader/LeaderAddMembersScreen.tsx` (if member add/remove not yet wired)

**Deleted:** none

---

## 🔗 Dependencies
- **Requires:** Sprints 3, 4, 5 complete
- **Blocks:** Sprint 7 (full testing)
- **External:** Backend + Expo Go on device

---

## ✅ Acceptance Criteria
- [ ] All tasks above checked off
- [ ] `npx tsc --noEmit` passes
- [ ] No `coming soon` toasts on any cell or report action
- [ ] All 7 screens render correctly in both light and dark mode
- [ ] All three error-code paths (`CELL_NOT_FOUND`, `INVALID_STATE`, `NETWORK_ERROR`) produce the correct UI response
- [ ] G12 oversight section and read-only mode behave correctly in all scenarios

---

## 🧪 Verification

```bash
npx tsc --noEmit
```

Manual test:
- [ ] Toggle system to dark mode — open each of the 7 screens — no white text on white background, no invisible elements
- [ ] With backend running: trigger `CELL_NOT_FOUND` by navigating to a deleted cell — confirm toast + back navigation
- [ ] With backend down: open cells list — error toast shown, empty list rendered, no crash
- [ ] As plain Leader: confirm oversight section is absent from cells list
- [ ] As G12: confirm oversight section present; tap oversight cell → action buttons absent

---

## 📝 Notes
- If a `coming soon` toast covers a screen that genuinely doesn't exist yet (e.g. analytics), leave it — only remove stubs for actions that are now implemented.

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

**Next:** [`sprint-07-testing.md`](./sprint-07-testing.md)
