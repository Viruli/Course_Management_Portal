# Sprint 6: FCM Token Lifecycle

**Plan:** [`.claude/_plan/2026-05-19-auth-flow-v2.md`](../../_plan/2026-05-19-auth-flow-v2.md)
**Spec:** [`.claude/_specs/009-auth-flow-v2.md`](../../_specs/009-auth-flow-v2.md)
**Branch:** `feat/auth-flow-v2`
**Status:** 🟢 Complete
**Estimated:** 1 hour · **Actual:** ___
**Started:** ___ · **Completed:** ___

---

## 🎯 Sprint Goal
Register an FCM token after every successful login and deregister it on logout — fire-and-forget, never blocking the UI.

---

## 📋 Tasks

- [ ] **Check first:** confirm whether `expo-notifications` (`Notifications.getExpoPushTokenAsync()` or `getDevicePushTokenAsync()`) works in Expo Go SDK 54 without a custom dev client. If it does not work in Expo Go, implement the calls but wrap them in a guard that silently skips if token acquisition fails — leave a `// TODO: requires custom dev client` comment.
- [ ] In `loginUser` (after `setRole` is returned to the caller) — in `src/screens/auth/SignInScreen.tsx` or in `AuthFlow.tsx` after the `onSubmit()` call — call `registerFcmToken(token)` fire-and-forget (no `await`, no error handling shown to user)
- [ ] In `performLogout` (in `src/services/auth.ts`, before `POST /auth/logout`) — call `deregisterFcmToken(token)` fire-and-forget
- [ ] Ensure the FCM token is obtained from `expo-notifications` (or stubbed to a placeholder string if unavailable), not hardcoded

---

## 📁 Files to Touch

**New:** none

**Modified:**
- `src/services/auth.ts` — add `deregisterFcmToken` call in `performLogout`
- `src/screens/auth/SignInScreen.tsx` OR `src/navigation/AuthFlow.tsx` — add `registerFcmToken` call after successful login

**Deleted:** none

---

## 🔗 Dependencies
- **Requires:** Sprint 2 (`registerFcmToken`, `deregisterFcmToken` in `profile.ts`)
- **Blocks:** none (fire-and-forget; no downstream dependency)
- **External:** `expo-notifications` package — check availability before implementing

---

## ✅ Acceptance Criteria
- [ ] All tasks above checked off
- [ ] `npx tsc --noEmit` passes
- [ ] `registerFcmToken` is called after login — confirmed via DebugPanel `profile.registerFcm` tag
- [ ] `deregisterFcmToken` is called during logout — confirmed via DebugPanel tag
- [ ] Neither call blocks or shows an error if it fails

---

## 🧪 Verification
```bash
npx tsc --noEmit
```

Manual test on device:
- [ ] Sign in → open DebugPanel → confirm `profile.registerFcm` entry appears
- [ ] Sign out → confirm `profile.deregisterFcm` entry appears in DebugPanel before sign-out completes
- [ ] Disable Wi-Fi → sign out → confirm logout still completes (FCM error swallowed)

---

## 📝 Notes
- If `expo-notifications` is not usable in Expo Go: use `'expo-go-stub-token'` as a placeholder string for now. The backend will accept any string. Real tokens require a custom dev client build.
- Place the `registerFcmToken` call **after** navigation has completed (i.e., after `onSubmit()`) to avoid delaying the route transition.
- Place `deregisterFcmToken` in `performLogout` **before** `signOut(auth)` so the token is still valid when the backend call is made.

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

**Next:** [`sprint-07-edge-cases-polish.md`](./sprint-07-edge-cases-polish.md)
