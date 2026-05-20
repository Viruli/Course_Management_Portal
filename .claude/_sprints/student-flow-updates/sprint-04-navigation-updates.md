# Sprint 4: Navigation Updates

**Plan:** [`.claude/_plan/2026-05-20-student-flow-updates.md`](../../_plan/2026-05-20-student-flow-updates.md)
**Spec:** [`.claude/_specs/010-student-flow-updates.md`](../../_specs/010-student-flow-updates.md)
**Branch:** `feat/student-flow-updates`
**Status:** 🟢 Complete
**Estimated:** 1.5 h · **Actual:** 0.5 h
**Started:** 2026-05-20 · **Completed:** 2026-05-20

---

## 🎯 Sprint Goal
Thread `batchId`, `semesterId`, and `courseId` through all navigation params from enrollment → subject → lesson, and add `RoleRequestScreen` to the navigator.

---

## 📋 Tasks

- [ ] `StudentTabs.tsx` — confirm `RoleRequest` Stack.Screen added (done in Sprint 2)
- [ ] `StudentBibleScreen` → `RoleRequest` navigation for member CTA
- [ ] `ProfileScreen` → `RoleRequest` navigation (optional "Bible School status" menu item)
- [ ] `CourseDetailScreen` → `BatchSelect` navigation: pass `courseId` and `courseTitle`
- [ ] `BatchSelectScreen` → on successful enroll, navigate back to `CourseDetail` with updated enrollment state
- [ ] `CourseDetailScreen` → `SubjectDetail` navigation: pass `subjectId`, `semesterId`, `courseId`, `batchId`
  - `batchId` sourced from the approved enrollment for this course
- [ ] `StudentSubjectScreen` → `LessonPlayer` navigation: pass `subjectId`, `courseId`, `semesterId`, `batchId`
- [ ] `LessonPlayerScreen`: consume `batchId` from route params in every progress API call
- [ ] Verify all `navigation.navigate` calls pass typed `route.params` — no `as any` where possible

---

## 📁 Files to Touch

**New:** none

**Modified:**
- `src/navigation/StudentTabs.tsx` — param types for all screens; RoleRequest route
- `src/screens/student/StudentBibleScreen.tsx` — navigate to RoleRequest
- `src/screens/student/ProfileScreen.tsx` — navigate to RoleRequest
- `src/screens/student/CourseDetailScreen.tsx` — pass batchId to SubjectDetail
- `src/screens/student/StudentSubjectScreen.tsx` — pass batchId to LessonPlayer
- `src/screens/student/LessonPlayerScreen.tsx` — consume batchId from params

**Deleted:** none

---

## 🔗 Dependencies
- **Requires:** Sprint 2 (RoleRequest screen) · Sprint 3 (all screens wired)
- **Blocks:** Sprint 5 (edge cases depend on correct params flowing)
- **External:** none

---

## ✅ Acceptance Criteria
- [ ] All tasks above checked off
- [ ] `npx tsc --noEmit` passes
- [ ] `batchId` present in every `POST /progress/subjects/:id/complete` and `/access` request body (visible in DebugPanel)
- [ ] `RoleRequest` screen navigable from Bible School tab for `member` role
- [ ] No TypeScript errors on route param access

---

## 🧪 Verification
```bash
npx tsc --noEmit
```

Manual test on device:
- [ ] Open subject → DebugPanel shows `batchId` in progress access call body
- [ ] Mark subject complete → DebugPanel shows `batchId` in complete call body
- [ ] Member taps "Apply for Bible School" CTA → `RoleRequest` screen opens

---

## 📝 Notes
- `batchId` is NOT in the course/semester/subject API responses — it lives only on the `Enrollment` object from `GET /enrollments/mine`. The approved enrollment for the current course must be looked up before navigating into subject screens.
- Consider storing `batchId` in navigation params at the `CourseDetail` level so it flows automatically to sub-screens.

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

**Next:** [`sprint-05-edge-cases-polish.md`](./sprint-05-edge-cases-polish.md)
