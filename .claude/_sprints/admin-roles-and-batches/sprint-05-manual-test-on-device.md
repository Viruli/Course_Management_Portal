# Sprint 5: Manual Test on Device

**Plan:** [`.claude/_plan/2026-05-19-admin-roles-and-batches.md`](../../_plan/2026-05-19-admin-roles-and-batches.md)
**Spec:** [`.claude/_specs/008-admin-roles-and-batches.md`](../../_specs/008-admin-roles-and-batches.md)
**Branch:** `feat/admin-roles-and-batches`
**Status:** 🔴 Blocked
**Estimated:** 2h · **Actual:** ___
**Started:** 2026-05-19 · **Completed:** ___
**Blocker:** Metro bundle fails — see §Issues Encountered. Tests cannot run on a device until cleared.

---

## 🎯 Sprint Goal

Run the full spec acceptance test on a real device via Expo Go. Both happy paths and error paths from the plan. End state: every box ticked, ready to open a PR into `development`.

---

## 📋 Tasks

### Setup
- [ ] Backend reachable at `EXPO_PUBLIC_API_BASE_URL` (verify via DebugPanel after first request)
- [ ] At least one admin account (`sahan.w@edupath.lk` per CLAUDE.md demo accounts, or a real admin)
- [ ] At least one member with role `["member"]` to promote
- [ ] At least one course with a draft batch in `state: 'draft'`
- [ ] Start Metro: `npx expo start --lan --clear`
- [ ] Reload on device

### Add Leader / G12 — happy paths
- [ ] **HP-1:** Sign in as admin → Add Leader → search by partial name → real users appear → pick one → choose **Leader** → Confirm → toast "Added <Name> as Leader." → screen pops → verify via admin Users list: target user has `leader` in `roles[]`
- [ ] **HP-2:** Same flow, role = **G12** → toast "Added <Name> as G12 Leader." → verify `g12` in `roles[]`

### Add Leader / G12 — error paths
- [ ] **EP-1:** Try to promote a target the admin isn't allowed to touch (if available) → expect `403 FORBIDDEN` → toast "Not allowed to assign that role." → screen stays open, selection preserved
- [ ] **EP-2:** Tap Confirm twice quickly → only one API call goes out (verify in DebugPanel)
- [ ] **EP-3:** Disable Wi-Fi mid-promotion → expect `NETWORK_ERROR` toast → re-enable Wi-Fi → Confirm again → success

### Batch lifecycle — happy paths
- [ ] **HP-3:** Open CourseBuilder for a course → batch list renders with `scheduledOpenAt`, `capacity`, `state` columns
- [ ] **HP-4:** Create a new batch with `scheduledOpenAt` 5 min in the future → batch appears with `state: 'draft'` → wait ≤15 min → batch flips to `state: 'open'` (auto-open via Scheduled Jobs)
- [ ] **HP-5:** Create a draft batch → tap **Open** → state flips to `open` → button switches to **Close**
- [ ] **HP-6:** Tap **Close** on an open batch → state flips to `closed` → buttons disappear/disable

### Batch lifecycle — error paths
- [ ] **EP-4:** Try to Open an already-open batch (rapid double-tap) → expect `409 INVALID_STATE` → verbatim toast "Only a DRAFT batch can be opened."
- [ ] **EP-5:** Try to Close a draft batch → expect `409 INVALID_STATE` → verbatim toast "Only an OPEN batch can be closed."
- [ ] **EP-6:** Edit a batch with active enrollments and change `intakeEnd` → expect `409 INVALID_STATE` → toast surfaces

### Cross-cutting
- [ ] Toggle dark mode on both screens mid-flow → no visual regressions
- [ ] Background → foreground app mid-flow on both screens → no crash, no lost selection
- [ ] Verify no `console.error` in Metro logs across all the above flows

---

## 📁 Files to Touch

**New / Modified:** _none expected_ — fixes that surface here go back to the appropriate earlier sprint and bump its retrospective

**Deleted:** _none_

---

## 🔗 Dependencies
- **Requires:** Sprints 1–4 all 🟢
- **Blocks:** PR open into `development`
- **External:** Android device with Expo Go installed; backend running; demo or real accounts

---

## ✅ Acceptance Criteria
- [ ] All 15 manual test items above checked
- [ ] No regressions in adjacent flows (Course Builder semester/subject CRUD still works; admin sign-in still works)
- [ ] `npx tsc --noEmit` passes cleanly
- [ ] Spec status updated to `shipped` (in `008-admin-roles-and-batches.md`)
- [ ] Plan status updated to 🟢 Complete (in `2026-05-19-admin-roles-and-batches.md`)
- [ ] `.claude/_notes/admin-api-gaps-2026-05-19.md` updated: integrated rows moved up the table
- [ ] (Optional) Companion "newly integrated" note created: `.claude/_notes/admin-api-newly-integrated-2026-MM-DD.md` — the post-integration deliverable promised in the original /feature-spec request

---

## 🧪 Verification

This **is** the verification. The checklist above is the full manual test suite.

```bash
# Final typecheck before opening PR
npx tsc --noEmit
```

---

## 📝 Notes

- The `scheduledOpenAt` auto-open is gated by a backend Scheduled Job that polls every 15 minutes. If HP-4 doesn't flip within 15 min, the test failed but the issue is **almost certainly backend**, not frontend. Note it in §Issues Encountered and continue with the rest of the suite.
- If EP-1 isn't reproducible (no target exists in the test dataset that the admin can't touch), skip it and document why in §Issues. Do not synthesise a fake 403.
- After all boxes are ticked, follow the **Closing the loop** steps in the sprint folder's README.

---

## 🐛 Issues Encountered

| Issue | Resolution | Time lost |
|-------|------------|-----------|
| **BLOCKER:** Metro bundle compilation fails. `curl http://localhost:8081/index.bundle?platform=android` returns `UnableToResolveError: ./eventCreators` inside `@react-native-community/datetimepicker/src/index.js`. The file exists on disk (verified via `ls node_modules/.../src/`), so this is a stale Metro resolver cache from the npm install we did during Sprint 1 — Metro was running when the dep was added, never re-indexed. | Action required: user kills Metro, runs `npx expo start --lan --clear`. Once Metro starts cleanly, the bundle should resolve. Then re-run this sprint's runbook. | TBD (sprint blocked) |

---

## 📊 Retrospective

- **What went well:**
- **What could improve:**
- **Action items for next feature:**

---

**Next:** Open a PR from `feat/admin-roles-and-batches` into `development`. See the sprint folder [README](./README.md) §Closing the loop.
