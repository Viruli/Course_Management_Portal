# Sprint 2: Service Layer — Profile

**Plan:** [`.claude/_plan/2026-05-19-auth-flow-v2.md`](../../_plan/2026-05-19-auth-flow-v2.md)
**Spec:** [`.claude/_specs/009-auth-flow-v2.md`](../../_specs/009-auth-flow-v2.md)
**Branch:** `feat/auth-flow-v2`
**Status:** 🟢 Complete
**Estimated:** 2 hours · **Actual:** ___
**Started:** 2026-05-19T10:00:00Z · **Completed:** ___

---

## 🎯 Sprint Goal
Add all new V2 profile endpoints to `profile.ts`: avatar upload, provider link/unlink, FCM token register/deregister, notification preference update, and `preferredLanguage` in the update payload.

---

## 📋 Tasks

- [x] Add `preferredLanguage` to `UpdateProfilePayload`
- [x] Add `uploadAvatar(photoUri: string, mimeType: 'image/jpeg' | 'image/png')` → `POST /me/avatar` multipart/form-data; field name `photo`; use raw `fetch` (not `apiFetch`) following the pattern in `src/services/attachments.ts`; return `{ profilePhotoUrl: string }`; max 2 MB validation before upload
- [x] Add `linkProvider(provider: 'google' | 'apple', idToken: string)` → `POST /me/providers/link`; return `{ providers: string[] }`
- [x] Add `unlinkProvider(provider: 'google' | 'apple')` → `DELETE /me/providers/:provider`; return `{ providers: string[] }`; handle `INVALID_STATE`
- [x] Add `registerFcmToken(token: string): Promise<void>` → `POST /me/fcm-token`; fire-and-forget wrapper — catches all errors, never throws
- [x] Add `deregisterFcmToken(token: string): Promise<void>` → `DELETE /me/fcm-token`; same fire-and-forget wrapper
- [x] Add `updateNotificationPreferences(prefs: { email: boolean; push: boolean })` → `PATCH /me/notifications/preferences`; return `{ email: boolean; push: boolean }`

---

## 📁 Files to Touch

**New:** none

**Modified:**
- `src/services/profile.ts` — all changes above

**Deleted:** none

---

## 🔗 Dependencies
- **Requires:** none (pure service layer; can run in parallel with Sprint 1)
- **Blocks:** Sprint 3 (profileStore), Sprint 5 (profile screens)
- **External:** Backend + Expo Go for smoke tests

---

## ✅ Acceptance Criteria
- [ ] All tasks above checked off
- [ ] `npx tsc --noEmit` passes
- [ ] No new `console.error` introduced
- [ ] `uploadAvatar` uses raw `fetch` (not `apiFetch`) — no `Content-Type: application/json` header
- [ ] `registerFcmToken` / `deregisterFcmToken` never throw regardless of network or API error
- [ ] `unlinkProvider` throws `ApiError` with code `INVALID_STATE` when the last provider is removed

---

## 🧪 Verification
```bash
npx tsc --noEmit
```

Manual smoke test (requires backend + image picker):
- [ ] Call `uploadAvatar` with a valid image URI → `profilePhotoUrl` returned in response
- [ ] Call `registerFcmToken('fake-token')` — confirm it resolves silently, no error surfaced
- [ ] Call `updateNotificationPreferences({ email: false, push: true })` → response reflects updated prefs

---

## 📝 Notes
- `uploadAvatar` pattern: read `src/services/attachments.ts` before implementing — use the exact same raw-fetch approach with `FormData`. Field name must be `photo` (not `file`).
- `registerFcmToken` / `deregisterFcmToken` should be fire-and-forget at the function level — wrap the `apiFetch` call in `try/catch` and swallow all errors so callers don't need to handle them.
- The `DELETE /me/fcm-token` endpoint requires a body `{ "token": "..." }`. Some HTTP clients drop the body on DELETE — verify this works with the TCCR backend before relying on it.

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

**Next:** [`sprint-03-profile-store.md`](./sprint-03-profile-store.md)
