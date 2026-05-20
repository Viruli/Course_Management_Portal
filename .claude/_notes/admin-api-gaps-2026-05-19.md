# Admin API Integration Gap Analysis

**Date:** 2026-05-19
**API Reference:** v2.3.0 (`c:\Users\ushan\Downloads\Version_02__API_Reference.md`)
**Codebase branch surveyed:** `development` @ post-pull (18-commit fast-forward applied 2026-05-19)
**Companion spec:** `.claude/_specs/008-admin-roles-and-batches.md`

This note is a snapshot of which admin-touching endpoints from the API Reference v2.3.0 are wired in the mobile codebase and which are not. Sections that mention `admin` or `super_admin` in their **Roles** block are in scope; pure student/member endpoints are listed only when they sit next to admin work.

---

## Legend

- ✅ Integrated and called from at least one screen
- ⚠️ Partially integrated — endpoint exists in `src/services/` but wrong URL, missing fields, or not yet called from UI
- ❌ Not integrated — no service function exists

---

## Already integrated (no action needed)

| § | Endpoint | Service | Notes |
|---|---|---|---|
| 2.1 | `POST /auth/register` | `auth.ts:registerStudent` | ✅ |
| 2.4 | `POST /auth/logout` | `auth.ts:logoutUser` | ✅ |
| 2.5 | `POST /auth/password-reset` | `auth.ts:resetPassword` | ✅ |
| 2.7 | `POST /auth/track-failure` | `auth.ts:trackLoginFailure` | ✅ |
| 3.1 | `GET /me` | `auth.ts` (inline in `loginUser`) | ✅ |
| 3.2 | `PATCH /me` | `profile.ts` | ✅ |
| 3.3 | `POST /me/change-password` | `profile.ts` | ✅ |
| 4.1 | `GET /users` | `userManagement.ts:listUsers` | ✅ |
| 4.2 | `GET /users/:uid` | `userManagement.ts:getUserById` | ✅ |
| 4.5 | `POST /users/:uid/suspend` | `userManagement.ts:suspendUser` | ✅ |
| 4.6 | `POST /users/:uid/reactivate` | `userManagement.ts:reactivateUser` | ✅ |
| 6.1 | `GET /courses` | `courses.ts:listCourses` | ✅ |
| 6.2 | `GET /courses/:id` | `courses.ts:getCourseById` | ✅ |
| 6.3 | `POST /courses` | `courses.ts:createCourse` | ✅ |
| 6.4 | `PATCH /courses/:id` | `courses.ts:updateCourse` | ✅ |
| 6.5 | `POST /courses/:id/publish` | `courses.ts:publishCourse` | ✅ |
| 6.6 | `POST /courses/:id/unpublish` | `courses.ts:unpublishCourse` | ✅ |
| 6.7 | `POST /courses/:id/archive` | `courses.ts:archiveCourse` | ✅ |
| 6.9 | `DELETE /courses/:id` | `courses.ts:deleteCourse` | ✅ |
| 7.1 | `GET /courses/:id/batches` | `courses.ts:listAdminBatches` | ✅ |
| 7.2 | `POST /courses/:id/batches` | `courses.ts:createAdminBatch` | ⚠️ payload shape diverges — see "Partial" below |
| 8.1 | `GET /courses/:id/semesters` | `semesters.ts` | ✅ |
| 8.2 | `POST /courses/:id/semesters` | `semesters.ts` | ✅ |
| 8.3 | `PATCH /semesters/:id` | `semesters.ts` | ✅ |
| 9.1 | `GET /semesters/:id/subjects` | `subjects.ts` | ✅ |
| 9.2 | `POST /semesters/:id/subjects` | `subjects.ts` | ✅ |
| 9.3 | `PATCH /subjects/:id` | `subjects.ts` | ✅ |
| 10.1 | `POST /subjects/:id/attachments` | `attachments.ts` | ✅ |
| 10.3 | `GET /attachments/:id/download-url` | `attachments.ts` | ✅ |
| 10.4 | `DELETE /attachments/:id` | `attachments.ts` | ✅ |
| 11.4 | `GET /enrollments` | `enrollments.ts` | ✅ admin queue |
| 11.5 | `POST /enrollments/:id/approve` | `enrollments.ts` | ✅ |
| 11.6 | `POST /enrollments/:id/reject` | `enrollments.ts` | ✅ |
| 12.x | All `progress` endpoints (admin and student) | `progress.ts` | ✅ |
| 17.1 | `GET /audit-log` | `auditLog.ts` | ✅ super-admin only |
| 18.1 | `GET /super-admin/admins` | `adminManagement.ts` | ✅ |
| 18.2 | `POST /super-admin/admins` | `admins.ts:createAdmin` | ✅ |
| 18.3 | `GET /super-admin/admins/:uid` | `adminManagement.ts` | ✅ |
| 18.7 | `POST /super-admin/users/:uid/make-admin` | `admins.ts:promoteToAdmin` | ✅ |

---

## Partially integrated (needs fixing — see spec 008)

| § | Endpoint | Issue | Owner |
|---|---|---|---|
| 7.2 | `POST /courses/:id/batches` | Payload uses `startDate`/`endDate` instead of spec's `scheduledOpenAt`/`capacity` | spec 008 |
| 7.4 | `PATCH /batches/:id` | Code uses `/courses/:courseId/batches/:batchId`; spec URL is `/batches/:id` | spec 008 |
| — | `ApiAdminBatch` type | Missing `scheduledOpenAt`, `capacity`; has nonspec `startDate`, `endDate` | spec 008 |
| AdminAddLeaderScreen | UI flow | Reads from `MOCK_MEMBERS` array — needs real `listUsers` + `PATCH /users/:uid/roles` | spec 008 |

---

## Not integrated — included in spec 008

| § | Endpoint | Why it matters |
|---|---|---|
| 4.3 | `PATCH /users/:uid/roles` | Enables Add Leader / Add G12 Leader |
| 7.3 | `GET /batches/:id` | Single-batch fetch (Course Builder edit screen) |
| 7.5 | `POST /batches/:id/open` | Manual batch open |
| 7.6 | `POST /batches/:id/close` | Manual batch close |

---

## Not integrated — deferred to future specs

These are admin-facing gaps that exist but fall outside the user's stated three features. Each is sized as a candidate next spec.

### High priority (likely needed soon)

| § | Endpoints | Reason | Candidate spec |
|---|---|---|---|
| 5.1–5.6 | Role Requests (all 6) | Member → Student promotion path needs admin queue; existing `registrations.ts` covers the legacy registration flow only | `009-role-requests` |
| 13.1–13.12 | Cell Groups (all 12) | Leaders need cells to lead; cell admin moderation (`/cells/:id/join-requests`) is admin-side | `010-cell-groups` |
| 14.1–14.4 | Cell Reports | Once cells exist, leaders submit reports; admins moderate via `void` | `011-cell-reports` |

### Medium priority

| § | Endpoints | Reason |
|---|---|---|
| 6.8 | `POST /courses/:id/restore` | Small but admin-facing — pairs with archive/delete |
| 4.4 / 17.2 | `GET /users/:uid/audit-log` | Per-user audit trail; useful for moderation decisions |
| 9.5–9.8 | Lessons CRUD | CLAUDE.md mentions a `lessons.ts` service but the file does not exist; current behaviour folds lessons into Subject `youtubeVideoId` |
| 9.4 | `DELETE /subjects/:id` | Subjects are creatable but not deletable from the UI yet |
| 8.4 | `DELETE /semesters/:id` | Same as above for semesters |
| 15.1–15.6 | Analytics endpoints | Powers the G12 dashboard charts (currently mocked) |
| 16.1–16.3 | Notifications endpoints | Today the notifications list is mocked via `notificationsStore` |
| 18.4–18.6 | Super-admin suspend/reactivate/delete | Super-admin admin roster moderation |

### Low priority / non-admin

| § | Endpoints | Reason |
|---|---|---|
| 2.2, 2.3 | Federated Google/Apple sign-in | Public, not admin |
| 2.6 | `POST /auth/password-reset/verify` | Public reset flow |
| 3.4–3.9 | Avatar upload, provider link/unlink, FCM, notification prefs | User-facing, not admin |
| 10.2 | `POST /subjects/:id/images` | Image upload — content-author tooling |
| 11.1–11.3 | Student-side enrollment lifecycle | Already in `studentEnrollments.ts`; not admin |
| 19.x | Health probes | Infra, not app |

---

## Methodology

1. `git pull origin development` → 18 commits applied; surveyed working tree post-pull.
2. Enumerated `src/services/*.ts` and grepped each file for endpoint paths.
3. Cross-referenced API Reference v2.3.0 sections 4, 5, 6, 7, 8, 9, 10, 11, 12, 17, 18 (admin-touching sections).
4. Spot-checked `src/screens/admin/CourseBuilderScreen.tsx` and `AdminAddLeaderScreen.tsx` for call sites.

This note is a point-in-time snapshot. After spec 008 ships, the four rows under "Not integrated — included in spec 008" and the "Partial" rows should be deleted and rolled up into the "Already integrated" table.
