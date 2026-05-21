# Sprint 5: Navigation Updates

**Plan:** [`.claude/_plan/2026-05-19-cell-groups-reports.md`](../../_plan/2026-05-19-cell-groups-reports.md)
**Spec:** [`.claude/_specs/008-cell-groups-reports.md`](../../_specs/008-cell-groups-reports.md)
**Branch:** `feat/cell-groups-reports`
**Status:** 🟢 Complete
**Estimated:** 2 hours · **Actual:** 0.3 h
**Started:** 2026-05-19T08:20:00Z · **Completed:** 2026-05-19T08:40:00Z

---

## 🎯 Sprint Goal
Update `LeaderTabs.tsx` (and `MemberTabs.tsx` if needed) to pass `cellId`, `reportId`, and `readOnly` route params to all screens that now require them.

---

## 📋 Tasks

### `src/navigation/LeaderTabs.tsx`
- [ ] When navigating from cell list row → `LeaderCellDetailScreen`: pass `cellId` + `readOnly: false`
- [ ] When navigating from G12 oversight row → `LeaderCellDetailScreen`: pass `cellId` + `readOnly: true`
- [ ] When navigating from "Fill report" button → `LeaderReportFormScreen`: pass `cellId`
- [ ] When navigating from report row in detail → `LeaderReportViewScreen`: pass `cellId` + `reportId`
- [ ] When navigating "Create cell" → `LeaderCreateCellScreen`: ensure a refresh callback or re-fetch on return is triggered so new cell appears in list
- [ ] Verify "Add members" navigation → `LeaderAddMembersScreen`: confirm it already receives `cellId` or add it

### `src/navigation/MemberTabs.tsx` (if applicable)
- [ ] When navigating from member cell row → `MemberCellDetailScreen`: pass `cellId`
- [ ] Confirm `MemberCellsScreen` → `MemberCellDetailScreen` navigation passes the correct `cellId` from the API result row

---

## 📁 Files to Touch

**New:** none

**Modified:**
- `src/navigation/LeaderTabs.tsx`
- `src/navigation/MemberTabs.tsx` (if MemberCellDetailScreen navigation is defined there)

**Deleted:** none

---

## 🔗 Dependencies
- **Requires:** Sprint 3 + Sprint 4 complete (screens now accept the params)
- **Blocks:** Sprint 6 (edge cases need correct navigation to test)
- **External:** Expo Go on device for navigation smoke tests

---

## ✅ Acceptance Criteria
- [ ] All tasks above checked off
- [ ] `npx tsc --noEmit` passes — no missing required params on any `navigation.navigate()` call
- [ ] Tapping any cell row navigates correctly with a real `cellId` (not `undefined`)
- [ ] Tapping a G12 oversight cell opens detail in read-only mode
- [ ] Tapping a report row opens the view screen with the correct `reportId`
- [ ] Back-navigation from create/report returns to the correct list and refreshes it

---

## 🧪 Verification

```bash
npx tsc --noEmit
```

Manual navigation smoke test (Expo Go):
- [ ] Leader: cell list row → detail loads correct cell name
- [ ] Leader: detail → "Fill report" → form pre-populated with correct cell members
- [ ] Leader: detail → report row → view screen shows correct report data
- [ ] G12: oversight cell row → detail opens, action buttons absent
- [ ] G12: own cell row → detail opens, action buttons present
- [ ] Member: cell row → detail shows correct members
- [ ] After creating a cell → navigate back → new cell visible in list (no stale data)
- [ ] After submitting a report → navigate back → new report visible in cell detail reports tab

---

## 📝 Notes
- Check whether `LeaderAddMembersScreen` is already wired to a `cellId` param — it likely uses a hardcoded mock cell too. If so, add `cellId` param passing here and note it for Sprint 6 polish.
- If TypeScript complains about missing params on `navigate()`, update the route param type definitions in the navigator to require `cellId`, `reportId`, `readOnly`.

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

**Next:** [`sprint-06-edge-cases-polish.md`](./sprint-06-edge-cases-polish.md)
