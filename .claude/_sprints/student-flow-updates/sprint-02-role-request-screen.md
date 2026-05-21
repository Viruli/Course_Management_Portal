# Sprint 2: New Screen — RoleRequestScreen

**Plan:** [`.claude/_plan/2026-05-20-student-flow-updates.md`](../../_plan/2026-05-20-student-flow-updates.md)
**Spec:** [`.claude/_specs/010-student-flow-updates.md`](../../_specs/010-student-flow-updates.md)
**Branch:** `feat/student-flow-updates`
**Status:** 🟢 Complete
**Estimated:** 2 h · **Actual:** 0.5 h
**Started:** 2026-05-20 · **Completed:** 2026-05-20

---

## 🎯 Sprint Goal
Create `RoleRequestScreen` — a new screen where a TCCR `member` can apply to become a `student`, and track the status of their pending/approved/rejected request.

---

## 📋 Tasks

- [ ] Create `src/screens/student/RoleRequestScreen.tsx`
- [ ] On mount: call `getMyRoleRequests()` → find latest request for `requestedRole: "student"`
- [ ] Derive display state:
  - No request → `idle`: show apply CTA
  - `status: "pending"` → show "Your application is under review" card
  - `status: "approved"` → show success banner + "Go to Bible School" button
  - `status: "rejected"` → show rejection note from `decisionNote` + "Apply again" button
- [ ] "Apply for Bible School" button → call `requestStudentRole()`
  - Set local state to `pending` immediately (optimistic)
  - Handle `ROLE_REQUEST_PENDING` (409) → treat as pending, do not show error
  - Handle network error → toast + revert state
- [ ] `submitting` loading state on apply button
- [ ] Add `DebugPanel` tags `['roleRequests.mine', 'roleRequests.create']`
- [ ] Add `RoleRequest` screen to `StudentTabs` Stack.Navigator
  - Route name: `'RoleRequest'`
  - Accessible via `navigation.navigate('RoleRequest')`

---

## 📁 Files to Touch

**New:**
- `src/screens/student/RoleRequestScreen.tsx`

**Modified:**
- `src/navigation/StudentTabs.tsx` — add `RoleRequest` Stack.Screen

**Deleted:** none

---

## 🔗 Dependencies
- **Requires:** Sprint 1 complete (`roleRequests.ts` service)
- **Blocks:** Sprint 3 (`StudentBibleScreen` links to this screen)
- **External:** Backend `/role-requests` endpoint accessible

---

## ✅ Acceptance Criteria
- [ ] All tasks above checked off
- [ ] `npx tsc --noEmit` passes
- [ ] Member taps "Apply" → request created → pending state shown without page reload
- [ ] Re-opening screen while pending → still shows pending state (from API)
- [ ] `ROLE_REQUEST_PENDING` does not show an error toast

---

## 🧪 Verification
```bash
npx tsc --noEmit
npx expo start --lan --clear
```

Manual test on device:
- [ ] Sign in as `member` → navigate to `RoleRequest` → tap "Apply" → see pending state
- [ ] Kill and reopen app → still shows pending (fetched from API on mount)
- [ ] Sign in as approved student → `RoleRequest` shows success state

---

## 📝 Notes
- The "Go to Bible School" button on the approved state should call `onDone()` which the navigator can use to switch to the `bible` tab.
- `decisionNote` may be null for approvals — only show it when `status === 'rejected'`.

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

**Next:** [`sprint-03-ui-wiring-student-screens.md`](./sprint-03-ui-wiring-student-screens.md)
