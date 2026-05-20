# Sprint 1: Service Layer

**Plan:** [`.claude/_plan/2026-05-20-student-flow-updates.md`](../../_plan/2026-05-20-student-flow-updates.md)
**Spec:** [`.claude/_specs/010-student-flow-updates.md`](../../_specs/010-student-flow-updates.md)
**Branch:** `feat/student-flow-updates`
**Status:** 🟢 Complete
**Estimated:** 3 h · **Actual:** 1 h
**Started:** 2026-05-20 · **Completed:** 2026-05-20

---

## 🎯 Sprint Goal
Create three new service files (`roleRequests.ts`, `batches.ts`, `notifications.ts`) and verify/update five existing service files so all student API calls use the correct v2.3 endpoint shapes.

---

## 📋 Tasks

### 1a — `src/services/roleRequests.ts` (new)
- [ ] `requestStudentRole()` → `POST /role-requests` body `{ requestedRole: "student" }`
- [ ] `getMyRoleRequests()` → `GET /role-requests/mine`
- [ ] Types: `RoleRequest { id, requestedRole, status, decidedAt, decisionByName, decisionNote, createdAt }`
- [ ] Tag: `roleRequests.create`, `roleRequests.mine`
- [ ] Handle error code `ROLE_REQUEST_PENDING`

### 1b — `src/services/batches.ts` (new)
- [ ] `listBatches(courseId, params?)` → `GET /courses/:id/batches?state=open&limit=20`
- [ ] `getBatch(batchId)` → `GET /batches/:id`
- [ ] Types: `Batch { id, courseId, name, intakeStart, intakeEnd, capacity, state }`
- [ ] Tags: `batches.list`, `batches.getById`
- [ ] Error codes: `BATCH_NOT_FOUND`

### 1c — `src/services/notifications.ts` (new)
- [ ] `listMyNotifications(params?)` → `GET /me/notifications?limit=20`
- [ ] `markNotificationRead(id)` → `POST /me/notifications/:id/read`
- [ ] `markAllNotificationsRead()` → `POST /me/notifications/read-all`
- [ ] Types: `AppNotification { id, templateKey, title, body, readAt, createdAt }`, paginated wrapper includes `unreadCount`
- [ ] Tags: `notifications.list`, `notifications.read`, `notifications.readAll`

### 1d — `src/services/courses.ts` (verify/update)
- [ ] Confirm `listCourses()` response shape guard: `Array.isArray(raw) ? raw : (raw?.items ?? [])`
- [ ] Confirm `getCourse(id)` returns semesters embedded in response
- [ ] Add debug tags if missing: `courses.list`, `courses.getById`

### 1e — `src/services/enrollments.ts` or `studentEnrollments.ts` (verify/update)
- [ ] Confirm `listMyEnrollments()` returns `batchId` and `batchName` per v2.3 shape
- [ ] Confirm `enrollInCourse(courseId, batchId)` sends correct body `{ courseId, batchId }`
- [ ] Confirm `withdrawEnrollment(enrollmentId)` hits `POST /enrollments/:id/withdraw`
- [ ] Add shape guard on list response
- [ ] Error codes present: `ALREADY_ENROLLED`, `ENROLLMENT_PENDING`, `COOLOFF_ACTIVE`, `BATCH_CLOSED`, `INVALID_STATE`

### 1f — `src/services/progress.ts` (verify/update)
- [ ] Confirm `markSubjectComplete(subjectId, ctx)` body includes `{ courseId, semesterId, batchId }`
- [ ] Confirm `updateLastAccessed(subjectId, ctx)` body includes `batchId`
- [ ] Confirm `getCourseProgress(courseId)` → `GET /me/progress/courses/:courseId`
- [ ] Error code: `SEMESTER_DISABLED`

### 1g — `src/services/lessons.ts` (verify/update)
- [ ] Confirm `listSubjects(semesterId)` → `GET /semesters/:id/subjects` — plain array response
- [ ] Confirm `listLessons(subjectId)` → `GET /subjects/:id/lessons` — plain array response
- [ ] Confirm `youtubeVideoId` field is in the Lesson type
- [ ] Error codes: `SEMESTER_DISABLED`, `FORBIDDEN`

### 1h — `src/services/attachments.ts` (verify/update)
- [ ] Add `getAttachmentDownloadUrl(attachmentId)` → `GET /attachments/:id/download-url`
- [ ] Returns `{ downloadUrl: string; expiresAt: string }`
- [ ] Tag: `attachments.downloadUrl`
- [ ] Error codes: `FORBIDDEN`, `ATTACHMENT_NOT_FOUND`

---

## 📁 Files to Touch

**New:**
- `src/services/roleRequests.ts`
- `src/services/batches.ts`
- `src/services/notifications.ts`

**Modified:**
- `src/services/courses.ts`
- `src/services/enrollments.ts` / `studentEnrollments.ts`
- `src/services/progress.ts`
- `src/services/lessons.ts`
- `src/services/attachments.ts`

**Deleted:** none

---

## 🔗 Dependencies
- **Requires:** none (first sprint)
- **Blocks:** Sprint 2, 3, 4 — all UI screens depend on these service functions
- **External:** Backend running and accessible; Firebase credentials in `.env`

---

## ✅ Acceptance Criteria
- [ ] All tasks above checked off
- [ ] `npx tsc --noEmit` passes with zero errors
- [ ] No new `console.error` introduced
- [ ] All three new service files exported and importable

---

## 🧪 Verification
```bash
npx tsc --noEmit
```

Manual smoke test (no UI yet — use DebugPanel in a later sprint or test via existing screens):
- [ ] Import new services in a temp screen; confirm no TypeScript errors
- [ ] Check `youtubeVideoId` field exists in lesson type via existing `LessonPlayerScreen`

---

## 📝 Notes
- `batchId` is new in v2.3 progress calls — every `markSubjectComplete` and `updateLastAccessed` body must include it. This is the most likely source of 400 errors if missed.
- `notifications.ts` type named `AppNotification` (not `Notification`) to avoid conflict with browser globals.
- Check whether `studentEnrollments.ts` or `enrollments.ts` is the active file for student calls — both may exist from earlier sprints.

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

**Next:** [`sprint-02-role-request-screen.md`](./sprint-02-role-request-screen.md)
