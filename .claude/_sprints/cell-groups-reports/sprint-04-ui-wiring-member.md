# Sprint 4: UI Wiring — Member Screens

**Plan:** [`.claude/_plan/2026-05-19-cell-groups-reports.md`](../../_plan/2026-05-19-cell-groups-reports.md)
**Spec:** [`.claude/_specs/008-cell-groups-reports.md`](../../_specs/008-cell-groups-reports.md)
**Branch:** `feat/cell-groups-reports`
**Status:** 🟢 Complete
**Estimated:** 2–3 hours · **Actual:** 0.3 h
**Started:** 2026-05-19T08:00:00Z · **Completed:** 2026-05-19T08:20:00Z

---

## 🎯 Sprint Goal
Replace mock cell data in the two Member screens with real API calls so members see their actual cell group and roster.

---

## 📋 Tasks

### `MemberCellsScreen.tsx`
- [ ] On mount: call `listMyCells()` (member sees only their own cell)
- [ ] Replace `MOCK_CELLS` constant with API result
- [ ] Show `ActivityIndicator` while loading
- [ ] Show `EmptyState` — "You're not in a cell yet." when list is empty
- [ ] On API error: `toast.error('Failed to load your cell.')` — do not crash
- [ ] Remove the `MOCK_CELLS` mock constant declaration

### `MemberCellDetailScreen.tsx`
- [ ] Accept `cellId` route param (currently uses hardcoded cell)
- [ ] On mount: call `getCellById(cellId)` + `getCellMembers(cellId)` in parallel
- [ ] Replace mock member list with API result
- [ ] Show `ActivityIndicator` while loading
- [ ] Show `EmptyState` in member list when roster is empty
- [ ] On `CELL_NOT_FOUND`: `toast.error` + `navigation.goBack()`
- [ ] Remove mock member list constant

---

## 📁 Files to Touch

**New:** none

**Modified:**
- `src/screens/member/MemberCellsScreen.tsx`
- `src/screens/member/MemberCellDetailScreen.tsx`

**Deleted:** none

---

## 🔗 Dependencies
- **Requires:** Sprint 1 complete (`cellGroups.ts` service)
- **Blocks:** Sprint 5 (navigation param updates for member flow)
- **External:** Backend running; Expo Go on device signed in as a Member account

---

## ✅ Acceptance Criteria
- [ ] All tasks above checked off
- [ ] `npx tsc --noEmit` passes
- [ ] `MOCK_CELLS` and mock member list constants are gone from both screens
- [ ] Member sees their real cell — not hardcoded "Care Cell Mt Lavinia"
- [ ] Member with no cell assigned sees the empty state message
- [ ] Cell detail shows real member names from API

---

## 🧪 Verification

```bash
npx tsc --noEmit
```

Manual test (backend running, signed in as Member):
- [ ] Cells tab shows real cell (not mock "Care Cell Mt Lavinia")
- [ ] Tap cell → member list loads from API
- [ ] Member with no cell assigned → empty state shown, no crash
- [ ] Kill backend → load cells → error toast shown, empty list displayed (no crash)

---

## 📝 Notes
- Members have read-only access — ensure no write actions (Fill report, Edit cell) surface on these screens. They should already be absent from the UI; just confirm they remain absent after wiring.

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

**Next:** [`sprint-05-navigation-updates.md`](./sprint-05-navigation-updates.md)
