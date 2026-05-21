# Admin Role — Comprehensive Static Audit

**Date:** 2026-05-20
**Scope:** every admin-role screen, every service function it calls, every store it reads. Live API requests were not run from this audit (no creds / no permission to hit staging). Findings are based on static analysis of the codebase as of branch `feat/admin-roles-and-batches`.

**Companion:** `.claude/_notes/admin-api-gaps-2026-05-19.md` covers what's missing vs. API Reference v2.3.0. This note covers what *exists* and how well it works.

---

## 1. Admin surface area (what was audited)

### Navigation (`src/navigation/AdminTabs.tsx`)

Bottom tabs (kept mounted across switches — important for lifecycle bugs below):

| Tab | Screen | Stack/Route name |
|---|---|---|
| Home | `AdminDashboardScreen` | `AdminMain` |
| Approvals | `ApprovalsScreen` | `AdminMain` (internal toggle) |
| Courses | `CoursesScreen` | `AdminMain` |
| Users | `UsersScreen` (from `superadmin/`) | `AdminMain` |
| More | `MoreScreen` | `AdminMain` |

Stack-pushed routes (mount on each open, so no stale-lifecycle issues):

`CourseView` · `SubjectDetail` · `LessonDetail` · `CourseBuilder` · `LessonEditor` · `Audit` · `UserDetail` · `PromoteMember` · `AddLeader` · `Notifications` · `EditProfile`

### Service files reached from admin code

`auth.ts` · `profile.ts` · `courses.ts` · `semesters.ts` · `subjects.ts` (incl. lessons) · `attachments.ts` · `enrollments.ts` (admin queue) · `registrations.ts` · `userManagement.ts` · `auditLog.ts` · `api.ts` (envelope) · `firebase.ts`

---

## 2. API endpoint inventory (admin-reachable)

Grouped by service file. Path is appended to `EXPO_PUBLIC_API_BASE_URL`. All requests auto-attach the Firebase ID token via `apiFetch`.

### Auth / profile

| Method | Path | Service fn | Used by |
|---|---|---|---|
| POST | `/auth/logout` | `auth.performLogout` | `MoreScreen` sign-out |
| GET | `/me` | inline in `auth.loginUser` | login flow |
| PATCH | `/me` | `profile.updateProfile` | `EditProfileScreen` |
| POST | `/me/change-password` | `profile.changePassword` | `EditProfileScreen` |

### Courses + curriculum

| Method | Path | Service fn | Used by |
|---|---|---|---|
| GET | `/courses?state&q&cursor&limit` | `courses.listCourses` | `CoursesScreen` |
| GET | `/courses/:id` | `courses.getCourseById` | `CourseViewScreen`, `CourseBuilderScreen` |
| POST | `/courses` | `courses.createCourse` | `CoursesScreen` create modal |
| PATCH | `/courses/:id` | `courses.updateCourse` | `CourseBuilderScreen` (Save draft) |
| POST | `/courses/:id/publish` | `courses.publishCourse` | `CoursesScreen` + `CourseBuilderScreen` |
| POST | `/courses/:id/unpublish` | `courses.unpublishCourse` | `CoursesScreen` |
| POST | `/courses/:id/archive` | `courses.archiveCourse` | `CoursesScreen` |
| DELETE | `/courses/:id` | `courses.deleteCourse` | `CoursesScreen` delete |
| GET | `/courses/:id/semesters` | `semesters.listSemesters` | `CourseViewScreen` / `CourseBuilderScreen` fallback |
| POST | `/courses/:id/semesters` | `semesters.createSemester` | builder |
| PATCH | `/semesters/:id` | `semesters.updateSemester` | builder rename |
| DELETE | `/semesters/:id` | `semesters.deleteSemester` | builder |
| GET | `/semesters/:id/subjects` | `subjects.listSubjects` | `CourseViewScreen` fallback |
| POST | `/semesters/:id/subjects` | `subjects.createSubject` | builder |
| PATCH | `/subjects/:id` | `subjects.updateSubject` | builder rename |
| DELETE | `/subjects/:id` | `subjects.deleteSubject` | builder |
| GET | `/subjects/:id/lessons` | `subjects.listLessons` | `CourseViewScreen` / `CourseBuilderScreen` |
| POST | `/subjects/:id/lessons` | `subjects.createLesson` | `LessonEditorScreen` |
| PATCH | `/lessons/:id` | `subjects.updateLesson` | `LessonEditorScreen` |
| DELETE | `/lessons/:id` | `subjects.deleteLesson` | `LessonEditorScreen` |
| POST | `/subjects/:id/attachments` | `attachments.uploadAttachment` | `LessonEditorScreen` |
| DELETE | `/attachments/:id` | `attachments.deleteAttachment` | `LessonEditorScreen` |

### Batches (v2 admin)

| Method | Path | Service fn | Used by |
|---|---|---|---|
| GET | `/courses/:id/batches` | `courses.listAdminBatches` | `CourseBuilderScreen` |
| POST | `/courses/:id/batches` | `courses.createAdminBatch` | builder batch modal |
| GET | `/batches/:id` | `courses.getBatchById` | (defined; no caller in admin yet) |
| PATCH | `/batches/:id` | `courses.updateAdminBatch` | builder batch modal |
| POST | `/batches/:id/open` | `courses.openBatch` | builder row action |
| POST | `/batches/:id/close` | `courses.closeBatch` | builder row action |
| DELETE | `/courses/:id/batches/:bid` | `courses.deleteAdminBatch` | builder; **not in v2.3.0 spec** — flagged in service comment |

### Approvals (registrations + enrolments)

| Method | Path | Service fn | Used by |
|---|---|---|---|
| GET | `/admin/registrations?status&q&cursor&limit` | `registrations.listRegistrations` | `RegistrationsScreen` |
| POST | `/admin/registrations/:id/approve` | `registrations.approveRegistration` | `RegistrationsScreen` |
| POST | `/admin/registrations/:id/reject` | `registrations.rejectRegistration` | `RegistrationsScreen` |
| POST | `/admin/registrations/bulk-approve` | `registrations.bulkApproveRegistrations` | `RegistrationsScreen` (bulk button) |
| GET | `/admin/enrollments?status&courseId&cursor&limit` | `enrollments.listAdminEnrollments` | `EnrolmentsScreen`, `ApprovalsScreen` |
| POST | `/admin/enrollments/:id/approve` | `enrollments.approveEnrollment` | both |
| POST | `/admin/enrollments/:id/reject` | `enrollments.rejectEnrollment` | both |

### Users

| Method | Path | Service fn | Used by |
|---|---|---|---|
| GET | `/users?status&role&q&cursor` | `userManagement.listUsers` | `UsersScreen`, `AdminAddLeaderScreen` |
| GET | `/users/:uid` | `userManagement.getUserById` | `UserDetailScreen` |
| POST | `/users/:uid/suspend` | `userManagement.suspendUser` | `UserDetailScreen` |
| POST | `/users/:uid/reactivate` | `userManagement.reactivateUser` | `UserDetailScreen` |
| PATCH | `/users/:uid/roles` | `userManagement.patchUserRoles` | `AdminAddLeaderScreen` |

### Audit

| Method | Path | Service fn | Used by |
|---|---|---|---|
| GET | `/audit-log?category&action&...&cursor&limit` | `auditLog.getAuditLog` | `AuditScreen` (read + CSV export) |

---

## 3. Per-feature audit

Status legend: ✅ wired and looks correct · 🟡 wired but has known issues or partial mock fallthrough · 🔴 not actually wired / broken · ⚪ intentional placeholder

### 3.1 Sign-in / sign-out

| Feature | Status | Notes |
|---|---|---|
| Sign-in (Firebase + `/me`) | ✅ | `auth.loginUser` with 5xx fallback to JWT claims |
| Sign-out | ✅ | `MoreScreen` → `performLogout` → POST `/auth/logout` + Firebase signOut |

### 3.2 Admin Dashboard (`AdminDashboardScreen`)

| Element | Status | Issue |
|---|---|---|
| Pending student-requests count | 🟡 | Reads `approvalsStore.registrations` — store is **never fetched from this screen**; only populates when admin opens RegistrationsScreen first. Otherwise shows zero. |
| Pending enrolments count | 🟡 | Same: reads `approvalsStore.enrolments`, which **starts with 4 hardcoded mock entries** (`approvalsStore.ts:145-178`). If `EnrolmentsScreen` was never opened, dashboard shows the mock count. |
| "+2 today" / "+1 today" deltas | 🔴 | Hardcoded string literals in `AdminDashboardScreen.tsx:73,83` — not derived from API data. |
| Platform stats (Members 312, Courses 18, Cells 21) | 🔴 | Hardcoded literals in `AdminDashboardScreen.tsx:97-99`. No backend wiring. |
| Recent queue list (slice 0..4 of pendingReg) | 🟡 | Depends on stale store as above. |
| Latest activity list | 🔴 | `AUDIT.slice(0,3)` from `data/mock.ts` — never hits `/audit-log`. |

**Recommended fix:** the dashboard should call `fetchRegistrations('pending')` and `fetchEnrollments('pending')` (and ideally a small audit-log fetch) on focus. Currently it silently displays whatever the stores happen to hold.

### 3.3 Approvals tab — Registrations sub-screen (`RegistrationsScreen`)

| Feature | Status | Notes |
|---|---|---|
| List by status (Pending/Approved/Rejected) | ✅ | Fetches on `[filter]` change, pre-loads `approved` + `rejected` on mount to keep tab counts honest. |
| Search (local) | ✅ | Client-side filter on `firstName/lastName/email` — doesn't hit the API; not necessarily a bug, but means typing in search won't surface server-side matches outside the loaded page. |
| Approve single | ✅ | Optimistic local remove; refetch on `INVALID_STATE`. |
| Reject single (with reason) | ✅ | Same pattern; modal collects reason. |
| Bulk-approve | ✅ | Chunks by 50 (API limit), accumulates approved+failed. |
| **Refetch on focus** | 🔴 | Plain `useEffect([filter])` — switching to another tab and back doesn't refresh the queue. **Same bug pattern fixed in `EnrolmentsScreen` last turn.** |

### 3.4 Approvals tab — Enrolments (`EnrolmentsScreen`)

| Feature | Status | Notes |
|---|---|---|
| List with tabs Pending/Approved/Rejected | ✅ | Fix landed earlier this session — now uses `useFocusEffect`. |
| Pull-to-refresh | ✅ | Added in this session. |
| Course-filter modal | ✅ | Client-side. |
| Approve / reject single | ✅ | Optimistic; `INVALID_STATE` triggers refetch. |
| Approve all (pending) | ✅ | Sequential per-row POST — slower than registrations' bulk endpoint but correct. |
| Mock seed in store | 🟡 | `approvalsStore.enrolments` still has 4 hardcoded items. They're cleared by first successful fetch, but until then (or on offline), the screen shows fake data. |

### 3.5 Legacy combined approvals (`ApprovalsScreen`)

Fix from earlier this session brought it to parity with EnrolmentsScreen for the *enrolments* half. The *student-role requests* half on this screen still uses `MOCK_STUDENT_REQUESTS` (hardcoded) and never hits a registrations endpoint — see `ApprovalsScreen.tsx:23-34`.

| Feature | Status | Notes |
|---|---|---|
| Enrolment queue | ✅ | Now refetches on focus. |
| Student-role requests | 🔴 | Hardcoded mock data; no API call. |

### 3.6 Courses tab (`CoursesScreen`)

| Feature | Status | Notes |
|---|---|---|
| List by state (Published/Drafts/Archived) | ✅ | `listCourses({ state })` on tab change. |
| Create course (modal) | ✅ | Validation, error mapping for `COURSE_TITLE_EXISTS` and `VALIDATION_ERROR.details`. |
| Publish from card menu | ✅ | Then auto-jumps to Published tab after 500 ms. |
| Unpublish from card menu | ✅ | |
| Archive from card menu | ✅ | |
| Delete from card menu (confirm modal) | ✅ | Soft-delete with 30-day recoverable copy. |
| **Refetch on focus** | 🔴 | Same bug as Registrations: switching to a different bottom tab then back doesn't refetch. Internal sub-tabs do refresh because they trigger `setTab → useEffect`. |
| Search button | ⚪ | Placeholder `toast.info('Course search coming soon.')`. |

### 3.7 Course Builder (`CourseBuilderScreen`)

| Feature | Status | Notes |
|---|---|---|
| Hydrate course from `/courses/:id` | ✅ | Handles v1.1/v1.2 field-name divergence; falls back to `listSemesters` if embedded tree missing. |
| Add / rename / remove semester | ✅ | Wired to `createSemester` / `updateSemester` / `deleteSemester`. |
| Add subject (with optional YouTube ID) | ✅ | URL validation in `youtubeIdFromInput`. |
| Rename / remove subject | ✅ | |
| Add / rename / remove lesson | ✅ | `LessonEditorScreen` handles CRUD via `createLesson` / `updateLesson` / `deleteLesson`. |
| Upload attachment | ✅ | Multipart via `uploadAttachment`; type + size guards. |
| Delete attachment | ✅ | Fire-and-forget DELETE. |
| Batch CRUD (create/edit/delete) | ✅ | Modal handles all 4; `scheduledOpenAt` is normalised to ISO datetime at the service boundary. |
| Batch open / close | ✅ | Pessimistic refresh on success or 409. |
| Save draft (Done button) | ✅ | PATCHes course metadata, then `goBack`. |
| Publish | ✅ | POST `/publish`; maps `EMPTY_SEMESTER` / `NO_SEMESTERS` / `INVALID_STATE` to toasts. |
| **Lesson video URL display in `LessonDetailScreen`** | ✅ | Fallback to subject `youtubeVideoId` added earlier this session; normaliser in `CourseViewScreen` was dropping the field (also fixed this session). |
| **Delete batch endpoint** | 🟡 | Service calls `DELETE /courses/:id/batches/:bid` — comment in `courses.ts:262` notes this isn't in API Reference v2.3.0 §7. Will 404 if backend dropped it. |

### 3.8 Course View (`CourseViewScreen`)

| Feature | Status | Notes |
|---|---|---|
| Fetch + display course + nested tree | ✅ | After today's fix, subject `youtubeVideoId` / `description` / `attachments` are preserved through three normalisation paths. |
| Builder-cache fallback when backend has no tree yet | ✅ | Used right after publish in the same session. |
| Edit / Delete buttons | ✅ | |
| Subject card → SubjectDetail | ✅ | |
| Lesson row → LessonDetail | ✅ | Now passes `subjectVideoId` for video fallback. |

### 3.9 Users tab (`UsersScreen`)

| Feature | Status | Notes |
|---|---|---|
| List by role filter | ✅ | `listUsers({ role })`; refetch on filter change. |
| Local search | ✅ | Client-side only. |
| Open user → `UserDetailScreen` | ✅ | (not deeply re-audited; relies on `getUserById`, `suspendUser`, `reactivateUser`) |
| **Refetch on focus** | 🔴 | Same `useEffect([filter])` lifecycle bug. Suspending or promoting a user via another screen then returning will not refresh the list. |

### 3.10 More tab (`MoreScreen`)

| Item | Status | Notes |
|---|---|---|
| Courses link | ✅ | switches tab |
| Users link | ✅ | switches tab |
| Leaders → AddLeader stack | ✅ | |
| Announcements | ⚪ | `toast.info('Announcements composer coming soon.')` — placeholder. |
| Settings → EditProfile | ✅ | |
| Help & support | ⚪ | toast with `help@edupath.lk` literal. |
| Sign out | ✅ | `performLogout`. |
| "18 published · 3 drafts" subtitle | 🔴 | Hardcoded literal in `MoreScreen.tsx:42`. |

### 3.11 Add Leader (`AdminAddLeaderScreen`)

| Mode | Status | Notes |
|---|---|---|
| Promote-existing-member: debounced search via `listUsers({ q })` | ✅ | |
| Promote: PATCH `/users/:uid/roles` with `{ add: [role] }` | ✅ | Error mapping for FORBIDDEN / USER_NOT_FOUND / NETWORK_ERROR. |
| Create-new-member ("Send invite") | ⚪ | `toast.info('Inviting members is coming soon.')` — no API call. |

### 3.12 Promote Member (`PromoteMemberScreen`)

| Feature | Status | Notes |
|---|---|---|
| Whole screen | 🔴 | Pure mock: `MOCK_MEMBER` (`PromoteMemberScreen.tsx:25`), 800 ms `setTimeout`, toast success. No API call. Use `AdminAddLeaderScreen` instead — it's the real wired version. |

### 3.13 Audit log (`AuditScreen`)

| Feature | Status | Notes |
|---|---|---|
| Fetch on filter change | ✅ | `getAuditLog({ category })` |
| Inline error display | ✅ | Renders `ApiError` code + status when fetch fails. |
| CSV export via Share | ✅ | Up to 100 entries; cells properly escaped. |
| Filter mapping | 🟡 | UI tabs Approvals/Changes/Warnings map to `enrollment`/`user`/`auth`. Per file comment: requires backend to populate `category` — if backend leaves it null, only "All" returns data. |

### 3.14 Notifications (`NotificationsScreen` shared)

| Feature | Status | Notes |
|---|---|---|
| Read/mark-all-read | 🟡 | Reads `notificationsStore` (in-memory Zustand) — no backend wiring. Items are seeded from mock data on app start. |

### 3.15 Edit Profile (`EditProfileScreen` shared)

Not deeply audited; relies on `profile.updateProfile`, `profile.changePassword`, `profile.uploadAvatar`. All defined in service.

---

## 4. Issue catalog (severity-ranked)

### 🔴 Critical / broken

1. **`PromoteMemberScreen` is entirely a mock.** Hardcoded `MOCK_MEMBER`, fake 800 ms wait, no API call. If your "Promote member" UX still routes through here, role changes will appear to succeed but persist nothing. The real implementation lives in `AdminAddLeaderScreen`. Either delete `PromoteMemberScreen` or wire it to `patchUserRoles` and accept a real `uid` route param.
2. **`ApprovalsScreen.MOCK_STUDENT_REQUESTS`** — the student-role-request half of the legacy combined approvals screen has no API call at all. If admins still use this screen instead of the new dedicated `RegistrationsScreen`, they will only see fake names.

### 🟡 Lifecycle-stale fetches (same pattern, multiple screens)

3. **`CoursesScreen`**: tab refetch only on internal sub-tab change; switching bottom tabs and returning shows stale list. Add `useFocusEffect`.
4. **`RegistrationsScreen`**: same. Plain `useEffect([filter])`. Add `useFocusEffect`.
5. **`UsersScreen`**: same. Suspending/promoting a user via another screen and returning doesn't refresh. Add `useFocusEffect`.
6. **`AdminDashboardScreen`**: never fetches anything. Both pending counts plus recent-queue list read whatever stores hold; with empty stores you see hardcoded mock or zero.

### 🟡 Hardcoded display values

7. `AdminDashboardScreen` "+2 today" / "+1 today" deltas, the Platform stats row (Members 312, Courses 18, Cells active 21), and the "Last 7 days" sub-header are literals.
8. `MoreScreen` Courses subtitle "18 published · 3 drafts" is a literal.
9. `MoreScreen` Help & support shows `help@edupath.lk` while the rest of the app is being rebranded to TCCR.

### 🟡 Backend-contract uncertainties

10. **Delete batch endpoint** — `DELETE /courses/:id/batches/:bid` is called from the builder but isn't in API Reference v2.3.0 §7. Confirm with backend.
11. **Audit log `category` filter** — relies on backend populating `category` on every entry. If the field is null in production, the Approvals/Changes/Warnings tabs will appear empty even when entries exist.
12. **Enrolments list `status` query param** — `approvalsStore.fetchEnrollments` deliberately omits the `status` param because the backend reportedly 500s on it (comment at `approvalsStore.ts:182-183`). The client filters by `e.state` after fetching all states. Re-test once the backend is fixed and remove the workaround.

### ⚪ Intentional placeholders (no fix needed, but document for QA)

13. `MoreScreen`: Announcements, Help & support — placeholder toasts.
14. `AdminAddLeaderScreen` "Create new member" mode — placeholder toast (real wire-up requires an invite endpoint that doesn't exist yet).
15. `CoursesScreen` Search icon — placeholder toast.

---

## 5. End-to-end smoke-test sequence (for the device)

Run these in order on a real device against the staging API. Each step lists what should happen and what to capture if it doesn't. Where applicable, open the DebugPanel (it's already wired on most admin screens) and grab the request/response.

### A. Auth + dashboard

1. Sign in as admin. Confirm role mapping `super_admin → super` doesn't fire for a plain admin (`auth.ts:toAppRole`).
2. Land on dashboard. Capture screenshot. **Expected gaps:** dashboard counts may be wrong (see issue #6), platform stats are hardcoded (issue #7).

### B. Course lifecycle

3. Courses → **+** → create a draft course with title + description. Verify it appears in Drafts.
4. Tap **Edit** → builder opens → add 1 semester, 1 subject, 1 lesson with a YouTube URL, optionally a PDF attachment.
5. Tap **Publish** → returns to Courses list, Published tab.
6. Tap the course card → CourseView → confirm subject + lesson + video render correctly (this validates the field-preservation fix from earlier).
7. From the card menu: **Unpublish → Archive → Delete**. Each should produce its toast and remove the card from the list.

### C. Batches

8. Re-open a draft course in the builder → add a Batch (intake start/end + optional scheduledOpenAt + capacity).
9. Open the batch (DRAFT → OPEN). Verify state transition. Close it (OPEN → CLOSED).
10. Try to edit a non-draft batch. Should toast "Only draft batches can be edited."
11. Try to delete a non-draft batch. Same toast.
12. **Capture network**: confirm the DELETE batch call succeeds — if 404, backend doesn't support it (issue #10).

### D. Registrations queue

13. From a second device (student account), submit a registration.
14. Admin → **Approvals → Registrations**. The new entry should appear. *Currently it may not until the screen is re-mounted — see issue #4.* Pull to refresh; if there's no pull-to-refresh on this screen, switch to Courses then back (also won't help today — bug). Re-test after fix.
15. Approve the entry. Confirm move to Approved tab.
16. Try **Approve all** with a batch of pending entries.

### E. Enrolments queue

17. Student device: enrol in a course.
18. Admin → **Approvals → Enrolments**. Should refresh on focus (fix landed). Pull-to-refresh works.
19. Approve. Confirm removal from Pending, presence in Approved.
20. Try **Approve all**.

### F. Users + leaders

21. Users tab → search "Anjali" (or another known student) → tap → confirm UserDetail loads. Suspend → reactivate.
22. From admin More → Leaders → search a member → select → assign Leader role → submit. Should call `PATCH /users/:uid/roles {add:['leader']}` and toast success.
23. *Do not test* `PromoteMember` stack route — it's mock-only (issue #1).

### G. Audit + sign-out

24. More → (super admin only path also goes to) Audit. Default "All" should show entries. Try Approvals/Changes/Warnings filters — if any return empty while All has entries, that's issue #11.
25. Tap CSV export → Share sheet opens → text is escaped CSV.
26. More → Sign out. Confirm landing on Splash/SignIn and that `apiProfile` is cleared.

---

## 6. What I did NOT verify

- Live HTTP shape against staging. Every response shape claim in this audit is based on TypeScript types in `src/services/`, not actual responses.
- Anything behind a feature flag (none observed in admin code, but worth a re-scan if there are any).
- Concurrency: e.g., two admins approving the same registration. The store maps `INVALID_STATE → refetch`, which is the right pattern, but I haven't exercised it.
- Token revocation edge cases (`apiFetch` does call `handleRevoked()` on 401 with `TOKEN_REVOKED` / `INVALID_TOKEN`; relies on Firebase signOut working).
- Performance under load (no pagination beyond `limit=50` on most queues; refetching the whole list on focus is fine for hundreds of entries, not for tens of thousands).

---

## 7. Recommended fix order (smallest blast radius first)

1. Add `useFocusEffect` refetch to `CoursesScreen`, `RegistrationsScreen`, `UsersScreen`, `AdminDashboardScreen`. ~15 lines per file; pattern from `EnrolmentsScreen`.
2. Delete `PromoteMemberScreen` and remove its stack route — keep `AdminAddLeaderScreen` as the single source. Or wire it to `patchUserRoles`. Pick one.
3. Delete `ApprovalsScreen.MOCK_STUDENT_REQUESTS` and route the Approvals tab purely to `RegistrationsScreen` + `EnrolmentsScreen`.
4. Replace hardcoded dashboard/more-tab counts with derived values from a fresh fetch.
5. Confirm `DELETE /batches` endpoint with backend; drop the call or update the spec.
6. Confirm audit-log `category` field is populated in staging; if not, file a backend ticket.
