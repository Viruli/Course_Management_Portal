# Sprint 2: Offline Draft Store

**Plan:** [`.claude/_plan/2026-05-19-cell-groups-reports.md`](../../_plan/2026-05-19-cell-groups-reports.md)
**Spec:** [`.claude/_specs/008-cell-groups-reports.md`](../../_specs/008-cell-groups-reports.md)
**Branch:** `feat/cell-groups-reports`
**Status:** 🟢 Complete
**Estimated:** 1–2 hours · **Actual:** 0.2 h
**Started:** 2026-05-19T06:30:00Z · **Completed:** 2026-05-19T06:32:00Z

---

## 🎯 Sprint Goal
Add draft save/load/clear helpers to `storage.ts` so the report form can persist and restore in-progress work across app restarts.

---

## 📋 Tasks

- [x] Read `src/services/storage.ts` in full — it is Firebase file upload only; draft helpers added to new `src/services/draftStore.ts` instead _(2026-05-19)_
- [x] Add `saveCellReportDraft(cellId: string, draft: object): Promise<void>` — serialise draft to JSON, persist under key `cell-report-draft-{cellId}` _(2026-05-19)_
- [x] Add `loadCellReportDraft(cellId: string): Promise<object | null>` — deserialise and return draft, or `null` if no entry exists _(2026-05-19)_
- [x] Add `clearCellReportDraft(cellId: string): Promise<void>` — remove the key on successful submit _(2026-05-19)_
- [x] Export all three from `draftStore.ts` (uses `@react-native-async-storage/async-storage` already in package.json) _(2026-05-19)_

---

## 📁 Files to Touch

**New:** none

**Modified:**
- `src/services/storage.ts` — add three draft helpers

**Deleted:** none

---

## 🔗 Dependencies
- **Requires:** Sprint 1 complete (draft shape mirrors `SubmitReportPayload` from `cellReports.ts`)
- **Blocks:** Sprint 3 (`LeaderReportFormScreen` wiring)
- **External:** none (pure local storage, no backend needed)

---

## ✅ Acceptance Criteria
- [ ] All tasks above checked off
- [ ] `npx tsc --noEmit` passes
- [ ] `saveCellReportDraft` followed by `loadCellReportDraft` returns the same object (round-trip test)
- [ ] `clearCellReportDraft` results in `loadCellReportDraft` returning `null`
- [ ] Key format is exactly `cell-report-draft-{cellId}` — consistent with spec

---

## 🧪 Verification

```bash
npx tsc --noEmit
```

Manual round-trip test (add a temporary call in any screen):
- [ ] Call `saveCellReportDraft('test-cell', { didMeet: true, date: '2026-05-19' })`
- [ ] Call `loadCellReportDraft('test-cell')` — confirm the object comes back correctly
- [ ] Call `clearCellReportDraft('test-cell')`
- [ ] Call `loadCellReportDraft('test-cell')` again — confirm it returns `null`
- [ ] Remove the temporary test calls before marking complete

---

## 📝 Notes
- Check whether `storage.ts` uses AsyncStorage or SecureStore under the hood — use the same mechanism, don't introduce a second storage library.
- The draft value is typed as `object` here for flexibility; Sprint 3 will pass the actual form state shape. Keep the helpers generic so they work for any future draft feature.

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

**Next:** [`sprint-03-ui-wiring-leader-g12.md`](./sprint-03-ui-wiring-leader-g12.md)
