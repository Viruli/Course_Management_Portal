# Sprint 1: Service Layer

**Plan:** [`.claude/_plan/2026-05-19-admin-roles-and-batches.md`](../../_plan/2026-05-19-admin-roles-and-batches.md)
**Spec:** [`.claude/_specs/008-admin-roles-and-batches.md`](../../_specs/008-admin-roles-and-batches.md)
**Branch:** `feat/admin-roles-and-batches`
**Status:** 🟢 Complete
**Estimated:** 4h · **Actual:** ~25 min
**Started:** 2026-05-19 · **Completed:** 2026-05-19

---

## 🎯 Sprint Goal

Add three new service functions (`patchUserRoles`, `getBatchById`, `openBatch`, `closeBatch`) and bring `ApiAdminBatch` / `BatchPayload` / `updateAdminBatch` in line with API Reference v2.3.0 §7. No UI changes in this sprint.

---

## 📋 Tasks

### `src/services/userManagement.ts`
- [x] Add type `PatchUserRolesBody = { add?: string[]; remove?: string[] }` _(2026-05-19)_
- [x] Add type `PatchUserRolesResult = { uid: string; roles: string[] }` _(2026-05-19)_
- [x] Add `patchUserRoles(uid: string, body: PatchUserRolesBody): Promise<ApiResult<PatchUserRolesResult>>` — `PATCH /users/:uid/roles`, tag `'users.patchRoles'` _(2026-05-19)_

### `src/services/courses.ts` (existing batch section, lines ~156–220)
- [x] Update `ApiAdminBatch`: add `scheduledOpenAt: string | null` and `capacity: number | null`; ⚠️ **deviation** — `startDate`/`endDate` kept as `@deprecated` optional, removal deferred to Sprint 3 (see §Issues Encountered) _(2026-05-19)_
- [x] Update `BatchPayload`: add `scheduledOpenAt?: string | null` and `capacity?: number | null`; ⚠️ same deviation as above _(2026-05-19)_
- [x] Fix `updateAdminBatch` URL to `PATCH /batches/:id` (drop the `courseId` arg); callsite in `CourseBuilderScreen.tsx:233` updated _(2026-05-19)_
- [x] Audit `deleteAdminBatch` call sites — found 1 caller (`CourseBuilderScreen.tsx:246`); function kept with PR-flag comment noting v2.3.0 spec has no DELETE endpoint _(2026-05-19)_
- [x] Add `getBatchById(batchId: string)` — `GET /batches/:id`, tag `'batches.getById'` _(2026-05-19)_
- [x] Add `openBatch(batchId: string)` — `POST /batches/:id/open`, tag `'batches.open'` _(2026-05-19)_
- [x] Add `closeBatch(batchId: string)` — `POST /batches/:id/close`, tag `'batches.close'` _(2026-05-19)_

---

## 📁 Files to Touch

**New:** _none_

**Modified:**
- `src/services/userManagement.ts` — add `patchUserRoles` + 2 types
- `src/services/courses.ts` — realign batch types, fix update URL, add 3 new functions

**Deleted:**
- _potentially_ `deleteAdminBatch` in `courses.ts` (decision depends on audit)

---

## 🔗 Dependencies
- **Requires:** none — this is sprint 1
- **Blocks:** Sprint 3 (UI Wiring) imports these functions
- **External:** backend running at `EXPO_PUBLIC_API_BASE_URL` for any smoke checks via DebugPanel

---

## ✅ Acceptance Criteria
- [ ] All tasks above checked off
- [ ] `npx tsc --noEmit` passes
- [ ] No new `console.error` introduced
- [ ] `updateAdminBatch` callers in `CourseBuilderScreen.tsx` compile (signature change — drop `courseId` arg) — fix the call sites in **this** sprint so the tree stays green
- [ ] If `deleteAdminBatch` is deleted, its caller (if any) is also updated to compile

---

## 🧪 Verification

```bash
# Typecheck (only required gate)
npx tsc --noEmit
```

Optional smoke check via DebugPanel (no UI needed):
- [ ] Wrap `patchUserRoles` in a temporary test screen or invoke from the existing admin screen with a hard-coded uid → verify `200 OK` + roles update in the response
- [ ] Same for `openBatch` / `closeBatch` against a known draft batch

---

## 📝 Notes

- The `tag` strings (`users.patchRoles`, `batches.getById`, etc.) show up in `DebugPanel` and `debugStore` — use unique tags so the log stays scannable.
- The v2.3.0 spec has **no** DELETE batch endpoint; if `deleteAdminBatch` is in use, that's a real product question to surface in the PR (does the deployed backend still accept it?). Don't silently keep it.
- Don't try to support both old (`startDate`/`endDate`) and new (`scheduledOpenAt`/`capacity`) shapes — clean cut, fix the one caller, lean on the type checker.
- Per CLAUDE.md, `apiFetch` already attaches the Firebase ID token, applies the 15s timeout, and normalises errors into `ApiError`. Don't reinvent that.

---

## 🐛 Issues Encountered

| Issue | Resolution | Time lost |
|-------|------------|-----------|
| Plan §Design Decision #5 said "delete `startDate`/`endDate` outright — TS will catch read sites, expect one caller." Reality: 4 read sites in `CourseBuilderScreen.tsx` (lines 207, 208, 223, 224, 461, 466) — the modal init, payload build, **and** the row display. Deleting them cleanly is real UI work, which is Sprint 3's scope. | Marked both fields `@deprecated` and kept them optional in `ApiAdminBatch` / `BatchPayload` for the Sprint 1→3 transition. Sprint 3 will sweep the reads and remove the fields. **Action:** updated Sprint 3's checklist note. | ~5 min audit |
| `npx tsc --noEmit` failed on `src/components/DatePickerInput.tsx` — `@react-native-community/datetimepicker` not in `node_modules`. Verified the dep IS declared in `package.json` (8.4.4) — just not installed. Came in with the upstream `development` pull (commit `20bfb3f`). | Ran `npm install` to sync. Pre-existing issue from the upstream pull, not introduced by Sprint 1, but it was blocking tsc green so worth resolving in this sprint. | ~30 sec |

---

## 📊 Retrospective

- **What went well:** Service layer changes were small and isolated — types + 5 new exported functions, 1 URL fix. tsc green on the first re-run after the npm-install hiccup.
- **What could improve:** Plan §Design Decision #5 was too optimistic about caller count for `startDate`/`endDate` — should have grepped before deciding. Soft-deprecate as transition is the cleaner approach for service-layer-only sprints.
- **Action items for next sprint:** Sprint 3 must (a) replace all 4 read sites in `CourseBuilderScreen.tsx`, (b) remove the `@deprecated` `startDate`/`endDate` from `ApiAdminBatch` and `BatchPayload` after the UI swap.

---

**Next:** [`sprint-02-state.md`](./sprint-02-state.md)
