# Student Flow Updates — Profile, Learning, Enrollment & YouTube Viewing

**Spec ID:** 010-student-flow-updates
**Branch:** `feat/student-flow-updates`
**Status:** draft
**Created:** 2026-05-20

---

## Overview

Wire the full student experience to the real TCCR backend (API v2.3.0). A student
can request the student role, browse course batches, enroll, track progress, watch
YouTube-embedded lessons, download attachments, and view/edit their profile — all
against live API data. This spec replaces every mock data import in the student
screens and covers the two-step Bible School path: (1) role request approval, then
(2) course enrollment approval.

---

## User Stories

- As a **member**, I want to request the student role so I can access Bible School courses.
- As a **member**, I want to see the status of my role request so I know if I've been approved.
- As a **student**, I want to browse published courses and available batches so I can choose what to enroll in.
- As a **student**, I want to enroll in a course batch and see pending/approved status so I know when I can start.
- As a **student**, I want to watch YouTube-embedded video lessons directly in the app so I don't leave to a browser.
- As a **student**, I want to download PDF/DOCX attachments from subjects so I can study offline.
- As a **student**, I want my learning progress tracked (subject complete %) so I can see how far I've come.
- As a **student**, I want to view and edit my profile (name, phone, language, photo) using real account data.
- As a **student**, I want to see my in-app notifications and mark them read.

---

## API Contract

### §5 — Role Requests (Bible School application)

#### `POST /role-requests`
- **Auth:** Bearer — `member`
- **Request:** `{ "requestedRole": "student" }`
- **Success:** `201` → `{ id, requestedRole, status: "pending", createdAt }`
- **Errors:**
  - `ROLE_REQUEST_PENDING` (409) → show "You already have a pending request" message; suppress submit button

#### `GET /role-requests/mine`
- **Auth:** Bearer — `member`+
- **Success:** `200` paginated list with `status`, `decidedAt`, `decisionByName`, `decisionNote`
- Used to show approval/rejection banner on the Bible School tab for members who haven't been granted student role yet

---

### §6 — Courses

#### `GET /courses`
- **Auth:** Optional (public can browse published)
- **Params:** `search`, `limit`, `cursor`
- **Success:** `200` paginated — `id, name, description, coverImageUrl, status, semesterCount, batchCount`
- Used by `StudentBrowseScreen` catalog grid

#### `GET /courses/:id`
- **Auth:** Optional
- **Success:** `200` — full course with embedded `semesters[]` → `subjects[]`
- **Errors:**
  - `COURSE_NOT_FOUND` (404) → toast + navigate back
- Used by `CourseDetailScreen`

---

### §7 — Batches

#### `GET /courses/:id/batches`
- **Auth:** Bearer — any authenticated
- **Params:** `state` (`open` | `closed`), `limit`, `cursor`
- **Success:** `200` paginated — `id, name, intakeStart, intakeEnd, capacity, state`
- Used by `BatchSelectScreen` to list available (open) batches before enrollment

#### `GET /batches/:id`
- **Auth:** Bearer — any authenticated
- **Success:** `200` — single batch detail
- **Errors:** `BATCH_NOT_FOUND` (404)

---

### §9 — Subjects & Lessons

#### `GET /semesters/:id/subjects`
- **Auth:** Bearer — `student`+ (enrolled), `admin`+
- **Success:** `200` array — `id, name, description, order, imageUrls[], attachments[]`
- **Errors:**
  - `SEMESTER_DISABLED` (403) → show "This semester has ended" inline message
  - `FORBIDDEN` (403) → student not enrolled → prompt to enroll
- Used by `StudentSubjectScreen` and `CourseDetailScreen` curriculum view

#### `GET /subjects/:id/lessons`
- **Auth:** Bearer — `student`+ (enrolled), `admin`+
- **Success:** `200` plain array — `id, title, description, youtubeVideoId, attachmentIds[], order`
- `youtubeVideoId` is an 11-char ID; render via YouTube IFrame Player API in `LessonPlayerScreen`
- Used by `LessonPlayerScreen`

---

### §10 — Attachments

#### `GET /attachments/:id/download-url`
- **Auth:** Bearer — `student` (enrolled), `admin`+
- **Success:** `200` → `{ downloadUrl, expiresAt }` — signed URL valid 15 minutes
- **Errors:**
  - `FORBIDDEN` (403) → student not enrolled → toast "Enroll to access attachments"
  - `ATTACHMENT_NOT_FOUND` (404) → toast error
- Open URL in device browser (`Linking.openURL`) from `StudentSubjectScreen`

---

### §11 — Enrollments

#### `GET /enrollments/mine`
- **Auth:** Bearer — `student`+
- **Success:** `200` paginated — `id, courseId, courseName, batchId, batchName, status, enrolledAt`
- Statuses: `pending | approved | withdrawn | rejected`
- Used by `MyLearningScreen` and `StudentBibleScreen` My Learning tab

#### `POST /enrollments`
- **Auth:** Bearer — `student`+
- **Request:** `{ "courseId": "...", "batchId": "..." }`
- **Success:** `201` → enrollment with `status: "pending"`
- **Errors:**
  - `ALREADY_ENROLLED` (409) → show "You already have an enrollment for this course"
  - `ENROLLMENT_PENDING` (409) → show enrollment status card instead of enroll button
  - `COOLOFF_ACTIVE` (422) → show cooloff remaining time message
  - `BATCH_CLOSED` (422) → toast "This batch is no longer accepting enrollment"
- Called from `BatchSelectScreen` on confirm

#### `POST /enrollments/:id/withdraw`
- **Auth:** Bearer — `student` (own only)
- **Success:** `200` → enrollment with `status: "withdrawn"`
- **Errors:**
  - `INVALID_STATE` (409) → toast "Cannot withdraw at this stage"
- Called from `MyLearningScreen` or `CourseDetailScreen` action

---

### §12 — Progress

#### `POST /progress/subjects/:id/complete`
- **Auth:** Bearer — `student`+
- **Request:** `{ "courseId": "...", "semesterId": "...", "batchId": "..." }`
- **Success:** `200` — SubjectProgress with `status: "completed"`, `completedAt`
- Idempotent; already-completed returns existing record unchanged
- **Errors:**
  - `SEMESTER_DISABLED` (403) → toast "This semester has ended; progress cannot be recorded"
- Called from `StudentSubjectScreen` "Mark complete" action

#### `POST /progress/subjects/:id/access`
- **Auth:** Bearer — `student`+
- **Request:** `{ "courseId": "...", "semesterId": "...", "batchId": "..." }`
- **Success:** `200` — SubjectProgress (transitions `not_started` → `in_progress`)
- Fire-and-forget on every subject open; never await in UI, never show errors

#### `GET /me/progress/courses/:courseId`
- **Auth:** Bearer — `student`+
- **Success:** `200` → `{ completedCount, pendingCount, totalSubjects, completionPercent, lastAccessedSubjectId }`
- Used by `MyLearningScreen` progress bars and `StudentHomeScreen` continue card

---

### §3 — Profile

#### `GET /me`
- Already wired (auth flow). Refresh on profile screen mount to get latest `phone`, `preferredLanguage`, `profilePhotoUrl`.

#### `PATCH /me`
- Already wired (`EditProfileScreen`). Verify `phone` field saves correctly (known backend omission issue).

#### `POST /me/avatar`
- Already wired (`EditProfileScreen`). Verify photo shows on `ProfileScreen` after upload.

---

### §16 — Notifications

#### `GET /me/notifications`
- **Auth:** Bearer — any
- **Params:** `read` (true/false), `limit`, `cursor`
- **Success:** `200` paginated — `id, templateKey, title, body, readAt, createdAt`; includes `unreadCount`
- Replace mock `notificationsStore` data in `NotificationsScreen` for student audience

#### `POST /me/notifications/:id/read`
- **Auth:** Bearer — any
- **Success:** `200` — notification with `readAt` set
- Called on notification item tap

#### `POST /me/notifications/read-all`
- **Auth:** Bearer — any
- **Success:** `204`
- Called from "Mark all read" button

---

## Screens / Navigation

### Modified Screens

| Screen | Change |
|---|---|
| `StudentHomeScreen` | Remove `COURSES`/`LESSON` mock imports; load real in-progress courses from `GET /enrollments/mine` + `GET /me/progress/courses/:id`; real profile name/photo from `apiProfile` |
| `StudentBibleScreen` | Remove mock `COURSES`/`LESSON`; split tabs: My Learning (real enrollments), Browse (real catalog); role-request banner for members not yet approved as student |
| `MyLearningScreen` | Already partially wired; verify against v2.3 enrollment response shape (`batchId`, `batchName`) |
| `StudentBrowseScreen` | Verify real `GET /courses` pagination; remove "Advanced filters coming soon" stub |
| `CourseDetailScreen` | Remove `SAMPLE_BUILDER_COURSE` fallback; use `GET /courses/:id` semesters; enroll button triggers `BatchSelectScreen` |
| `BatchSelectScreen` | Wire `GET /courses/:id/batches` (filter `state=open`); `POST /enrollments`; handle all error codes |
| `StudentSubjectScreen` | Wire `GET /semesters/:id/subjects`; wire attachment download via signed URL; wire "Mark complete" to `POST /progress/subjects/:id/complete` |
| `LessonPlayerScreen` | Wire `GET /subjects/:id/lessons`; render `youtubeVideoId` via YouTube IFrame; fire `POST /progress/subjects/:id/access` on open |
| `ProfileScreen` | Replace mock stats (`enrolled`, `hours`, `streak`) with real progress data; real notifications badge count from API |
| `NotificationsScreen` | Replace `notificationsStore` mock items with real `GET /me/notifications`; wire mark-read and mark-all-read |

### New Screens

| Screen | Purpose |
|---|---|
| `RoleRequestScreen` | Member applies for student role (`POST /role-requests`); shows pending/approved/rejected status |

### Navigation Changes

- `StudentBibleScreen`: if user is `member` (not yet `student`), show role request prompt/banner instead of course content
- `RoleRequestScreen` reachable from `StudentBibleScreen` CTA and `ProfileScreen`

---

## State / Stores

- **`profileStore.apiProfile`** — already populated at sign-in; refresh on `ProfileScreen` mount via `GET /me`
- **`notificationsStore`** — currently mock-seeded; replace with API data; keep store shape or fetch directly in screen
- No new Zustand stores needed — progress and enrollment data fetched per-screen (existing pattern)
- `batchId` must be persisted through enrollment → progress calls; pass through navigation params

---

## UI States

- **Loading:** `ActivityIndicator` on initial screen load (courses, enrollments, lessons)
- **Empty:**
  - My Learning: "No courses yet — browse and enroll to get started"
  - Browse: "No courses available"
  - Notifications: "You're all caught up"
- **Error:**
  - Network/timeout → toast + retry button
  - `SEMESTER_DISABLED` → inline "This semester has ended" banner (not a crash)
  - `FORBIDDEN` (not enrolled) → inline "Enroll to access" prompt
- **Offline:** toast "No connection — showing last loaded content" where stale data is shown

---

## Functional Requirements

- [ ] Member can tap "Join Bible School" → `POST /role-requests` → see pending status
- [ ] Member sees approval/rejection notice from `GET /role-requests/mine`
- [ ] Student browses published courses via real `GET /courses` with pagination
- [ ] Student views course detail with real semesters/subjects from `GET /courses/:id`
- [ ] Student sees open batches via `GET /courses/:id/batches?state=open`
- [ ] Student enrolls via `POST /enrollments`; all error codes handled inline
- [ ] Student sees enrollments with status in My Learning tab
- [ ] Student can withdraw from a pending/approved enrollment
- [ ] Student opens a subject → `POST /progress/subjects/:id/access` fires (fire-and-forget)
- [ ] Student taps "Mark complete" → `POST /progress/subjects/:id/complete`; progress bar updates
- [ ] Course progress % shown in My Learning from `GET /me/progress/courses/:id`
- [ ] Lessons render YouTube video via IFrame Player using `youtubeVideoId`
- [ ] PDF/DOCX attachments open via signed URL from `GET /attachments/:id/download-url`
- [ ] Profile screen shows real name, email, photo, phone from `apiProfile`
- [ ] Notifications load from `GET /me/notifications`; tap marks read; "Mark all" works
- [ ] No `SAMPLE_BUILDER_COURSE`, `COURSES`, or `LESSON` mock imports remain in student screens

---

## Non-Functional Requirements

- [ ] **Performance** — lesson list and subject list render without jank; YouTube player loads within 3 s on LTE
- [ ] **Accessibility** — touch targets ≥ 44pt; dark mode; screen-reader labels on progress bars
- [ ] **Security** — signed download URL fetched fresh each time (15-min expiry); never cached
- [ ] **Offline behaviour** — toast on network failure; forms stay open; no data loss

---

## Acceptance Criteria

- [ ] Member taps "Apply for Bible School" → request created, pending banner shown
- [ ] Approved member (student role) sees full course catalog
- [ ] Student selects course → picks open batch → taps "Enroll" → sees pending enrollment in My Learning
- [ ] Approved enrollment → student opens subject → YouTube video plays in-app
- [ ] Student taps "Mark complete" → progress bar updates to reflect new %
- [ ] Student downloads a PDF attachment → file opens in device browser
- [ ] Notifications screen shows real items; tap marks read; unread badge updates
- [ ] Profile screen: real name/photo/phone from `GET /me`; edit saves correctly
- [ ] All student screens pass `npx tsc --noEmit`
- [ ] No `console.error` or unhandled rejections in Metro during any student flow

---

## Mock vs Real

| Mock removed | Replaced by |
|---|---|
| `COURSES` from `data/mock.ts` in `StudentHomeScreen` | `GET /enrollments/mine` + `GET /me/progress/courses/:id` |
| `COURSES` / `LESSON` in `StudentBibleScreen` | `GET /courses` + `GET /enrollments/mine` |
| `SAMPLE_BUILDER_COURSE.semesters` in `CourseDetailScreen` | `GET /courses/:id` → `semesters[]` |
| Hardcoded `defaultValue` in `BatchSelectScreen` | `GET /courses/:id/batches` |
| `notificationsStore` mock items for student audience | `GET /me/notifications` |
| `profiles.student` stats (enrolled/hours/streak) in `ProfileScreen` | `GET /me/progress/courses/:id` aggregates |

**Still mocked / out of scope:**
- Streak counter — no API endpoint; keep as static display or remove
- Hours counter — no API endpoint; remove or compute from progress count (?)
- Certificates tab — `toast.info('Certificates coming soon.')` — out of scope

---

## Out of Scope

- Admin enrollment approval flow (covered in `003-admin-queues.md`)
- Course builder / lesson editor (covered in `004-course-builder-api.md`)
- Cell group join request for students (separate feature)
- Push notification integration (requires custom dev client; Expo Go limitation)
- Offline draft progress queue (no local persistence layer yet)
- Certificate generation / download

---

## Definition of Done

- [ ] Spec doc updated (Status → shipped)
- [ ] All API calls wired through `src/services/` (`courses.ts`, `enrollments.ts`, `progress.ts`, `lessons.ts`, `attachments.ts`, `notifications.ts`)
- [ ] `RoleRequestScreen` created and navigable for members
- [ ] YouTube IFrame rendering tested on physical Android device
- [ ] Loading + error states implemented on every modified screen
- [ ] Empty / edge cases handled (no enrollments, semester disabled, batch closed)
- [ ] `npx tsc --noEmit` passes
- [ ] Manual test on phone via Expo Go — happy path for member → student → enroll → watch → complete
- [ ] No `console.error`, no leftover `toast.info('… coming soon')` on any student-role screen
- [ ] PR description references this spec

---

## References Used

- `CLAUDE.md`
- `.claude/Blueprint/TCCR_System_Blueprint.md` (v2.0.0)
- TCCR API Reference v2.3.0 — §3 (Profile), §5 (Role Requests), §6 (Courses),
  §7 (Batches), §9 (Subjects & Lessons), §10 (Attachments), §11 (Enrollments),
  §12 (Progress), §16 (Notifications)
