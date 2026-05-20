# Sprint 3: UI Wiring — Student Screens

**Plan:** [`.claude/_plan/2026-05-20-student-flow-updates.md`](../../_plan/2026-05-20-student-flow-updates.md)
**Spec:** [`.claude/_specs/010-student-flow-updates.md`](../../_specs/010-student-flow-updates.md)
**Branch:** `feat/student-flow-updates`
**Status:** 🟢 Complete
**Estimated:** 6 h · **Actual:** 2 h
**Started:** 2026-05-20 · **Completed:** 2026-05-20

---

## 🎯 Sprint Goal
Remove all mock data imports from student screens and wire each screen to its real API endpoint — covering Home, Bible School, My Learning, Browse, Course Detail, Batch Select, Subject, Lesson Player, Profile, and Notifications.

---

## 📋 Tasks

### 3a — `StudentHomeScreen`
- [ ] Remove `import { COURSES, LESSON } from '../../data/mock'`
- [ ] On mount: `listMyEnrollments()` → filter `status === 'approved'` → get `courseId` list
- [ ] `Promise.allSettled(approved.map(e => getCourseProgress(e.courseId)))` for progress %
- [ ] Show in-progress courses (0 < `completionPercent` < 100) in continue card
- [ ] Show all approved courses in "My Courses" list with `completionPercent`
- [ ] Profile name/photo from `apiProfile` — no mock fallback

### 3b — `StudentBibleScreen`
- [ ] Remove `import { COURSES, LESSON } from '../../data/mock'`
- [ ] Read `role` from `appStore`; if `'member'` show role-request banner with CTA → `RoleRequest` screen
- [ ] My Learning tab: `listMyEnrollments()` → split by `status`
  - `approved` → in-progress / done sections
  - `pending` → awaiting approval section
  - `rejected` / `withdrawn` → archived section
- [ ] Browse tab: `listCourses()` paginated — verify existing call works
- [ ] Resume card: fetch `getCourseProgress` for most-recently-accessed course → use `lastAccessedSubjectId`
- [ ] Remove hardcoded `LESSON.title` and `LESSON.number` from resume card
- [ ] Add `DebugPanel` tags `['courses.list', 'enrollments.mine']`

### 3c — `MyLearningScreen`
- [ ] Verify `listMyEnrollments()` returns `batchId` / `batchName` (v2.3 shape)
- [ ] Show `batchName` on enrollment card alongside course name
- [ ] `getCourseProgress(courseId)` per approved enrollment → progress bar with `completionPercent`
- [ ] "Withdraw" button → `withdrawEnrollment(id)` with `Alert.alert` confirmation
  - Handle `INVALID_STATE` → toast "Cannot withdraw at this stage"
- [ ] Remove "Search coming soon" stub or wire basic `search` param to `listMyEnrollments`

### 3d — `StudentBrowseScreen`
- [ ] Confirm `listCourses({ search: query })` pagination works end-to-end (cursor-based load more)
- [ ] Remove `toast.info('Advanced filters coming soon.')` — hide filter button or wire search-by-name
- [ ] Add `DebugPanel` tag `['courses.list']`

### 3e — `CourseDetailScreen`
- [ ] Remove `import { LESSON, SAMPLE_BUILDER_COURSE } from '../../data/mock'`
- [ ] Always use `apiCourse?.semesters` — remove `SAMPLE_BUILDER_COURSE` fallback
- [ ] Remove `LESSON.desc` from description fallback — use empty string
- [ ] Enrollment CTA logic (call `listMyEnrollments()` on mount, find matching `courseId`):
  - No enrollment → show "Enroll" button → navigate to `BatchSelect`
  - `pending` → show "Awaiting approval" badge (no button)
  - `approved` → show "Continue" / open lesson player
  - `rejected` / `withdrawn` → show "Re-enroll" button
- [ ] Add `DebugPanel` tags `['courses.getById', 'enrollments.mine']`

### 3f — `BatchSelectScreen`
- [ ] `listBatches(courseId, { state: 'open' })` on mount
- [ ] Show loading spinner while fetching; empty state "No open batches available"
- [ ] Batch card: `name`, `intakeStart`–`intakeEnd`, `capacity ?? 'Unlimited'`
- [ ] "Confirm enroll" → `enrollInCourse(courseId, batchId)`:
  - Success → toast "Enrolled! Awaiting admin approval." → navigate back to `CourseDetail`
  - `BATCH_CLOSED` → toast "This batch is no longer accepting enrollment"
  - `ENROLLMENT_PENDING` → toast "You have a pending enrollment" → navigate back
  - `ALREADY_ENROLLED` → navigate back
  - `COOLOFF_ACTIVE` → show "Please wait before re-enrolling" with remaining time
- [ ] Add `DebugPanel` tags `['batches.list', 'enrollments.create']`

### 3g — `StudentSubjectScreen`
- [ ] Fire-and-forget `updateLastAccessed(subjectId, { courseId, semesterId, batchId })` on mount — never `await`
- [ ] "Mark complete" button → `markSubjectComplete(subjectId, { courseId, semesterId, batchId })`
  - Optimistic update: set local `completed = true` → confirm on success response
  - `SEMESTER_DISABLED` → show inline amber banner "This semester has ended"
- [ ] Attachment rows: tap → `getAttachmentDownloadUrl(id)` → `Linking.openURL(downloadUrl)`
  - Show activity indicator while fetching URL (per-attachment loading state)
  - `FORBIDDEN` → toast "Enroll to access attachments"
  - `ATTACHMENT_NOT_FOUND` → toast error
- [ ] Add `DebugPanel` tags `['progress.complete', 'progress.access', 'attachments.downloadUrl']`

### 3h — `LessonPlayerScreen`
- [ ] Confirm `listLessons(subjectId)` already wired; verify `youtubeVideoId` field in response
- [ ] Check `react-native-youtube-iframe` in `package.json`; if absent run `npx expo install react-native-youtube-iframe`
- [ ] Render `<YoutubePlayer height={220} videoId={lesson.youtubeVideoId} />` when `youtubeVideoId` is set
- [ ] If `youtubeVideoId` is null/empty → show placeholder view "No video for this lesson"
- [ ] Fire-and-forget `updateLastAccessed(subjectId, ctx)` on lesson screen mount
- [ ] Add `DebugPanel` tag `['lessons.list']`

### 3i — `ProfileScreen`
- [ ] Remove `profiles.student` stats from mock store
- [ ] On mount: re-fetch `GET /me` to refresh `phone`, `photo`, `language`
- [ ] Enrolled count: `listMyEnrollments()` → count `status === 'approved'`
- [ ] Remove `hours` and `streak` stats or show `—` (no API backing)
- [ ] Notifications unread badge: `listMyNotifications({ read: false })` → use `unreadCount`

### 3j — `NotificationsScreen` (student path)
- [ ] `listMyNotifications()` on mount
- [ ] Render list: `title`, `body`, `createdAt`, highlight unread (`readAt === null`)
- [ ] Tap item → `markNotificationRead(id)` → update local `readAt` in list
- [ ] "Mark all read" button → `markAllNotificationsRead()` → refresh list
- [ ] Keep `notificationsStore` for admin audience (do not modify)
- [ ] Add `DebugPanel` tags `['notifications.list', 'notifications.read', 'notifications.readAll']`

---

## 📁 Files to Touch

**New:** none (screen files already exist)

**Modified:**
- `src/screens/student/StudentHomeScreen.tsx`
- `src/screens/student/StudentBibleScreen.tsx`
- `src/screens/student/MyLearningScreen.tsx`
- `src/screens/student/StudentBrowseScreen.tsx`
- `src/screens/student/CourseDetailScreen.tsx`
- `src/screens/student/BatchSelectScreen.tsx`
- `src/screens/student/StudentSubjectScreen.tsx`
- `src/screens/student/LessonPlayerScreen.tsx`
- `src/screens/student/ProfileScreen.tsx`
- `src/screens/student/NotificationsScreen.tsx`

**Deleted:** no files deleted — mock data imports removed from within files

---

## 🔗 Dependencies
- **Requires:** Sprint 1 (all service functions) · Sprint 2 (`RoleRequestScreen` navigable)
- **Blocks:** Sprint 4 (navigation params must be in place for batchId threading)
- **External:** Backend running; approved student account for full happy-path testing

---

## ✅ Acceptance Criteria
- [ ] All tasks above checked off
- [ ] `npx tsc --noEmit` passes
- [ ] No `import.*data/mock` remaining in any student screen
- [ ] No `SAMPLE_BUILDER_COURSE` reference in student screens
- [ ] YouTube player renders on `LessonPlayerScreen` when lesson has `youtubeVideoId`
- [ ] Attachment download URL fetched and opened in browser

---

## 🧪 Verification
```bash
npx tsc --noEmit
npx expo start --lan --clear
```

Manual test on device:
- [ ] Browse courses → real data from API
- [ ] Open course → real semesters/subjects shown
- [ ] Enroll in open batch → pending status appears in My Learning
- [ ] Open subject with video → YouTube plays in-app
- [ ] Tap PDF attachment → browser opens with signed URL
- [ ] Notifications → real items, tap marks read

---

## 📝 Notes
- `batchId` must come from the enrollment record when navigating into subject/lesson screens. It is NOT available from the course/semester/subject API — it lives only on the Enrollment object.
- `updateLastAccessed` must never be awaited — wrap in a bare `try/catch` or just call without handling.
- `react-native-youtube-iframe` is Expo Go compatible (no native modules).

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

**Next:** [`sprint-04-navigation-updates.md`](./sprint-04-navigation-updates.md)
