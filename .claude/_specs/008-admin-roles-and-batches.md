# Admin Leader Promotion and Batch Lifecycle

**Spec ID:** 008-admin-roles-and-batches
**Branch:** `feat/admin-roles-and-batches`
**Status:** draft
**Created:** 2026-05-19

---

## Overview

Wires three admin-side features that already have UI scaffolding but no backend integration:

1. **Add Leader / Add G12 Leader** — promote an existing member to the `leader` or `g12` role from `AdminAddLeaderScreen` (today the screen reads from a hard-coded `MOCK_MEMBERS` list).
2. **Add Batches to Courses** — finish the partial batch integration in `courses.ts`/`CourseBuilderScreen`. List + Create are already wired; this spec adds Get-by-id, Open, Close, fixes the wrong `PATCH` URL, and realigns the `BatchPayload` with the API Reference v2.3.0 shape (`scheduledOpenAt`, `capacity`).

Both flows are tools admins use day-to-day in TCCR v2: leaders/G12 are needed before Cell Groups can be operated, and Batches are the intake cohorts that gate Bible-School enrollments.

## User Stories

- As an **admin**, I want to **search the real user roster and promote a chosen member to Leader or G12**, so that **I can stop relying on the mock list and the new role takes effect immediately in Firebase claims**.
- As an **admin**, I want to **create a Batch for a course with an intake window and optional auto-open time**, so that **students can enroll within that window and the batch flips state on its own when intake ends**.
- As an **admin**, I want to **manually open or close a batch before/instead of its scheduled times**, so that **I can react to events without waiting for the nightly job**.
- As an **admin**, I want to **edit a batch's name, dates, or capacity while it's still in `draft`**, so that **typos and date changes don't require deleting and recreating the batch**.

## API Contract

_Reference: API Reference v2.3.0 (`c:\Users\ushan\Downloads\Version_02__API_Reference.md`)_

### A. Leader / G12 Promotion

#### A.1 `GET /users` — §4.1 (already integrated in `userManagement.ts:listUsers`)

Reused as-is. UI must call this with `roles=member` (or no role filter) and a `search` term to find candidates.

#### A.2 `PATCH /users/:uid/roles` — §4.3 (NEW V2, **not yet integrated**)

- **Endpoint:** `PATCH /users/:uid/roles`
- **Auth:** bearer (`admin`, `super_admin`, `g12`)
- **Request body:**
  ```json
  { "add": ["leader"], "remove": ["student"] }
  ```
- **Success response:** `200 OK`
  ```json
  { "uid": "Xf3aBC...", "roles": ["member", "leader"] }
  ```
- **Error codes handled:**
  - `403 FORBIDDEN` → caller can't assign that role (e.g. an admin trying to touch `admin`/`super_admin`); show toast and keep the screen open.
  - `409 LAST_SUPER_ADMIN` → not reachable from this UI (we never demote super), but handle defensively if it surfaces.
  - `404 USER_NOT_FOUND` → toast and pop back.

> Role-change matrix (from §4.3): `admin` can add/remove `student`, `leader`, `g12` only. Cannot touch `admin`/`super_admin`. The screen currently lets the admin choose between `leader` and `g12` for the target — both are allowed.

### B. Batch Lifecycle

#### B.1 `GET /courses/:id/batches` — §7.1 (already integrated as `listAdminBatches`)
#### B.2 `POST /courses/:id/batches` — §7.2 (already integrated as `createAdminBatch`)

These two already work but the payload shape is wrong (see B.7).

#### B.3 `GET /batches/:id` — §7.3 (**not yet integrated**)

- **Endpoint:** `GET /batches/:id`
- **Auth:** bearer (any authenticated)
- **Success response:** `200 OK` — Batch object (see B.7 for shape)
- **Error:** `404 BATCH_NOT_FOUND`

#### B.4 `PATCH /batches/:id` — §7.4 (⚠️ currently uses wrong URL)

Current code in `courses.ts:200-210` hits `/courses/:courseId/batches/:batchId`. Spec says `/batches/:id`. Fix the path; keep the function signature compatible since callers don't need the `courseId` arg post-fix.

- **Endpoint:** `PATCH /batches/:id`
- **Auth:** bearer (`admin`, `super_admin`)
- **Errors:**
  - `409 INVALID_STATE` if approved enrollments exist and date fields are touched — show actionable toast.

#### B.5 `POST /batches/:id/open` — §7.5 (**not yet integrated**)

- **Endpoint:** `POST /batches/:id/open`
- **Auth:** bearer (`admin`, `super_admin`)
- **Success response:** `200 OK` — Batch with `state: "open"`
- **Error:** `409 INVALID_STATE` — "Only a DRAFT batch can be opened." → toast.

#### B.6 `POST /batches/:id/close` — §7.6 (**not yet integrated**)

- **Endpoint:** `POST /batches/:id/close`
- **Auth:** bearer (`admin`, `super_admin`)
- **Success response:** `200 OK` — Batch with `state: "closed"`
- **Error:** `409 INVALID_STATE` — "Only an OPEN batch can be closed." → toast.

#### B.7 `ApiAdminBatch` / `BatchPayload` realignment

Current shape in `courses.ts:160-180`:

```ts
{ id, courseId, name, intakeStart, intakeEnd, startDate?, endDate?, state, createdAt, updatedAt }
```

API Reference v2.3.0 §7.1 shape:

```ts
{ id, courseId, name, scheduledOpenAt?, intakeStart, intakeEnd, capacity?, state, createdAt, updatedAt }
```

Changes:
- **Add** `scheduledOpenAt: string | null` — ISO datetime, triggers auto-open via Scheduled Jobs.
- **Add** `capacity: number | null` — optional max student cap.
- **Remove** `startDate`, `endDate` from the API type — they aren't in the v2.3.0 contract. Audit `CourseBuilderScreen.tsx` for any reads of those fields before deleting.

> Decision needed during implementation: if `startDate`/`endDate` are already shown in the admin UI and were populated from the old backend, treat that as a backend-divergence note in `CLAUDE.md` (mirroring the "API compatibility notes" section) rather than blindly removing the fields. `(?)`

## Screens / Navigation

### New screens
_None — both flows already have screens._

### Modified screens
- **`src/screens/admin/AdminAddLeaderScreen.tsx`** — replace `MOCK_MEMBERS` with a live `listUsers({ q })` search; on confirm, call `patchUserRoles(uid, { add: [chosenRole] })`. The "create new member" mode is **out of scope** for this spec — see §Out of Scope.
- **`src/screens/admin/CourseBuilderScreen.tsx`** — already calls `listAdminBatches` / `createAdminBatch` / `updateAdminBatch` / `deleteAdminBatch`. Update to:
  - Use the new field shape (`scheduledOpenAt`, `capacity`).
  - Add Open / Close buttons that call the new service functions and refresh the list optimistically.
  - Hide / disable Edit if `state !== 'draft'` (per §7.4 — locked once enrollments exist).

### Navigation changes
_None._

## State / Stores

- **Stores touched:** none directly — both flows are local component state. The admin user roster lives in `usersStore` already; this spec does not need to mutate it (the PATCH returns the new `roles[]` which the screen can display via toast and pop back).
- **New state:** none.
- **Server data caching strategy:** local component state with optimistic updates on Open/Close. No global cache — Course Builder already re-fetches batches on focus.

## UI States

### Add Leader / G12 flow
- **Loading:** debounce search 250 ms, show small spinner inline in the result list while `listUsers` resolves.
- **Empty:** "No members match" — keep the search box focused.
- **Error:** `403 FORBIDDEN` → toast "Not allowed to assign that role." Other errors → generic toast, keep selection.
- **Offline:** `ApiError.code === 'NETWORK_ERROR'` → toast "You're offline. Try again when connected." Keep the confirm button enabled.

### Batch lifecycle
- **Loading:** spinner inside the batches list during fetch.
- **Empty:** "No batches yet — create one to open intake."
- **Error on Open/Close:** toast with the `INVALID_STATE` message verbatim; do not optimistically change state.
- **Offline:** stay on the batch row; show retry affordance.

## Functional Requirements

- [ ] FR-1: Admin can search the real user roster (`GET /users`) on `AdminAddLeaderScreen`.
- [ ] FR-2: Selecting a member + role + tapping Confirm sends `PATCH /users/:uid/roles` with `{ add: [role] }`.
- [ ] FR-3: On `200 OK`, screen pops back to dashboard with toast "Added <Name> as <Role>." 
- [ ] FR-4: On `403 FORBIDDEN`, screen stays open, shows a non-blocking error, allows retry.
- [ ] FR-5: Course Builder lists batches with their `state`, intake window, and capacity.
- [ ] FR-6: Admin can create a batch with optional `scheduledOpenAt` and `capacity`.
- [ ] FR-7: Admin can edit `name`, intake window, `scheduledOpenAt`, `capacity` while batch is in `draft` only.
- [ ] FR-8: Admin can manually Open a `draft` batch and Close an `open` batch.
- [ ] FR-9: All four batch state transitions surface their error code messages verbatim.
- [ ] FR-10: `PATCH /batches/:id` uses the spec URL `/batches/:id`, not `/courses/:id/batches/:id`.
- [ ] FR-11: `ApiAdminBatch` type matches API Reference v2.3.0 §7.1 (adds `scheduledOpenAt`, `capacity`).

## Non-Functional Requirements

- [ ] **Performance** — user search debounced 250 ms; batch list renders inside existing accordion without jank.
- [ ] **Accessibility** — role chips have explicit labels ("Promote to G12 Leader" / "Promote to Leader"); Open/Close buttons readable by VoiceOver/TalkBack.
- [ ] **Security** — no role string is taken from user input — only the two enum values (`leader`, `g12`) the UI exposes.
- [ ] **Offline behaviour** — both flows tolerate `ApiError.code === 'NETWORK_ERROR'` gracefully (toast, retry).

## Acceptance Criteria

- [ ] Sign in as admin → Add Leader → search "Ush" → real users appear → pick one → choose Leader → confirm → toast appears → user reappears in `GET /users?roles=leader`.
- [ ] Same flow with G12 role → user appears in `GET /users?roles=g12`.
- [ ] Try to promote a user that requires super-admin (if any in the dataset) → see 403 toast, screen stays open.
- [ ] Create a batch with `scheduledOpenAt` 5 min in the future → confirm `state` flips to `open` after the scheduled-jobs window (≤15 min).
- [ ] Try to manually Open an already-open batch → 409 error message shown.
- [ ] Edit a batch with active enrollments and change `intakeEnd` → 409 surfaced.
- [ ] `npx tsc --noEmit` passes after the type changes.

## Mock vs Real

- **Replaces mock:** `MOCK_MEMBERS` array in `AdminAddLeaderScreen.tsx`.
- **Still mocked:** the "Create new member" mode in the same screen (sends an invite email) — that requires `POST /auth/register` from the admin side or a yet-undefined endpoint; defer.

## Out of Scope

- **`POST /role-requests/:id/approve`** (§5.5) — that's the *Member → Student* path. This spec covers the *Member → Leader/G12* path only.
- **Cell Groups** integration (§13) — even though leaders need cells, wiring `POST /cells` etc. is its own spec.
- **`POST /courses/:id/restore`** (§6.8) — small but unrelated.
- **`GET /users/:uid/audit-log`** (§4.4 / §17.2) — useful but not requested.
- **AdminAddLeaderScreen "create" mode** — needs a different endpoint shape; defer.

## Definition of Done

- [ ] Spec doc updated (Status → shipped)
- [ ] `patchUserRoles` added to `src/services/userManagement.ts`
- [ ] `getBatchById`, `openBatch`, `closeBatch` added to `src/services/courses.ts`; `updateAdminBatch` URL fixed
- [ ] `ApiAdminBatch` + `BatchPayload` aligned to v2.3.0 §7.1
- [ ] `AdminAddLeaderScreen` no longer references `MOCK_MEMBERS`
- [ ] `CourseBuilderScreen` shows Open/Close affordances and the new batch fields
- [ ] Loading + error states implemented (FR-4, FR-9)
- [ ] `npx tsc --noEmit` passes
- [ ] Manual test on phone via Expo Go: leader promotion + batch open/close happy paths + one error path each
- [ ] No `console.error`, no leftover `toast.info('… coming soon')` on the touched flow
- [ ] Side note `.claude/_notes/admin-api-gaps-2026-05-19.md` updated with the newly-integrated items moved to the "integrated" column
- [ ] PR description references this spec; PR targets `development`

## References Used

- `CLAUDE.md` — role naming (`super_admin` → `super`), `apiFetch` service layer pattern, error-handling pattern, store guidance
- `.claude/Blueprint/TCCR_System_Blueprint.md` — v2 six-role model (Member, Student, Leader, G12 Leader, Admin, Super Admin); roles are additive
- `c:\Users\ushan\Downloads\Version_02__API_Reference.md` — §4.1, §4.3, §7.1–§7.6
- `.claude/_notes/admin-api-gaps-2026-05-19.md` — companion gap analysis
