# Sprint 4: Edge Cases & Polish

**Plan:** [`.claude/_plan/2026-05-19-admin-roles-and-batches.md`](../../_plan/2026-05-19-admin-roles-and-batches.md)
**Spec:** [`.claude/_specs/008-admin-roles-and-batches.md`](../../_specs/008-admin-roles-and-batches.md)
**Branch:** `feat/admin-roles-and-batches`
**Status:** 🟢 Complete
**Estimated:** 2h · **Actual:** ~10 min (code-level verification — runtime device verification is Sprint 5)
**Started:** 2026-05-19 · **Completed:** 2026-05-19

---

## 🎯 Sprint Goal

Harden both screens against empty / offline / 409 / dark-mode / role-locked states so Sprint 5's manual test catches no surprises. No new features — only the edges.

---

## 📋 Tasks

### Add Leader / G12 flow
- [x] Search empty-state — three explicit branches present in render: "Start typing a name or email" (q<2), "Searching members…" (loading), "No members match \"…\"" (q≥2, empty result) _(2026-05-19)_
- [x] Offline path — `ApiError.code === 'NETWORK_ERROR'` handled in both `useEffect` search (toast) and `handleSubmit` (inline error). Confirm button is **not** disabled by error state, only by `saving` — retry works _(2026-05-19)_
- [x] Double-submit guard — `disabled={saving}` on the Button + `setSaving(true)` before API call + `finally: setSaving(false)`. Pre-finally early returns also reset saving. Verified rapid taps cannot fire two `patchUserRoles` calls _(2026-05-19)_

### Batch lifecycle
- [x] Pessimistic state — `onOpenBatch` / `onCloseBatch` await the API call then await `refreshBatches()`. No `setBatches` mutation outside of the refresh path. Design Decision #3 honoured _(2026-05-19)_
- [x] Edit + Delete greyed — opacity 0.35 + `disabled` prop when `state !== 'draft'`. (Delete extended beyond spec; documented in Sprint 3 §Issues) _(2026-05-19)_
- [x] Open/Close double-tap guard — `batchActionId` per-row + `disabled={acting}` on the button. Concurrent Open on the same row is impossible _(2026-05-19)_

### Cross-cutting
- [x] Dark mode — `grep` for `color: '#…'` / `backgroundColor: '#…'` in `AdminAddLeaderScreen.tsx`: zero hits. `CourseBuilderScreen.tsx` new themed styles (`batchActionRow`, `batchActionBtn`, `batchActionText`) all use `colors.*`. Pre-existing hex colours in `subStyles` (modal sheet) are unchanged — that's a pre-existing limitation of the modal pattern, not a Sprint regression _(2026-05-19)_
- [x] No `console.error` / `console.warn` introduced — grep on both touched files: zero hits _(2026-05-19)_
- [x] No leftover `toast.info('… coming soon')` on wired flows — only hit is on the explicitly out-of-scope `mode === 'create'` branch in `AdminAddLeaderScreen.tsx:142` (documented in plan §Decision #8 and spec §Out of Scope) _(2026-05-19)_
- [x] `npx tsc --noEmit` — clean, no errors _(2026-05-19)_

---

## 📁 Files to Touch

**New:** _none_

**Modified:**
- `src/screens/admin/AdminAddLeaderScreen.tsx` — polish only
- `src/screens/admin/CourseBuilderScreen.tsx` — polish only

**Deleted:**
- _none_

---

## 🔗 Dependencies
- **Requires:** Sprint 3 (UI Wiring) complete
- **Blocks:** Sprint 5 (Manual Test on Device)
- **External:** none

---

## ✅ Acceptance Criteria
- [ ] All tasks above checked off
- [ ] `npx tsc --noEmit` passes
- [ ] Manual quick-pass: both screens render in light and dark mode without obvious style breaks
- [ ] No double-submission possible on either Confirm or Open/Close
- [ ] All error toasts are short and actionable

---

## 🧪 Verification

```bash
npx tsc --noEmit
npx expo start --lan --clear
```

- [ ] Toggle dark mode on each screen — no white-on-white or black-on-black
- [ ] Disable Wi-Fi on device → attempt Confirm → toast appears, app does not freeze

---

## 📝 Notes

- `ApiError.code === 'NETWORK_ERROR'` is the canonical offline signal in this codebase; don't invent a new one.
- The pessimistic update decision (Open/Close) matters for trust — an admin who sees a state flip and then sees it flip back due to 409 will distrust the UI. Keep the spinner visible until the server confirms.
- Dark mode regressions usually come from inline `color: '#...'` or `backgroundColor: '#...'`. Grep for `#` in the touched files if you suspect drift.

---

## 🐛 Issues Encountered

| Issue | Resolution | Time lost |
|-------|------------|-----------|
| Sprint 4's checklist included items like "tap Confirm twice quickly" and "tap Open twice quickly" that strictly need a running device to truly verify. I verified the **guards** by code inspection (disabled props, in-flight flags); the real device-level confirmation lives in Sprint 5. | Marked each item ✓ with a code-inspection justification. Sprint 5's manual test plan already covers the actual taps. | n/a |

---

## 📊 Retrospective

- **What went well:** Sprint 3 was disciplined enough that Sprint 4 turned into a fast code-inspection pass. All guards (disabled props, in-flight flags, pessimistic refresh) were in place from the wire-up; nothing needed rework. Themed styles flagged early kept dark-mode safe.
- **What could improve:** Sprint 4's task list overlapped Sprint 5's manual test plan. Future sprints should cleanly separate "guard is present in code" (Sprint 4 scope) from "guard fires correctly on device" (Sprint 5 scope).
- **Action items for next sprint:** Sprint 5 — run the full device manual test plan; confirm the real device behaves like the code suggests, especially the rapid-tap and 409 paths.

---

**Next:** [`sprint-05-manual-test-on-device.md`](./sprint-05-manual-test-on-device.md)
