# Sprint 6: Manual Test on Device

**Plan:** [`.claude/_plan/2026-05-20-student-flow-updates.md`](../../_plan/2026-05-20-student-flow-updates.md)
**Spec:** [`.claude/_specs/010-student-flow-updates.md`](../../_specs/010-student-flow-updates.md)
**Branch:** `feat/student-flow-updates`
**Status:** 🔵 In Progress
**Estimated:** 2 h · **Actual:** ___
**Started:** 2026-05-20 · **Completed:** ___

> ⚠️ Note: `react-native-youtube-iframe` not yet verified in Expo Go SDK 54. Check before testing LessonPlayerScreen.

---

## 🎯 Sprint Goal
End-to-end manual testing of the full student flow on a physical Android device via Expo Go — covering every happy path and the key error paths defined in the spec.

---

## 📋 Pre-flight
- [ ] `npx tsc --noEmit` passes with zero errors
- [ ] Metro started: `npx expo start --lan --clear`
- [ ] Backend API running and accessible from device
- [ ] Physical Android device with Expo Go connected
- [ ] Test accounts ready:
  - `member` account (no student role yet)
  - `student` account (approved student role, ≥ 1 approved course enrollment)
  - `student` account with a pending enrollment

---

## 🧪 Test Suite

### 1. Member → Role Request Flow
- [ ] Sign in as `member` → open Bible School tab → see role-request banner
- [ ] Tap "Apply for Bible School" → confirm request sent → see pending state
- [ ] Kill and reopen app → Bible School tab still shows pending state (loaded from API)
- [ ] **Error:** tap "Apply" again → no duplicate request, no crash (`ROLE_REQUEST_PENDING` handled)

### 2. Course Browse (Student)
- [ ] Sign in as `student` → Bible School → Browse tab → real courses load
- [ ] Scroll to bottom → pagination loads more courses (if > 20)
- [ ] Search for a course name → results filter correctly

### 3. Course Detail & Enrollment
- [ ] Tap a course → real semesters/subjects shown (no mock fallback)
- [ ] Course with no enrollment → "Enroll" button visible
- [ ] Tap "Enroll" → `BatchSelectScreen` opens with real open batches
- [ ] Select a batch → tap "Confirm" → toast "Enrolled! Awaiting approval"
- [ ] Navigate back → course shows "Awaiting approval" badge
- [ ] **Error:** try enrolling in a closed batch → `BATCH_CLOSED` toast

### 4. My Learning
- [ ] Open My Learning tab → approved enrollments listed with progress %
- [ ] Pending enrollment shown in awaiting section
- [ ] Tap "Withdraw" on pending enrollment → confirmation → enrollment removed
- [ ] **Error:** withdraw approved enrollment (if not possible) → `INVALID_STATE` toast

### 5. Subject & Progress
- [ ] Tap approved course → open a subject → subject opens (DebugPanel shows `progress.access` call)
- [ ] DebugPanel: confirm `batchId` in request body for access call
- [ ] Tap "Mark complete" → progress bar updates → DebugPanel shows `progress.complete` call
- [ ] Return to My Learning → completion % updated for that course

### 6. YouTube Lesson
- [ ] Open a lesson with a YouTube video → video player renders in-app
- [ ] Video plays without leaving the app
- [ ] Lesson with no video → placeholder shown (not blank/crashed)

### 7. Attachment Download
- [ ] Open a subject with a PDF attachment → tap attachment row
- [ ] Loading indicator shows while fetching URL
- [ ] Browser opens with signed URL → PDF loads
- [ ] **Error:** attempt download without enrollment → `FORBIDDEN` toast

### 8. Notifications
- [ ] Open Notifications tab → real items load
- [ ] Tap a notification → `readAt` set; item no longer highlighted
- [ ] Tap "Mark all read" → all items marked
- [ ] Open app fresh → unread badge on tab reflects API `unreadCount`

### 9. Profile
- [ ] Profile tab → real name, email, photo from `GET /me`
- [ ] Enrolled count reflects actual approved enrollments
- [ ] Streak/hours show `—` (or are removed)
- [ ] Edit profile → change phone → save → phone shows on profile screen

### 10. Dark Mode
- [ ] Switch device to dark mode
- [ ] Visit `RoleRequestScreen`, `BatchSelectScreen`, `StudentSubjectScreen` — all text legible

### 11. Regression — Existing Student Flows
- [ ] Sign out → returns to Language picker
- [ ] Sign back in as student → all data reloads
- [ ] Cell Groups tab → member cells still work (unchanged)

---

## 📁 Files to Touch
No code changes expected. Bug-fix only if issues found.

---

## 🔗 Dependencies
- **Requires:** Sprints 1–5 all complete
- **Blocks:** nothing — this is the final sprint before PR
- **External:** Backend running, physical device, Expo Go, approved test accounts

---

## ✅ Acceptance Criteria
- [ ] All test cases above passed with no failures
- [ ] `npx tsc --noEmit` passes
- [ ] No `console.error` or unhandled rejections in Metro during test run
- [ ] All bugs found during testing fixed and re-tested
- [ ] Spec `010-student-flow-updates.md` status updated to `shipped`
- [ ] Plan `2026-05-20-student-flow-updates.md` status updated to 🟢 Complete
- [ ] PR opened: `feat/student-flow-updates` → `development`

---

## 🐛 Issues Encountered

| Issue | Screen / Flow | Resolution | Time lost |
|-------|---------------|------------|-----------|
|       |               |            |           |

---

## 📊 Retrospective
- **What went well:**
- **What could improve:**
- **Action items for next feature:**

---

**This is the final sprint.** When all checks pass:
1. Update `.claude/_specs/010-student-flow-updates.md` → `**Status:** shipped`
2. Update `.claude/_plan/2026-05-20-student-flow-updates.md` → `**Status:** 🟢 Complete`
3. `git add .` → `git commit -m "feat(student): wire full student flow to TCCR API v2.3"`
4. Open PR: `feat/student-flow-updates` → `development`
