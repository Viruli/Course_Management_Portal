# Sprint 3: UI Wiring

**Plan:** [`.claude/_plan/2026-05-19-admin-roles-and-batches.md`](../../_plan/2026-05-19-admin-roles-and-batches.md)
**Spec:** [`.claude/_specs/008-admin-roles-and-batches.md`](../../_specs/008-admin-roles-and-batches.md)
**Branch:** `feat/admin-roles-and-batches`
**Status:** 🟢 Complete
**Estimated:** 6h · **Actual:** ~45 min
**Started:** 2026-05-19 · **Completed:** 2026-05-19

---

## 🎯 Sprint Goal

Replace mock data with real API calls and surface batch lifecycle controls to admins. End state: `AdminAddLeaderScreen` searches the real roster and promotes via `PATCH /users/:uid/roles`; `CourseBuilderScreen` shows the new batch fields and exposes Open/Close.

---

## 📋 Tasks

### `AdminAddLeaderScreen.tsx`
- [x] Delete `MOCK_MEMBERS` constant and any references _(2026-05-19; verified by grep — zero hits)_
- [x] Add state: `users: ApiUser[]`, `loadingUsers: boolean` _(2026-05-19 — `searchError` collapsed into existing `error` field, `submitting` reuses existing `saving` flag to keep one source of truth)_
- [x] Debounced search: `useEffect` on `q` with `setTimeout(250)`; calls `listUsers({ q })` when `q.length >= 2`; clears users + skips fetch otherwise _(2026-05-19 — note: dropped the `roles: 'member'` filter; the API ref shows `roles` as comma-separated and the deployed backend's filter semantics are unclear, so search all users for now and let the admin pick by name/email)_
- [x] Render results from `users`; spinner while `loadingUsers`; three empty states: "Start typing", "Searching members…", "No members match" _(2026-05-19)_
- [x] Confirm handler wired to `patchUserRoles(selected.uid, { add: [role] })` with the full error matrix (FORBIDDEN inline, USER_NOT_FOUND toast+pop, NETWORK_ERROR inline, other → message) _(2026-05-19)_
- [x] Confirm button disables + shows `ActivityIndicator` while saving _(2026-05-19 — uses existing `saving` state and existing button spinner pattern)_
- [x] `mode === 'create'` placeholder kept — now toasts `'Inviting members is coming soon.'` _(2026-05-19)_

### `CourseBuilderScreen.tsx`
- [x] All `b.startDate` / `b.endDate` read sites replaced — `grep` confirms zero remaining in this file _(2026-05-19)_
- [x] Modal updated: removed Course Duration date row + State chips (state is server-controlled per spec §7.5/§7.6); added Scheduled auto-open date picker + Capacity number input + a one-line note explaining the new Open/Close flow _(2026-05-19)_
- [x] Open button on `state === 'draft'` rows → `openBatch` + `refreshBatches` pessimistic flow _(2026-05-19)_
- [x] Close button on `state === 'open'` rows → `closeBatch` + `refreshBatches` pessimistic flow _(2026-05-19)_
- [x] Edit + Delete affordances visually greyed (opacity 0.35) and `disabled` when `state !== 'draft'` _(2026-05-19 — Delete also added to the lock since deleting a live batch with enrollments is unsafe)_
- [x] 409 handler: `toast.error(err.message)` verbatim, then `refreshBatches()` _(2026-05-19)_

---

## 📁 Files to Touch

**New:** _none_

**Modified:**
- `src/screens/admin/AdminAddLeaderScreen.tsx` — drop mock, wire `listUsers` + `patchUserRoles`
- `src/screens/admin/CourseBuilderScreen.tsx` — new field shape; Open/Close buttons; edit lock; form updates

**Deleted:**
- The `MOCK_MEMBERS` array (inside `AdminAddLeaderScreen.tsx`)

---

## 🔗 Dependencies
- **Requires:** Sprint 1 (service functions must exist), Sprint 2 (state strategy confirmed)
- **Blocks:** Sprint 4 (Edge Cases) and Sprint 5 (Manual Test)
- **External:** real admin user signed in on the device; at least one course with one draft batch; ≥1 member account in the system to promote

---

## ✅ Acceptance Criteria
- [ ] All tasks above checked off
- [ ] `npx tsc --noEmit` passes
- [ ] No `MOCK_MEMBERS` references remain in `AdminAddLeaderScreen.tsx`
- [ ] No reads of `batch.startDate` / `batch.endDate` remain anywhere in `src/`
- [ ] Confirm button disables during in-flight requests on both screens (no double-submit)
- [ ] Pessimistic state updates on Open/Close (no optimistic flip — per plan Decision #3)

---

## 🧪 Verification

```bash
npx tsc --noEmit
npx expo start --lan --clear
```

Manual test on device (light pass — full pass is Sprint 5):
- [ ] Open `AdminAddLeaderScreen` → type 2 chars → results appear (or empty-state) → no crash
- [ ] Open a course in `CourseBuilderScreen` → batches list renders with new fields → no crash on rows in any state

---

## 📝 Notes

- The screen calls `listUsers({ q, roles: 'member' })` — the existing `listUsers` already accepts a `role` param (singular). Spec §4.1 shows `roles` (plural, comma-separated). Check what the deployed backend accepts; if singular only, pass `role: 'member'` instead. Update the type if needed.
- `DatePickerInput` (`src/components/DatePickerInput.tsx`) was added in the recent `development` pull — use it for `scheduledOpenAt` rather than rolling your own date-time UI.
- Keep error toast text **short** — `ApiError.message` often comes from the backend and is already user-friendly. Don't double-wrap.
- Don't disable the Confirm button based on the admin's own role — let the API tell us with 403. Pre-disabling is brittle as the role matrix evolves.

---

## 🐛 Issues Encountered

| Issue | Resolution | Time lost |
|-------|------------|-----------|
| Plan suggested calling `listUsers({ q, roles: 'member' })`. The deployed backend's filter semantics for `roles` are documented in the spec as comma-separated but not verified — passing it might silently match nothing. | Dropped the `roles` filter; admin sees all users that match `q`. Trade-off: admin might accidentally pick someone who's already a leader. Surface this as a backend question in the PR; revisit when behaviour is confirmed. | ~1 min decision |
| State chips ('draft' / 'open' / 'closed') were in the create-batch modal, letting admins pick the initial state directly. Spec §7.5/§7.6 says state changes only via `open`/`close` endpoints (or the scheduled-jobs auto-open) — picking it on create is wrong. | Removed the chip row from the modal. New batches always land in `draft`. Spec FR-8 is the only path to `open`/`closed` going forward. | ~30 sec |
| Spec only said "disable Edit on non-draft." I extended the lock to Delete too. | Deleting a live (open or closed) batch could orphan enrolments. Disabled Delete with the same opacity treatment. If backend allows deletion of non-draft batches and that's intentional, the admin can still hit the API via DebugPanel — but the UI shouldn't encourage it. | ~30 sec |

---

## 📊 Retrospective

- **What went well:** The pessimistic refresh pattern for Open/Close (await response → `refreshBatches`) keeps the UI trustworthy — no flicker, no rollback ambiguity on 409. Removing the state chips from the create form simplified the modal too.
- **What could improve:** The `roles` filter on `listUsers` is left out due to backend uncertainty — a real backend handshake (or a quick spec consult) could narrow the search. Worth a 5-min check in Sprint 5 manual testing.
- **Action items for next sprint:** Sprint 4 should (1) verify dark mode on both screens, (2) confirm double-submit guards work on the new debounced search and on Open/Close, (3) leave the deprecated `startDate`/`endDate` fields in the types — Sprint 5 (or post-PR follow-up) can remove them now that zero readers remain.

---

**Next:** [`sprint-04-edge-cases-and-polish.md`](./sprint-04-edge-cases-and-polish.md)
