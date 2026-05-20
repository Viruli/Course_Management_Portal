# User-Management Features — API Backing Check

**Date:** 2026-05-20
**Features audited:** the three additions delivered earlier today
  1. *Promote to G12 Leader* / *Promote to Leader* buttons in `UserDetailScreen`'s Account section
  2. "Add New Member" button on `UsersScreen`
  3. `AddNewMemberScreen` — form + two role-buttons at the bottom

**Source docs checked:**
- `.claude/Blueprint/TCCR_System_Blueprint.md` (v2.0.0, authoritative per CLAUDE.md)
- `.claude/Blueprint/blueprint_mobile.md` (older, kept for legacy CMP context)
- `.claude/_specs/008-admin-roles-and-batches.md` — current branch's spec
- `.claude/_specs/007-user-management.md` — prior user-management spec
- `.claude/_sprints/admin-roles-and-batches/sprint-01-service-layer.md` …`sprint-04-edge-cases-and-polish.md`
- `.claude/_notes/admin-api-gaps-2026-05-19.md`

There is **no `SPEC.md`** file in the repo; the user-facing spec lives under `_specs/`. Treating "SPEC.md" as the latest in-scope spec, `008-admin-roles-and-batches.md`.

---

## Feature 1 — Promote buttons on UserDetailScreen

### Backed by
- **`PATCH /users/:uid/roles`** — API Reference v2.3.0 §4.3, spec 008 §A.2 (lines 36–53), sprint-01 line 23 (status: done 2026-05-19), `userManagement.patchUserRoles` already exists.

### Verification against spec 008 §A.2

| Spec requirement | Implementation | ✓ |
|---|---|---|
| Request body shape `{ "add": [role], "remove": [...] }` | `patchUserRoles(uid, { add: [role] })` | ✓ |
| `403 FORBIDDEN` → toast + keep screen open | `if (err.code === 'FORBIDDEN') toast.error(...)` — no navigation | ✓ |
| `404 USER_NOT_FOUND` → toast + pop back | Now toasts **and** calls `navigation.goBack()` (fixed in this session — was missing) | ✓ |
| `409 LAST_SUPER_ADMIN` → defensive guard | Added defensive branch toasting the error | ✓ |
| Use the response's `roles[]` to refresh local state | Now reads `result.data.roles`, picks the most senior, falls back to the role just added | ✓ |
| Allowed roles for `admin` caller: `student / leader / g12` | Buttons hidden when target is already `leader` / `g12` / `admin`; `super` already excluded upstream by `canManageAccount` | ✓ |

**Action taken in this session:** added `navigation.goBack()` on USER_NOT_FOUND (was missing), added defensive LAST_SUPER_ADMIN branch, and switched to consuming the response's `roles[]` array. The feature is now strictly spec-compliant.

---

## Feature 2 — "Add New Member" button on UsersScreen

### Backed by
No API call — it's pure navigation (`navigation.navigate('AddNewMember')`).

No spec required for a button that opens another screen. No gap.

---

## Feature 3 — `AddNewMemberScreen` form submit

### Backed by
**Nothing.** No endpoint in any of the specs, sprints, or blueprints covers an admin-issued "invite a new member with a role" flow.

### What the docs explicitly say about this

1. **`.claude/_specs/008-admin-roles-and-batches.md` line 182** (current spec):
   > Still mocked: the "Create new member" mode in the same screen (sends an invite email) — that requires `POST /auth/register` from the admin side or a yet-undefined endpoint; **defer**.

2. **`.claude/_specs/008-admin-roles-and-batches.md` line 190** (Out of Scope section):
   > `AdminAddLeaderScreen` "create" mode — needs a different endpoint shape; defer.

3. **`.claude/_plan/2026-05-19-admin-roles-and-batches.md` line 38**:
   > "Create new member" mode in `AdminAddLeaderScreen` stays mocked with `toast.info('Coming soon')` — Explicitly out of scope per the spec; requires a different endpoint shape (`POST /auth/register` from admin side or a new admin-invite endpoint).

The current `AddNewMemberScreen` is the next-generation rewrite of the same "create new member" UX that has been deferred at least twice. The constraint hasn't changed.

### Endpoints that exist today but don't fit cleanly

| Endpoint | Why it doesn't fit |
|---|---|
| **`POST /auth/register`** (`auth.registerStudent`) | Public sign-up, rate-limited 10/hr (Blueprint §22, line 2186). Requires a `password` field the admin form doesn't ask for. Behaviour when called with an admin token is **undefined** in the spec. Even if it worked, it would create a `roles=['member']` account (Blueprint line 733) requiring a follow-up `PATCH /users/:uid/roles` to add `'leader'` or `'g12'`. Would also need either an invite-email mechanism (doesn't exist) or for the admin to manually share the temporary password. |
| **`POST /super-admin/admins`** (`admins.createAdmin`) | Super-admin only and creates an admin account, not a member. Wrong role hierarchy for what the new screen is trying to do. |
| **`POST /role-requests`** | Member-initiated promotion request, not an admin-issued invite. Wrong direction. |

### What's actually needed

A new endpoint in the API Reference, conceptually something like:

```
POST /admin/users/invite
Auth: admin or super_admin
Body: { firstName, lastName, email, phone?, role: 'leader' | 'g12' | 'member' | 'student' }
Response: { uid, email, inviteToken, ... }
Side effect: sends an email with the magic invite link the member uses to set their password.
```

This is the shape spec 008 hints at when it says "a new admin-invite endpoint." It isn't drafted yet.

### Current frontend state

The form is fully built, type-safe (`NewMemberDraft`), validated (required first/last name + valid email), with a per-button loading state. On submit it toasts:

> "Invite for {name} ({role}) — backend endpoint not yet available."

Inside `handlePromote` there's a clearly-marked comment block showing exactly what the call will look like once the endpoint lands:

```ts
// await inviteMember({
//   firstName: draft.firstName.trim(),
//   lastName:  draft.lastName.trim(),
//   email:     draft.email.trim(),
//   phone:     draft.phone.trim() || undefined,
//   role,
// });
```

When the backend endpoint exists, the wire-up is replacing the `setTimeout` with that real call, plus adding `inviteMember(...)` to `src/services/userManagement.ts` (the natural home, since it's a user-scoped admin operation).

---

## Missing APIs — consolidated list for backend

These need a backend decision before the corresponding frontend can be considered shipped.

| # | Endpoint (proposed) | Used by | Notes |
|---|---|---|---|
| 1 | `POST /admin/users/invite` (or equivalent) — admin-issued invite-with-role | `AddNewMemberScreen.handlePromote` | See "What's actually needed" above for proposed body/response. Spec 008 explicitly defers this. |

That's the only gap from the three features delivered today. Everything else is wired and spec-compliant.

### Related gaps already tracked elsewhere

These showed up in the wider audit (`.claude/_notes/admin-role-audit-2026-05-20.md` §4) but are unrelated to the three new features:

- `DELETE /courses/:id/batches/:bid` — frontend uses it but absent from API Reference v2.3.0 §7
- Audit log `category` filter — UI tabs need backend to populate the field
- Admin enrolments `?status=…` — 500s; client-side workaround in place

---

## Recommended next steps

1. **Open a backend ticket** for the invite endpoint. Reference §A.2 of spec 008 for the existing role-grant pattern; the new endpoint is the *creation* analogue.
2. **Once the backend ships it**, the frontend change is ~10 lines:
   - Add `inviteMember(payload)` to `src/services/userManagement.ts`
   - Replace the `setTimeout` in `AddNewMemberScreen.handlePromote` with the real call
   - Map error codes (`EMAIL_EXISTS`, `INVALID_ROLE`, `RATE_LIMITED`, etc.) to inline messages, mirroring the pattern in `CreateAdminScreen`
3. **Optional today**: file the gap in `.claude/_notes/admin-api-gaps-2026-05-19.md` "Not integrated — deferred to future specs" table so it joins the existing tracked gaps and gets surfaced in future audits.
