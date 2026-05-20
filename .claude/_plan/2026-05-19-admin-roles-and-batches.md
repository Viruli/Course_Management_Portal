# Implementation Plan: Admin Leader Promotion and Batch Lifecycle

**Spec:** [`.claude/_specs/008-admin-roles-and-batches.md`](../_specs/008-admin-roles-and-batches.md)
**Branch:** `feat/admin-roles-and-batches`
**Created:** 2026-05-19
**Status:** 🟡 Draft
**Estimated effort:** 1.5 – 2 days (one engineer, including manual device test)

---

## 📋 Context

Three admin features have UI scaffolding on `development` but no real wiring:

1. `AdminAddLeaderScreen` lists members from a hard-coded `MOCK_MEMBERS` array and "promotes" them via a fake `toast.success`.
2. `CourseBuilderScreen` partially calls batch endpoints but uses a wrong URL on `PATCH /batches/:id`, a payload shape that diverges from API Reference v2.3.0 §7, and has no Open/Close affordances.
3. There's no service function for `PATCH /users/:uid/roles` (§4.3), which is the only endpoint that makes both "Add Leader" and "Add G12 Leader" work.

This plan closes those three gaps in one cohesive piece of work. The full admin-API gap audit (companion to this plan) lives in `.claude/_notes/admin-api-gaps-2026-05-19.md`.

- **Spec:** 008-admin-roles-and-batches
- **API Reference:** v2.3.0 §4.1 (`GET /users`), §4.3 (`PATCH /users/:uid/roles`), §7.1–§7.6 (Batches)
- **Replaces mock:** `MOCK_MEMBERS` in `AdminAddLeaderScreen.tsx`

---

## 🎯 Design Decisions

| # | Decision | Rationale | Affects |
|---|----------|-----------|---------|
| 1 | `patchUserRoles` lives in `src/services/userManagement.ts` | It's a user-scoped operation; consistent with `suspendUser` / `reactivateUser` which live in the same file | Service layer |
| 2 | Batch service functions stay in `src/services/courses.ts` (not a new `batches.ts`) | The existing batch funcs already live there; splitting now adds churn without a payoff. Revisit if cell-side batch needs grow | Service layer |
| 3 | **Pessimistic** state updates for batch Open / Close | These calls can fail with `409 INVALID_STATE`; reverting an optimistic state flip is uglier than a brief spinner. Refresh-on-success keeps the list authoritative | UI |
| 4 | UI sends `{ add: [role] }` with empty `remove` — one role at a time | Matches the screen's affordance (admin picks Leader OR G12, never both). Keeps blast radius small and the 403 path easy to reason about | UI |
| 5 | `BatchPayload` migration: **delete** `startDate` / `endDate` (don't keep for transition) | The deployed v2 backend doesn't accept them. There's only one caller (`CourseBuilderScreen`), and TypeScript will catch any read sites at compile time. Cleaner to do it all at once. Re-add as backend-divergence note in `CLAUDE.md` only if backend testing shows the fields linger | Types, Course Builder |
| 6 | Field migration: rename `state: 'draft' \| 'open' \| 'closed'` stays — spec confirms | No work needed, just documenting | Types |
| 7 | User search debounce: **250 ms**, min 2 chars | Standard for typeahead; avoids hammering the API on every keystroke. Below 250 ms felt twitchy in `CoursesScreen` (existing similar pattern) | UI |
| 8 | "Create new member" mode in `AdminAddLeaderScreen` stays mocked with `toast.info('Coming soon')` | Explicitly out of scope per the spec; requires a different endpoint shape (`POST /auth/register` from admin side or a new admin-invite endpoint) | UI |
| 9 | No global Zustand store for batches or user-roles | Both flows are short-lived screens; local `useState` is enough. Course Builder already re-fetches on focus | State |
| 10 | Surface 409 error messages **verbatim** from the API (e.g. "Only a DRAFT batch can be opened.") rather than re-phrasing | Matches the existing `ApiError.message` convention in the codebase; users get the same wording the spec documents | UX |

---

## 🚀 Implementation Steps

### Phase 1: Service Layer (`src/services/`)

**`src/services/userManagement.ts`**
- [ ] Add type `PatchUserRolesBody = { add?: string[]; remove?: string[] }`
- [ ] Add type `PatchUserRolesResult = { uid: string; roles: string[] }`
- [ ] Add `patchUserRoles(uid: string, body: PatchUserRolesBody): Promise<ApiResult<PatchUserRolesResult>>` — `PATCH /users/:uid/roles`, tag `'users.patchRoles'`

**`src/services/courses.ts`** (existing batch section, lines ~156–220)
- [ ] **Type updates** on `ApiAdminBatch`:
  - Add `scheduledOpenAt: string | null`
  - Add `capacity: number | null`
  - **Remove** `startDate` and `endDate`
- [ ] **Type updates** on `BatchPayload`:
  - Add `scheduledOpenAt?: string | null`
  - Add `capacity?: number | null`
  - **Remove** `startDate` and `endDate`
- [ ] Fix `updateAdminBatch` URL: `PATCH /batches/${batchId}` (drop the `courseId` arg from the signature)
- [ ] Verify whether `deleteAdminBatch` is actually called — if no, delete it; the v2 spec has no DELETE batch endpoint. If yes, leave a TODO comment and flag in the PR description
- [ ] Add `getBatchById(batchId: string)` → `GET /batches/:id`, tag `'batches.getById'`
- [ ] Add `openBatch(batchId: string)` → `POST /batches/:id/open`, tag `'batches.open'`
- [ ] Add `closeBatch(batchId: string)` → `POST /batches/:id/close`, tag `'batches.close'`

### Phase 2: State (`src/store/`)
- [ ] **No store changes.** Confirmed by Design Decision #9.

### Phase 3: UI Wiring (`src/screens/admin/`)

**`AdminAddLeaderScreen.tsx`**
- [ ] Delete the `MOCK_MEMBERS` constant and its references
- [ ] Add `useState` for `users: ApiUser[]`, `loadingUsers: boolean`, `searchError: ApiError | null`
- [ ] Add a debounced effect (`useEffect` + `setTimeout` 250 ms) on the `q` state that calls `listUsers({ q, roles: 'member' })` when `q.length >= 2`; set `users` to `result.data.items`
- [ ] Wire the result list to `users` instead of `MOCK_MEMBERS`; show `loadingUsers` spinner inline, empty-state copy from spec
- [ ] In the Confirm handler:
  - Call `patchUserRoles(selectedUid, { add: [role] })`
  - On `200`, `toast.success(`Added ${user.firstName} ${user.lastName} as ${roleLabel}.`)` then `onBack()`
  - On `ApiError.code === 'FORBIDDEN'` (403), `toast.error('Not allowed to assign that role.')`, stay on screen
  - On `ApiError.code === 'USER_NOT_FOUND'` (404), `toast.error('User not found.')`, `onBack()`
  - On other `ApiError`, generic toast with `err.message`
- [ ] Disable Confirm button while the call is in flight; show spinner on it
- [ ] Leave the `mode === 'create'` branch with its existing `toast.info('Inviting members is coming soon.')` placeholder

**`CourseBuilderScreen.tsx`**
- [ ] Audit existing batch rendering to find all reads of `startDate` / `endDate`; replace with `scheduledOpenAt` (display as "Auto-opens at <date>") and `capacity` ("Capacity: <n>" or "No cap")
- [ ] Add an Open button on rows where `state === 'draft'`; on press → `openBatch(batch.id)` → await → re-fetch via `listAdminBatches`. Show inline spinner during the call
- [ ] Add a Close button on rows where `state === 'open'`; same pattern with `closeBatch`
- [ ] Disable the existing Edit affordance when `state !== 'draft'` (per spec §7.4 lock)
- [ ] On 409 from open/close, `toast.error(err.message)` verbatim and refresh the list
- [ ] Update the create-batch form to expose `scheduledOpenAt` (date-time picker, optional) and `capacity` (number input, optional); remove `startDate` / `endDate` inputs

### Phase 4: Edge Cases & Polish

- [ ] **Add Leader / G12** — empty search returns no results → empty-state copy from spec
- [ ] **Add Leader / G12** — offline (`ApiError.code === 'NETWORK_ERROR'`) → toast, keep Confirm enabled for retry
- [ ] **Batch lifecycle** — Open/Close errors don't optimistically change state (Design Decision #3)
- [ ] **Batch edit lock** — verify the existing date pickers are properly disabled visually (greyed) when `state !== 'draft'`, not just non-functional
- [ ] **Dark mode** — both screens already use `useColors`; verify nothing was inlined as a side-effect of the changes
- [ ] **No `console.error`** — ensure all error paths are toasted, not logged

### Phase 5: Manual Test on Device

- [ ] Start Metro: `npx expo start --lan --clear`
- [ ] Run on Android via Expo Go (primary), sanity-check on iOS sim
- [ ] **Promote Leader (happy)** — sign in as admin → Add Leader → search "anjali" → real user → pick Leader → confirm → toast → user shows in `GET /users?roles=leader` (verify in DebugPanel or admin Users list)
- [ ] **Promote G12 (happy)** — same flow, role=G12 → toast → user shows in `GET /users?roles=g12`
- [ ] **Forbidden role assignment** — if dataset includes a target the admin can't touch, attempt → 403 toast, stays open
- [ ] **Create batch with scheduledOpenAt** — set scheduled time 5 min ahead → wait ≤15 min → state flips to `open` (verify by re-opening the course)
- [ ] **Manual Open** — create draft batch → Open → state flips → button switches to Close
- [ ] **409 on Open already-open** — call Open twice quickly → second hit returns 409 → verbatim error toast
- [ ] **Edit lock** — open batch with active enrollments → try to edit date → 409
- [ ] **Background → foreground** — leave the app mid-flow, come back; no crash, state preserved

---

## 📁 Key Files

| File | Change | Notes |
|------|--------|-------|
| `src/services/userManagement.ts` | modified | + `patchUserRoles` + 2 types |
| `src/services/courses.ts` | modified | Fix `updateAdminBatch` URL; + `getBatchById`, `openBatch`, `closeBatch`; realign `ApiAdminBatch`/`BatchPayload` |
| `src/screens/admin/AdminAddLeaderScreen.tsx` | modified | Drop `MOCK_MEMBERS`; wire `listUsers` + `patchUserRoles` |
| `src/screens/admin/CourseBuilderScreen.tsx` | modified | New field shape; Open / Close buttons; edit lock |
| `.claude/_specs/008-admin-roles-and-batches.md` | updated at end | Status → shipped |
| `.claude/_notes/admin-api-gaps-2026-05-19.md` | updated at end | Move integrated rows up the table |

---

## 🧪 Manual Test Plan

_No automated test suite exists; verify on a real device or Expo Go._

- [ ] Start Metro: `npx expo start --lan --clear`
- [ ] Run on Android via Expo Go
- [ ] **Happy path 1:** Admin search → promote to Leader → user roles updated
- [ ] **Happy path 2:** Admin search → promote to G12 → user roles updated
- [ ] **Happy path 3:** Admin creates batch with `scheduledOpenAt` → batch auto-opens within 15 min
- [ ] **Happy path 4:** Admin manually opens a draft batch → state → `open`
- [ ] **Happy path 5:** Admin manually closes an open batch → state → `closed`
- [ ] **Error path 1:** Try to promote a user that already has the role (or `403 FORBIDDEN`) → toast, stays open
- [ ] **Error path 2:** Try to Open an already-open batch → `409 INVALID_STATE`, verbatim toast
- [ ] **Error path 3:** Edit batch with active enrollments → date change rejected with 409
- [ ] Toggle dark mode mid-flow on both screens
- [ ] Background → foreground the app on each screen (no crash, no lost selection)

---

## ✅ Verification Checklist

- [ ] `npx tsc --noEmit` passes (no TypeScript errors)
- [ ] No `console.error` introduced
- [ ] No leftover `toast.info('… coming soon')` on the wired flows (the `mode === 'create'` placeholder is intentional and documented)
- [ ] Loading + error UI states present on both screens
- [ ] All 10 design decisions implemented (or deliberately deferred with a `(?)` note)
- [ ] All 5 phases completed
- [ ] Spec status updated to `shipped`
- [ ] `.claude/_notes/admin-api-gaps-2026-05-19.md` updated to reflect newly-integrated endpoints
- [ ] PR description references this spec (008) and targets `development`

---

## 📝 Progress Tracking

**Status legend:**
- 🟡 Draft — Planning stage
- 🔵 In Progress — Implementation started
- 🟢 Complete — All phases done
- 🔴 Blocked — Waiting on dependency

**Current Phase:** Phase 1 (Service Layer)
**Completion:** 0%

---

## 📌 Notes

- **Open question on `deleteAdminBatch`:** the function exists in `courses.ts` today but the v2.3.0 spec has no DELETE batch endpoint. Phase 1 audits whether anyone calls it. If yes, this becomes a backend question (does the deployed API still accept DELETE?); if no, we delete the dead function in the same PR.
- **`scheduledOpenAt` auto-open is a backend Scheduled Job:** the spec says the job polls every 15 min, so manual testing for the auto-open path needs patience. Use **Manual Open** for fast iteration.
- **Role-change matrix (§4.3) self-checks at the API tier:** the screen doesn't need to know which roles each caller can assign. If the API returns 403, just show the message. Do not pre-disable buttons based on the caller's role.
- **No follow-up specs spawned by this work:** all out-of-scope items (Role Requests, Cell Groups, Cell Reports, Analytics, Notifications, Lessons CRUD, course restore, per-user audit log) are documented in `008-admin-roles-and-batches.md §Out of Scope` and sized in `.claude/_notes/admin-api-gaps-2026-05-19.md`.
- **CLAUDE.md update at end:** if the `startDate`/`endDate` divergence turns out to be a real backend behaviour (not a frontend-only mistake), add it to CLAUDE.md's "API compatibility notes" section.
