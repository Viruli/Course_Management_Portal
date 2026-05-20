# Sprint 1: Service Layer — Auth

**Plan:** [`.claude/_plan/2026-05-19-auth-flow-v2.md`](../../_plan/2026-05-19-auth-flow-v2.md)
**Spec:** [`.claude/_specs/009-auth-flow-v2.md`](../../_specs/009-auth-flow-v2.md)
**Branch:** `feat/auth-flow-v2`
**Status:** 🟢 Complete
**Estimated:** 2 hours · **Actual:** 0.3 h
**Started:** 2026-05-19T09:53:17Z · **Completed:** 2026-05-19T10:00:00Z

---

## 🎯 Sprint Goal
Extend `auth.ts` with `preferredLanguage` in registration, OTP verification, Google/Apple federated sign-in, and rename `registerStudent` → `registerMember` with a backward-compat alias.

---

## 📋 Tasks

- [x] Add `preferredLanguage?: 'si' | 'ta' | 'en'` to `RegisterPayload` interface
- [x] Rename export `registerStudent` → `registerMember`; add `export const registerStudent = registerMember` alias so existing callers don't break
- [x] Add `verifyPasswordResetOtp(email: string, otp: string)` → `POST /auth/password-reset/verify`; typed error codes `INVALID_OTP`, `OTP_EXPIRED`, `OTP_MAX_ATTEMPTS`
- [x] Add `signInWithGoogle(googleIdToken: string, preferredLanguage?: string): Promise<LoginResult>` → `POST /auth/federated/google` → `signInWithCustomToken(firebaseToken)` → `GET /me` → return `LoginResult` (same shape as `loginUser`)
- [x] Add `signInWithApple(appleIdToken: string, preferredLanguage?: string): Promise<LoginResult>` — same flow as Google
- [x] Handle `FEDERATED_TOKEN_INVALID` in both federated functions: throw `ApiError` with code `FEDERATED_TOKEN_INVALID` so callers can surface the right message

---

## 📁 Files to Touch

**New:** none

**Modified:**
- `src/services/auth.ts` — all changes above

**Deleted:** none

---

## 🔗 Dependencies
- **Requires:** none (pure service layer)
- **Blocks:** Sprint 4 (auth screens wiring)
- **External:** Backend running for manual smoke test; Expo Go on device

---

## ✅ Acceptance Criteria
- [ ] All tasks above checked off
- [ ] `npx tsc --noEmit` passes
- [ ] No new `console.error` introduced
- [ ] `RegisterPayload` has `preferredLanguage` field
- [ ] `registerStudent` still importable (alias) — no existing import sites broken
- [ ] `verifyPasswordResetOtp` throws typed `ApiError` on `INVALID_OTP`, `OTP_EXPIRED`, `OTP_MAX_ATTEMPTS`
- [ ] `signInWithGoogle` / `signInWithApple` return a `LoginResult` on success

---

## 🧪 Verification
```bash
npx tsc --noEmit
```

Manual smoke test (requires backend):
- [ ] Call `verifyPasswordResetOtp` with a wrong OTP — confirm `ApiError.code === 'INVALID_OTP'`
- [ ] Call `signInWithGoogle` with an invalid token — confirm `ApiError.code === 'FEDERATED_TOKEN_INVALID'`

---

## 📝 Notes
- The `signInWithGoogle` / `signInWithApple` functions must call `signInWithCustomToken(auth, firebaseToken)` (Firebase JS SDK), then `getIdToken()` from the resulting credential, then `GET /me` with that token — same three-step pattern as `loginUser`.
- Import `signInWithCustomToken` from `firebase/auth` — already available since we use the Firebase JS SDK.
- `registerMember` is the new canonical name; `registerStudent` alias exists only for backward compat and should be flagged for removal in a future cleanup.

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

**Next:** [`sprint-02-service-profile.md`](./sprint-02-service-profile.md)
