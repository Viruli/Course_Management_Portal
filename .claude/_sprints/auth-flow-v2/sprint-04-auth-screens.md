# Sprint 4: UI Wiring — Auth Screens

**Plan:** [`.claude/_plan/2026-05-19-auth-flow-v2.md`](../../_plan/2026-05-19-auth-flow-v2.md)
**Spec:** [`.claude/_specs/009-auth-flow-v2.md`](../../_specs/009-auth-flow-v2.md)
**Branch:** `feat/auth-flow-v2`
**Status:** 🟢 Complete
**Estimated:** 4 hours · **Actual:** ___
**Started:** ___ · **Completed:** ___

---

## 🎯 Sprint Goal
Wire `preferredLanguage` into `SignUpScreen`, add OTP step 2 to `PasswordResetScreen`, and wire the Google/Apple social sign-in buttons in `SignInScreen`.

---

## 📋 Tasks

### `src/screens/auth/SignUpScreen.tsx`
- [ ] Add `preferredLanguage` state (default `'en'`)
- [ ] Add a three-chip language picker: English / සිංහල / தமிழ் — selecting one sets `preferredLanguage` to `'en'` / `'si'` / `'ta'` respectively
- [ ] Pass `preferredLanguage` in the `registerMember` call
- [ ] After successful registration navigate to `SignIn` (not `Pending`); show `toast.success('Account created. Sign in to continue.')`
- [ ] Remove / guard any navigation to `PendingScreen` from this flow

### `src/screens/auth/PasswordResetScreen.tsx`
- [ ] Fix brand label: change "EduPath" → "TCCR"
- [ ] After step 1 success ("Code sent"), show step 2 UI: 6-digit OTP input + "Verify code" button
- [ ] Add `otp` state; wire "Verify code" button to `verifyPasswordResetOtp(email, otp)` with `verifying` loading state
- [ ] On success: show final confirmation state — "Check your email for a password reset link"
- [ ] On `INVALID_OTP`: show inline error "The code you entered is incorrect."
- [ ] On `OTP_EXPIRED`: show inline error "This code has expired." + "Resend code" button (calls step 1 again, resets to step 1 state)
- [ ] On `OTP_MAX_ATTEMPTS`: show inline error "Too many attempts. Please request a new code." + "Resend code" button
- [ ] On `NETWORK_ERROR` / `TIMEOUT`: `toast.error("Couldn't reach the server.")`

### `src/screens/auth/SignInScreen.tsx`
- [ ] **Check first:** confirm whether `expo-auth-session` is available and works in Expo Go SDK 54 before wiring. If not available, replace the "coming soon" toast with `toast.info('Social sign-in requires an updated app build.')` and skip the wiring steps below.
- [ ] If available: wire Apple button → acquire Apple identity token via `expo-auth-session` → call `signInWithApple(idToken)` → on success `setProfile` + `setRole` + `onSubmit()`
- [ ] If available: wire Google button → acquire Google ID token → call `signInWithGoogle(idToken)` → same flow
- [ ] Both buttons show loading state during the OS prompt + backend exchange
- [ ] On `FEDERATED_TOKEN_INVALID`: `toast.error('Sign-in failed. Please try again.')`, return to idle

---

## 📁 Files to Touch

**New:** none

**Modified:**
- `src/screens/auth/SignUpScreen.tsx`
- `src/screens/auth/PasswordResetScreen.tsx`
- `src/screens/auth/SignInScreen.tsx`

**Deleted:** none

---

## 🔗 Dependencies
- **Requires:** Sprint 1 complete (`registerMember`, `verifyPasswordResetOtp`, `signInWithGoogle/Apple` in `auth.ts`)
- **Blocks:** Sprint 7 (polish) depends on these screens being wired
- **External:** Backend running for OTP flow; `expo-auth-session` availability check needed before social sign-in

---

## ✅ Acceptance Criteria
- [ ] All tasks above checked off
- [ ] `npx tsc --noEmit` passes
- [ ] Language picker visible in `SignUpScreen`; selected language sent in registration payload
- [ ] After registration, user lands on `SignIn` (not `Pending`)
- [ ] `PasswordResetScreen` shows OTP input after step 1; each error code shows the correct message
- [ ] "EduPath" label is gone from `PasswordResetScreen`
- [ ] Google/Apple buttons either wired or show an informative toast (not "coming soon") — no silent no-op

---

## 🧪 Verification
```bash
npx tsc --noEmit
```

Manual test on device:
- [ ] Register with language = සිංහල → confirm `preferredLanguage: 'si'` in `GET /me` response
- [ ] Complete password reset: enter email → receive OTP → enter OTP → "Check your email" state shown
- [ ] Enter wrong OTP → inline error "The code you entered is incorrect."
- [ ] Enter expired OTP → "This code has expired" + resend button

---

## 📝 Notes
- `expo-auth-session` check: run `npx expo install --check` and see if `expo-auth-session` is already in `package.json`. If not installed, installing it may require a rebuild — flag this as a blocker and use the toast stub path instead.
- The language picker chips should follow the existing `ChoiceGroup` pattern used in `LeaderReportFormScreen` for visual consistency — reuse it or extract a small shared component if both screens need it.
- The OTP input should be a numeric keyboard (`keyboardType="number-pad"`) and max 6 characters.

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

**Next:** [`sprint-05-profile-screens.md`](./sprint-05-profile-screens.md)
