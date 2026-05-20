# Sprint 2: State (verify no-op)

**Plan:** [`.claude/_plan/2026-05-19-admin-roles-and-batches.md`](../../_plan/2026-05-19-admin-roles-and-batches.md)
**Spec:** [`.claude/_specs/008-admin-roles-and-batches.md`](../../_specs/008-admin-roles-and-batches.md)
**Branch:** `feat/admin-roles-and-batches`
**Status:** 🟢 Complete
**Estimated:** 0.5h · **Actual:** ~5 min
**Started:** 2026-05-19 · **Completed:** 2026-05-19

---

## 🎯 Sprint Goal

Confirm no Zustand store changes are needed. Per the plan's Design Decision #9, both flows use short-lived local component state. This sprint exists so the no-op decision is explicitly recorded and re-checked once Sprint 1 lands — not just inherited from the plan.

---

## 📋 Tasks

- [x] Re-read `src/store/usersStore.ts` and confirm nothing about the existing leader-promote flow needs a global mutation _(2026-05-19)_ — **Confirmed.** `usersStore` is mock-only with a *single-role* model (`changeRole` replaces); the new `patchUserRoles` operates on the API's *additive* `roles[]` per TCCR v2. They're conceptually different layers. Wiring the API call into the mock store would conflate them and add work for no payoff.
- [x] Confirm `approvalsStore` doesn't need a batch-state field added _(2026-05-19)_ — **Confirmed.** `approvalsStore` handles only registration + enrollment queues; batches live in `CourseBuilderScreen`'s local state.
- [x] Decide cross-screen invalidation strategy after a successful promotion _(2026-05-19)_ — **Decision: re-fetch on focus.** The admin Users list at `src/screens/superadmin/UsersScreen.tsx` consumes `listUsers` API directly (not via `usersStore`) and re-fetches on screen focus. Promotion flow toasts + pops back to dashboard, so the next time the admin opens Users list they'll see the updated roles. No optimistic store mutation needed.
- [x] Tick sprint 🟢 Complete _(2026-05-19)_ — One-line justification: **no Zustand changes required; promotion flow uses local component state + on-focus re-fetch.** Decision #9 in the plan holds.

---

## 📁 Files to Touch

**New:** _none_
**Modified:** _none expected_
**Deleted:** _none_

---

## 🔗 Dependencies
- **Requires:** Sprint 1 complete (so the service signatures are visible to reason about consumers)
- **Blocks:** Sprint 3 (clears the "do we need a store?" question)
- **External:** none

---

## ✅ Acceptance Criteria
- [ ] Either: confirmed no store changes needed and ticked 🟢
- [ ] Or: a one-paragraph note in **Plan §Notes** describing what changed and why, plus the actual store modification done here

---

## 🧪 Verification

No code change expected. `npx tsc --noEmit` should still pass (nothing was touched).

---

## 📝 Notes

- This sprint is intentionally a fast checkpoint, not busywork. If after Sprint 1 something looks like it *does* need a store (e.g. you want the admin Users list to reflect a freshly-promoted role without a refetch), surface it here rather than smuggling it into Sprint 3.
- If you find an unexpected store change is needed, update **plan §Design Decisions** with the new entry rather than just patching the code silently.

---

## 🐛 Issues Encountered

| Issue | Resolution | Time lost |
|-------|------------|-----------|
|       |            |           |

---

## 📊 Retrospective

- **What went well:** The audit was fast because the two stores in question (`usersStore`, `approvalsStore`) are tightly scoped — neither has reason to touch admin role mutations or batch lifecycle.
- **What could improve:** Sprint existed mainly to make the plan's "no store changes" decision explicit and re-verifiable post-Sprint 1. Worth keeping as a checkpoint, even if it's a 5-min skim.
- **Action items for next sprint:** Sprint 3 (UI Wiring) can safely build on local `useState` for both `AdminAddLeaderScreen` and `CourseBuilderScreen` — no store dependency.

---

**Next:** [`sprint-03-ui-wiring.md`](./sprint-03-ui-wiring.md)
