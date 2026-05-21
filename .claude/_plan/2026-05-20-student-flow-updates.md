# Implementation Plan: Student Flow Updates — Profile, Learning, Enrollment & YouTube Viewing

**Spec:** [`.claude/_specs/010-student-flow-updates.md`](../_specs/010-student-flow-updates.md)
**Branch:** `feat/student-flow-updates`
**Created:** 2026-05-20
**Status:** 🟡 Draft
**Estimated effort:** 4–5 days

---

## 📋 Context

Replaces all mock data in the student screens with real TCCR API v2.3.0 calls. Covers
the full two-step Bible School path — member applies for student role, admin approves,
student browses/enrolls in course batches, watches YouTube-embedded lessons, tracks
progress, and manages profile/notifications.

- **Spec:** 010-student-flow-updates
- **API Reference:** §3 (Profile) · §5 (Role Requests) · §6 (Courses) · §7 (Batches) ·
  §9 (Subjects & Lessons) · §10 (Attachments) · §11 (Enrollments) · §12 (Progress) · §16 (Notifications)
- **Replaces mock:** `COURSES`, `LESSON` from `data/mock.ts`; `SAMPLE_BUILDER_COURSE`
  fallback; `notificationsStore` mock items; `profiles.student` stats

---

## 🎯 Design Decisions

| # | Decision | Rationale | Affects |
|---|----------|-----------|---------|
| 1 | Fetch enrollment + progress per-screen (no new global store) | Consistent with existing pattern; avoids premature cache complexity | All student screens |
| 2 | `batchId` carried through navigation params from `BatchSelectScreen` → all progress calls | Progress API requires `batchId` on every call (v2 enrollment is batch-scoped) | `BatchSelectScreen`, `StudentSubjectScreen`, `LessonPlayerScreen` |
| 3 | `POST /progress/subjects/:id/access` is fire-and-forget — never `await`, never show error | Matches CLAUDE.md pattern for `updateLastAccessed` | `LessonPlayerScreen`, `StudentSubjectScreen` |
| 4 | YouTube video rendered via `react-native-youtube-iframe` (already in Expo Go compatible packages) — fall back to `WebView` if unavailable | `youtubeVideoId` is 11-char ID from API; IFrame Player needed per spec FR-LRN-001 | `LessonPlayerScreen` |
| 5 | Role request screen is a new shared screen, reachable from `StudentBibleScreen` (member path) and `ProfileScreen` | Members and not-yet-approved students both need this path | `RoleRequestScreen`, `StudentBibleScreen`, `ProfileScreen` |
| 6 | Notifications replace `notificationsStore` for student audience only; keep store for admin notifications until that sprint | Minimises blast radius | `NotificationsScreen`, `notificationsStore` |
| 7 | Response shape guard on all list endpoints (`Array.isArray(raw) ? raw : raw?.items ?? []`) | Backend may return plain array or paginated wrapper; already proven pattern from cell groups | All service files |
| 8 | `GET /me` refreshed on `ProfileScreen` mount to pick up latest phone/photo/language | Profile changes from `EditProfileScreen` may not reflect until re-fetch | `ProfileScreen` |

---

## 🚀 Implementation Steps

### Phase 1: Service Layer (`src/services/`)

#### 1a — Role Requests (`roleRequests.ts` — new file)
- [ ] `requestStudentRole()` → `POST /role-requests` with `{ requestedRole: "student" }`
- [ ] `getMyRoleRequests()` → `GET /role-requests/mine`
- [ ] Types: `RoleRequest { id, requestedRole, status, decidedAt, decisionByName, decisionNote, createdAt }`
- [ ] Error codes: `ROLE_REQUEST_PENDING`

#### 1b — Courses (`courses.ts` — verify/update)
- [ ] Confirm `listCourses(params)` → `GET /courses` returns `{ items[], nextCursor, total }` or plain array; add shape guard
- [ ] Confirm `getCourse(id)` → `GET /courses/:id` returns semesters embedded

#### 1c — Batches (`batches.ts` — new or extend `courses.ts`)
- [ ] `listBatches(courseId, params)` → `GET /courses/:id/batches?state=open&limit=20`
- [ ] `getBatch(batchId)` → `GET /batches/:id`
- [ ] Types: `Batch { id, courseId, name, intakeStart, intakeEnd, capacity, state }`
- [ ] Error codes: `BATCH_NOT_FOUND`, `BATCH_CLOSED`

#### 1d — Subjects & Lessons (`lessons.ts` — verify/update)
- [ ] `listSubjects(semesterId)` → `GET /semesters/:id/subjects` — returns plain array
- [ ] `listLessons(subjectId)` → `GET /subjects/:id/lessons` — returns plain array
- [ ] Confirm `youtubeVideoId` field present in lesson response
- [ ] Error codes: `SEMESTER_DISABLED`, `FORBIDDEN`

#### 1e — Attachments (`attachments.ts` — verify/update)
- [ ] `getAttachmentDownloadUrl(attachmentId)` → `GET /attachments/:id/download-url`
- [ ] Returns `{ downloadUrl, expiresAt }` — open via `Linking.openURL(downloadUrl)`
- [ ] Error codes: `FORBIDDEN`, `ATTACHMENT_NOT_FOUND`

#### 1f — Enrollments (`enrollments.ts` or `studentEnrollments.ts` — verify/update)
- [ ] `listMyEnrollments()` → `GET /enrollments/mine` — confirm `batchId`, `batchName` in response
- [ ] `enrollInCourse(courseId, batchId)` → `POST /enrollments`
- [ ] `withdrawEnrollment(enrollmentId)` → `POST /enrollments/:id/withdraw`
- [ ] Error codes: `ALREADY_ENROLLED`, `ENROLLMENT_PENDING`, `COOLOFF_ACTIVE`, `BATCH_CLOSED`, `INVALID_STATE`

#### 1g — Progress (`progress.ts` — verify/update)
- [ ] `markSubjectComplete(subjectId, ctx)` → `POST /progress/subjects/:id/complete` with `{ courseId, semesterId, batchId }`
- [ ] `updateLastAccessed(subjectId, ctx)` → `POST /progress/subjects/:id/access` — fire-and-forget
- [ ] `getCourseProgress(courseId)` → `GET /me/progress/courses/:courseId`
- [ ] Confirm `batchId` is included in all progress call bodies
- [ ] Error codes: `SEMESTER_DISABLED`

#### 1h — Notifications (`notifications.ts` — new file)
- [ ] `listMyNotifications(params)` → `GET /me/notifications?limit=20`
- [ ] `markNotificationRead(id)` → `POST /me/notifications/:id/read`
- [ ] `markAllNotificationsRead()` → `POST /me/notifications/read-all`
- [ ] Types: `Notification { id, templateKey, title, body, readAt, createdAt }` + `unreadCount`

---

### Phase 2: New Screen — `RoleRequestScreen`

**File:** `src/screens/student/RoleRequestScreen.tsx`

- [ ] State: `status: 'idle' | 'pending' | 'approved' | 'rejected'`, `loading`, `submitting`
- [ ] On mount: `getMyRoleRequests()` → check latest request status
- [ ] If no request: show "Apply for Bible School" CTA → `requestStudentRole()` → update status to `pending`
- [ ] If `pending`: show waiting state with approver-notified message
- [ ] If `approved`: show success + "Go to Bible School" button (navigates to bible tab)
- [ ] If `rejected`: show rejection note + option to re-apply
- [ ] Handle `ROLE_REQUEST_PENDING` → show pending state without re-submitting
- [ ] Add `DebugPanel` with tags `['roleRequests.mine', 'roleRequests.create']`
- [ ] Add to `StudentTabs` navigation stack as `RoleRequest` screen

---

### Phase 3: UI Wiring — Student Screens

#### 3a — `StudentHomeScreen`
- [ ] Remove `import { COURSES, LESSON } from '../../data/mock'`
- [ ] Load `listMyEnrollments()` → filter `status === 'approved'`
- [ ] Load `getCourseProgress(courseId)` for each approved enrollment via `Promise.allSettled`
- [ ] Show in-progress courses (those with `completionPercent > 0 && < 100`) in continue card
- [ ] Profile name/photo from `apiProfile` (already available; confirm no mock fallback)
- [ ] Show real `completionPercent` on course cards

#### 3b — `StudentBibleScreen`
- [ ] Remove `import { COURSES, LESSON } from '../../data/mock'`
- [ ] Check `role` from `appStore`: if `member` (not student), show role-request banner with CTA to `RoleRequestScreen`
- [ ] My Learning tab: `listMyEnrollments()` → split by status (`approved`, `pending`, `rejected`, `withdrawn`)
- [ ] Browse tab: `listCourses()` with pagination (already partly wired — verify shape)
- [ ] Resume card: use `lastAccessedSubjectId` from `getCourseProgress()` for the most recent in-progress course
- [ ] Remove hardcoded `LESSON.title` / `LESSON.number` from resume card

#### 3c — `MyLearningScreen`
- [ ] Verify `listMyEnrollments()` response shape matches v2.3 (`batchId`, `batchName` present)
- [ ] Show `batchName` on enrollment cards alongside course name
- [ ] `getCourseProgress(courseId)` for each approved enrollment — show `completionPercent` progress bar
- [ ] Withdraw button → `withdrawEnrollment(id)` with confirmation
- [ ] Remove "Search across your learning coming soon" stub or wire search

#### 3d — `StudentBrowseScreen`
- [ ] Confirm `listCourses()` pagination works end-to-end (cursor-based)
- [ ] Remove `toast.info('Advanced filters coming soon.')` or replace with actual filter (search by name at minimum)
- [ ] Add `DebugPanel` with tag `['courses.list']`

#### 3e — `CourseDetailScreen`
- [ ] Remove `SAMPLE_BUILDER_COURSE` fallback; always use `apiCourse?.semesters`
- [ ] Show real `description` from API (remove `LESSON.desc` fallback)
- [ ] Enrollment status check: `listMyEnrollments()` → find matching `courseId` → show correct CTA
  - No enrollment → "Enroll" → `BatchSelectScreen`
  - Pending → "Awaiting approval" badge
  - Approved → "Continue" / lesson player
  - Rejected/withdrawn → "Re-enroll"
- [ ] Remove `LESSON` mock import entirely

#### 3f — `BatchSelectScreen`
- [ ] `listBatches(courseId, { state: 'open' })` on mount
- [ ] Show batch cards: `name`, `intakeStart`–`intakeEnd`, `capacity` (if set)
- [ ] On "Confirm" → `enrollInCourse(courseId, batchId)` → handle all error codes:
  - `BATCH_CLOSED` → toast "This batch is closed"
  - `ENROLLMENT_PENDING` → navigate back with pending status shown
  - `ALREADY_ENROLLED` → navigate back
  - `COOLOFF_ACTIVE` → show cooloff message with remaining time
- [ ] Pass `batchId` back through navigation for future progress calls
- [ ] Add `DebugPanel` with tags `['batches.list', 'enrollments.create']`

#### 3g — `StudentSubjectScreen`
- [ ] `listSubjects(semesterId)` on mount (currently mock — check if already wired)
- [ ] Fire-and-forget `updateLastAccessed(subjectId, ctx)` on subject open
- [ ] "Mark complete" button → `markSubjectComplete(subjectId, ctx)` where `ctx = { courseId, semesterId, batchId }`
  - Optimistic update: mark completed locally, confirm from response
  - Error `SEMESTER_DISABLED` → inline banner "This semester has ended"
- [ ] Attachment rows: tap → `getAttachmentDownloadUrl(id)` → `Linking.openURL(downloadUrl)`
  - Loading spinner while fetching URL
  - Error `FORBIDDEN` → toast "Enroll to access attachments"
- [ ] Add `DebugPanel` with tags `['subjects.list', 'progress.complete', 'progress.access', 'attachments.downloadUrl']`

#### 3h — `LessonPlayerScreen`
- [ ] `listLessons(subjectId)` on mount — confirm already wired; verify `youtubeVideoId` field
- [ ] YouTube video: use `react-native-youtube-iframe` package
  - Check if already in `package.json`; if not, `npx expo install react-native-youtube-iframe`
  - Render `<YoutubePlayer height={220} videoId={lesson.youtubeVideoId} />`
  - Fallback: if `youtubeVideoId` is null, show placeholder "No video for this lesson"
- [ ] Fire-and-forget `updateLastAccessed(subjectId, ctx)` when lesson screen mounts
- [ ] Add `DebugPanel` with tag `['lessons.list']`

#### 3i — `ProfileScreen`
- [ ] Remove `profiles.student` stats (enrolled/hours/streak) from mock
- [ ] Refresh `GET /me` on mount via `apiFetch` directly or expose `getMyProfile()` in `profile.ts`
- [ ] Show real enrolled count from `listMyEnrollments()` (count `approved` enrollments)
- [ ] Remove streak/hours or show as static `—` until API supports it
- [ ] Notifications badge count from `GET /me/notifications?read=false` unreadCount
- [ ] "Certificates coming soon" stub stays (out of scope)

#### 3j — `NotificationsScreen` (student path)
- [ ] `listMyNotifications()` on mount
- [ ] Render list: `title`, `body`, `createdAt`, `readAt` (unread = highlighted)
- [ ] Tap item → `markNotificationRead(id)` → update local state
- [ ] "Mark all read" → `markAllNotificationsRead()` → refresh list
- [ ] Handle `unreadCount` to update tab badge
- [ ] Keep `notificationsStore` for admin audience (do not remove)
- [ ] Add `DebugPanel` with tags `['notifications.list', 'notifications.read', 'notifications.readAll']`

---

### Phase 4: Navigation Updates

- [ ] Add `RoleRequest` screen to `StudentTabs` Stack.Navigator
- [ ] `StudentBibleScreen` CTA for members navigates to `RoleRequest`
- [ ] `ProfileScreen` menu item "Bible School application" navigates to `RoleRequest`
- [ ] `BatchSelectScreen` passes `batchId` back after successful enrollment (navigate to `CourseDetail` with updated state)
- [ ] Ensure `subjectId`, `courseId`, `semesterId`, `batchId` all flow through from `CourseDetail` → `SubjectDetail` → `LessonPlayer`

---

### Phase 5: Edge Cases & Polish

- [ ] Empty states: no enrollments, no courses, no notifications, no batches available
- [ ] `SEMESTER_DISABLED` inline banner on subject screen (not a crash)
- [ ] `BATCH_CLOSED` on enroll — clear message, offer to browse other batches
- [ ] Network failure on any screen — toast + retry button where appropriate
- [ ] Dark mode: verify all new/changed screens use `useThemedStyles` / `useColors`
- [ ] Remove all remaining `toast.info('… coming soon')` stubs on student screens
- [ ] `npx tsc --noEmit` — fix any TypeScript errors introduced

---

### Phase 6: Manual Test on Device

- [ ] `npx expo start --lan --clear`
- [ ] Sign in as member → apply for student role → see pending status
- [ ] Sign in as student (approved) → browse courses → see catalog from real API
- [ ] Select course → pick open batch → tap "Enroll" → see pending enrollment in My Learning
- [ ] Approved enrollment: open course → open subject → YouTube video plays
- [ ] Tap "Mark complete" → progress bar updates
- [ ] Tap PDF attachment → opens in browser
- [ ] Open Notifications → real items load → tap marks read → "Mark all" works
- [ ] Profile screen → real name/photo/phone shown
- [ ] Sign out → sign back in → profile and enrollments reload correctly

---

## 📁 Key Files

| File | Change | Notes |
|------|--------|-------|
| `src/services/roleRequests.ts` | **new** | `POST /role-requests`, `GET /role-requests/mine` |
| `src/services/batches.ts` | **new** | `GET /courses/:id/batches`, `GET /batches/:id` |
| `src/services/notifications.ts` | **new** | `GET /me/notifications`, mark read/all |
| `src/services/courses.ts` | modified | Add shape guard; confirm semesters embedded |
| `src/services/enrollments.ts` / `studentEnrollments.ts` | modified | Confirm `batchId` in payload and response |
| `src/services/progress.ts` | modified | Add `batchId` to all call bodies; verify field names |
| `src/services/lessons.ts` | modified | Confirm `youtubeVideoId` field; shape guards |
| `src/services/attachments.ts` | modified | Add `getAttachmentDownloadUrl()` |
| `src/screens/student/RoleRequestScreen.tsx` | **new** | Member → student role request flow |
| `src/screens/student/StudentHomeScreen.tsx` | modified | Remove mock; real enrollments + progress |
| `src/screens/student/StudentBibleScreen.tsx` | modified | Remove mock; role-request banner; real tabs |
| `src/screens/student/MyLearningScreen.tsx` | modified | Verify v2.3 shape; add batchName; withdraw |
| `src/screens/student/StudentBrowseScreen.tsx` | modified | Remove coming-soon stub; verify pagination |
| `src/screens/student/CourseDetailScreen.tsx` | modified | Remove SAMPLE_BUILDER_COURSE; real enroll CTA |
| `src/screens/student/BatchSelectScreen.tsx` | modified | Real batch list; all error codes handled |
| `src/screens/student/StudentSubjectScreen.tsx` | modified | Progress, mark-complete, attachment download |
| `src/screens/student/LessonPlayerScreen.tsx` | modified | YouTube IFrame; fire-and-forget access |
| `src/screens/student/ProfileScreen.tsx` | modified | Real data; remove mock stats |
| `src/screens/student/NotificationsScreen.tsx` | modified | Real notifications API |
| `src/navigation/StudentTabs.tsx` | modified | Add RoleRequest screen; batchId nav params |
| `src/data/mock.ts` | unchanged | Keep — still used by admin/other screens |

---

## 🧪 Manual Test Plan

- [ ] Start Metro: `npx expo start --lan --clear`
- [ ] Run on Android via Expo Go
- [ ] **Happy path — member → student:**
  - Sign in as member → open Bible School tab → see role-request prompt → apply → see pending
- [ ] **Happy path — student enrollment:**
  - Sign in as student → browse courses → open course → pick batch → enroll → see pending in My Learning
- [ ] **Happy path — learning:**
  - Approved enrollment → open subject → YouTube plays → mark complete → progress updates
- [ ] **Error paths:**
  - Enroll when batch closed → `BATCH_CLOSED` toast
  - Enroll when already enrolled → correct state shown
  - Open subject in ended semester → `SEMESTER_DISABLED` banner
  - Tap attachment when not enrolled → `FORBIDDEN` toast
- [ ] Toggle dark mode mid-flow
- [ ] Background → foreground the app (in-progress state survives)

---

## ✅ Verification Checklist

- [ ] `npx tsc --noEmit` passes (zero errors)
- [ ] No `console.error` introduced
- [ ] No leftover `toast.info('… coming soon')` on any student screen
- [ ] `COURSES` / `LESSON` / `SAMPLE_BUILDER_COURSE` mock imports removed from student screens
- [ ] Loading + error UI states present on every modified screen
- [ ] `batchId` correctly threaded through all progress API calls
- [ ] YouTube player renders video or shows "no video" placeholder
- [ ] Attachment signed URL opens in device browser
- [ ] All phases completed
- [ ] Spec `010-student-flow-updates.md` status updated to `shipped`
- [ ] PR description references this spec

---

## 📝 Progress Tracking

**Status legend:**
- 🟡 Draft — Planning stage
- 🔵 In Progress — Implementation started
- 🟢 Complete — All phases done
- 🔴 Blocked — Waiting on dependency

**Current Phase:** Phase 1
**Completion:** 0 / 6 phases

---

## 📌 Notes

- `react-native-youtube-iframe` — check if already in `package.json` before installing.
  If not present: `npx expo install react-native-youtube-iframe` (Expo Go compatible).
- Progress calls all require `batchId` (v2 change from v1). Pass it through navigation
  params from `BatchSelectScreen` all the way through to `LessonPlayerScreen`.
- `notificationsStore` keeps serving admin screens — only replace the student audience
  fetch in `NotificationsScreen`.
- Streak and hours have no API backing — remove from `ProfileScreen` or display `—`.
- Backend base URL in this project is `EXPO_PUBLIC_API_BASE_URL` (currently pointing to
  `cms.api.bethelnet.au`). API reference shows `api.tccr.lk` — confirm with team which
  is the active staging host before testing.
