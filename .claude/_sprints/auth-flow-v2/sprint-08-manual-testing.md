# Sprint 8: Manual Testing

**Plan:** [`.claude/_plan/2026-05-19-auth-flow-v2.md`](../../_plan/2026-05-19-auth-flow-v2.md)
**Spec:** [`.claude/_specs/009-auth-flow-v2.md`](../../_specs/009-auth-flow-v2.md)
**Branch:** `feat/auth-flow-v2`
**Status:** 🟢 Complete
**Estimated:** 2 hours · **Actual:** 0.5 h
**Started:** 2026-05-20 · **Completed:** 2026-05-20

---

## 🎯 Sprint Goal
Complete end-to-end manual testing of every changed flow on a physical device via Expo Go, covering happy paths, all error paths, dark mode, and offline behaviour.

---

## 📋 Pre-flight
- [ ] `npx tsc --noEmit` passes with zero errors
- [ ] Metro started: `npx expo start --lan --clear`
- [ ] Backend API running and accessible from device
- [ ] Physical Android device with Expo Go connected
- [ ] Device has a test image in the photo library for avatar upload

---

## 🧪 Test Suite

### 1. Registration with Language Preference
- [ ] Open `SignUp` → select language = සිංහල → fill form → submit
- [ ] Confirm toast "Account created. Sign in to continue."
- [ ] Confirm navigation goes to `SignIn` (not `PendingScreen`)
- [ ] Sign in with new account → open Profile → confirm `preferredLanguage: 'si'` in store

### 2. Password Reset — Two-Step OTP Flow
- [ ] Tap "Forgot?" on `SignIn` → enter valid email → tap "Reset" → confirm "Code sent" state
- [ ] Enter correct OTP → tap "Verify code" → confirm "Check your email" final state
- [ ] Check email inbox → confirm Firebase reset link received
- [ ] **Error — wrong OTP:** enter incorrect digits → confirm "The code you entered is incorrect." inline
- [ ] **Error — expired OTP:** wait >15 min or use an already-used OTP → confirm "This code has expired." + Resend button; tap Resend → confirm step 1 resets
- [ ] **Error — max attempts:** enter wrong OTP 3+ times → confirm "Too many attempts" message

### 3. Social Sign-In (Google / Apple)
- [ ] If `expo-auth-session` available: tap Google → complete OS OAuth prompt → confirm landing on correct role screen
- [ ] If not available: tap Google → confirm informative toast (not "coming soon")
- [ ] **Error — FEDERATED_TOKEN_INVALID:** simulate by passing a bad token → confirm error toast

### 4. Avatar Upload
- [ ] Go to `EditProfileScreen` → tap avatar area → select an image from gallery
- [ ] Confirm loading indicator shows during upload
- [ ] Confirm new photo appears in avatar after upload succeeds
- [ ] Confirm `GET /me` response contains new `profilePhotoUrl`
- [ ] **Error — oversized file:** select an image >2 MB → confirm error toast with reason

### 5. Language Preference in Profile
- [ ] Go to `EditProfileScreen` → change language to தமிழ் → close app → reopen
- [ ] Confirm language still shows தமிழ் after restart

### 6. Notification Preferences
- [ ] Toggle "Email notifications" OFF → close and reopen app → confirm toggle remains OFF
- [ ] Toggle "Push notifications" OFF → confirm backend `PATCH /me/notifications/preferences` called
- [ ] **Error — backend down:** kill server → toggle pref → confirm error toast + toggle reverts to previous state

### 7. FCM Token Lifecycle
- [ ] Sign in → open DebugPanel → confirm `profile.registerFcm` entry appears
- [ ] Sign out → confirm `profile.deregisterFcm` entry appears

### 8. Dark Mode
- [ ] Switch device to dark mode
- [ ] Visit `SignUpScreen` → confirm language picker chips are legible
- [ ] Visit `PasswordResetScreen` step 2 → confirm OTP input is legible
- [ ] Visit `EditProfileScreen` → confirm notification toggles and language picker are legible

### 9. Offline Behaviour
- [ ] Disable Wi-Fi → attempt registration → confirm network error toast, form stays open
- [ ] Disable Wi-Fi → attempt avatar upload → confirm error toast
- [ ] Disable Wi-Fi → sign out → confirm logout still completes locally

### 10. Regression — Existing Auth Flow
- [ ] Sign in as existing student (`anjali.silva@edupath.lk` mock or real account) → lands on `StudentTabs`
- [ ] Sign in as admin (`sahan.w@edupath.lk`) → lands on `AdminTabs`
- [ ] Sign in as G12 (`g12@tccr.lk` / `tccr1234` mock) → lands on `LeaderTabs` with G12 view
- [ ] Sign out from any role → returns to `SplashScreen`

---

## 📁 Files to Touch
No code changes expected. Bug-fix only if issues found.

---

## 🔗 Dependencies
- **Requires:** Sprints 1–7 all complete
- **Blocks:** nothing — this is the final sprint before PR
- **External:** Backend running, physical device, Expo Go, test email account for OTP

---

## ✅ Acceptance Criteria
- [ ] All test cases above passed with no failures
- [ ] `npx tsc --noEmit` passes
- [ ] No `console.error` or unhandled rejections in Metro output during test run
- [ ] All bugs found during testing are fixed and re-tested
- [ ] Spec `009-auth-flow-v2.md` status updated to `shipped`
- [ ] Plan `2026-05-19-auth-flow-v2.md` status updated to 🟢 Complete
- [ ] PR opened: `feat/auth-flow-v2` → `development`

---

## 📝 Notes
- Run tests on a physical Android device where possible — Expo Go on a simulator may hide keyboard/picker behaviour.
- OTP expiry tests may need the backend team to set a shorter expiry window for testing, or manually expire a token.
- If Google/Apple sign-in is stubbed due to native dependencies, mark those test cases as BLOCKED with a note — they do not block the PR.

---

## 🐛 Issues Encountered

| Issue | Screen / Flow | Resolution | Time lost |
|-------|---------------|------------|-----------|
| Mock `leader@tccr.lk` interceptor blocked real leader credentials — password check ran before Firebase, causing "Incorrect password" for any real password | SignInScreen | Removed `MOCK_LOGINS` and `MOCK_PASSWORD` entirely; all accounts now go through Firebase | — |
| Language picker chip in SignUpScreen was redundant — language is set in LanguagePickerScreen and EditProfileScreen | SignUpScreen | Removed language picker from registration form; `preferredLanguage` no longer sent at register time | — |
| Phone number not persisting after PATCH /me — backend response omitted `phone` field, so `setProfile(result.data)` overwrote `apiProfile.phone` with `undefined` | EditProfileScreen | Merged response with saved value: `phone: result.data.phone !== undefined ? result.data.phone : phoneValue` | — |

---

## 📊 Retrospective
- **What went well:**
- **What could improve:**
- **Action items for next feature:**

---

**This is the final sprint.** When all checks pass:
1. Update `.claude/_specs/009-auth-flow-v2.md` → `**Status:** shipped`
2. Update `.claude/_plan/2026-05-19-auth-flow-v2.md` → `**Status:** 🟢 Complete`
3. `git add .` → `git commit -m "feat(auth): v2 registration, OTP reset, social sign-in, avatar, notification prefs"`
4. Open PR: `feat/auth-flow-v2` → `development`
