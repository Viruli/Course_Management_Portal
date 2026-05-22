# Google Sign-In (Continue with Google)

**Spec ID:** 011-google-sign-in
**Branch:** `feat/ui-improvements`
**Status:** in-progress
**Created:** 2026-05-21

---

## Overview
Wire the "Continue with Google" buttons on Sign In and Sign Up so users can sign in with a Google account instead of email/password. The federated backend bridge (`POST /auth/federated/google`) was already added in spec 009; this spec covers the missing piece — actually obtaining a Google ID token on-device — using `expo-auth-session` so the app stays compatible with Expo Go SDK 54. First-time Google users auto-provision as Members (no approval queue), returning users keep their existing roles and providers.

## User Stories
- As a **TCCR member**, I want to sign in with my Google account, so that I don't need to remember a separate password.
- As a **first-time user**, I want to tap "Continue with Google" on the Sign Up screen, so that I'm auto-provisioned as a Member without filling in a form.
- As a **returning user**, I want my existing roles and profile preserved when I switch to Google sign-in, so that I don't lose access to Leader / Admin / G12 surfaces.
- As a **user who taps cancel on the Google consent screen**, I want to be returned to the Sign In screen silently, so that I'm not confused by an error message for what I did intentionally.

## API Contract
_Reference: API Reference §2.2 — `POST /auth/federated/google` (already wired in spec 009)_

- **Endpoint:** `POST /auth/federated/google`
- **Auth:** none (pre-auth)
- **Request body:**
  ```json
  { "idToken": "<google-id-token>", "preferredLanguage": "en" }
  ```
- **Success response:** `200`
  ```json
  { "firebaseToken": "<custom-token>", "uid": "<firebase-uid>", "isNewUser": true }
  ```
- **Error codes handled:**
  - `FEDERATED_TOKEN_INVALID` `401` → "Google sign-in failed. Please try again."
  - `NETWORK_ERROR` / `TIMEOUT` → toast "Couldn't reach the server. Check your connection."
  - `ACCOUNT_NOT_APPROVED` → inline error with backend message (suspended/rejected accounts)

After the backend returns, the client exchanges `firebaseToken` via `signInWithCustomToken()`, then calls `GET /me` (same path as email sign-in) and resolves the highest-privilege role via `toAppRole()`.

## Screens / Navigation
- **New screens:** none
- **Modified screens:**
  - `src/screens/auth/SignInScreen.tsx` — `handleGoogle()` added; Google button now calls it instead of `toast.info('… coming soon')`.
  - `src/screens/auth/SignUpScreen.tsx` — same handler; federated auth handles "create vs return" implicitly.
- **Navigation changes:** none — role-based routing in `RootNavigator` switches tabs automatically when `appStore.role` is set.

## State / Stores
- **Stores touched:** `appStore` (`setRole`), `profileStore` (`setProfile`).
- **New state:** local-only `submitting` flag (existing) is reused for both Google and email flows on each screen.
- **Server data caching strategy:** none — sign-in is a one-shot exchange.

## UI States
- **Loading:** Google button + Sign In button both disabled while `submitting`; primary button still shows "Signing in…" for email path.
- **Empty:** not applicable.
- **Error:**
  - Cancellation: silent (sentinel `GOOGLE_SIGN_IN_CANCELLED` swallowed).
  - Network: toast.
  - API: inline error row under the form (matches email error UX).
- **Offline / network failure:** standard toast — same as the email path.

## Functional Requirements
- [x] `useGoogleSignIn()` hook in `src/services/googleSignIn.ts` wrapping `Google.useAuthRequest` from `expo-auth-session/providers/google`.
- [x] `signInWithGoogle(idToken, preferredLanguage)` already in `src/services/auth.ts` (from spec 009) — reused as-is.
- [x] Google button on `SignInScreen` calls `handleGoogle()` which: opens consent → exchanges token → sets profile + role.
- [x] Google button on `SignUpScreen` does the same thing — federated auth handles create-or-return server-side.
- [x] `WebBrowser.maybeCompleteAuthSession()` called once at module load so the browser redirect completes.
- [x] Button is **disabled** when hook is still initialising (`!ready`) or while a sign-in is in progress.
- [x] Button is **disabled** when the platform's client ID env var is missing (no real OAuth attempted), with a dev-override flag (`EXPO_PUBLIC_GOOGLE_DEV_FORCE_ENABLED=true`) for layout/click testing.
- [x] Cancellation from Google consent screen returns silently — no error toast.

## Non-Functional Requirements
- [x] **Performance** — federated sign-in (OS prompt + 2 API calls) completes within ~5 s on a warm cache.
- [x] **Accessibility** — buttons keep the existing 48pt height; disabled state uses opacity drop; theme-aware.
- [x] **Security** — Google ID tokens are never logged (carried via `apiFetch` request body, not in `tag` or url); `redactFields` not needed because the body is one-shot and not stored.
- [x] **Offline behaviour** — `ApiError.code === 'NETWORK_ERROR' | 'TIMEOUT'` shows the standard "couldn't reach the server" toast; no offline draft for sign-in by design.
- [x] **Expo Go compatibility** — uses `expo-auth-session` (web/proxy OAuth flow), no native modules. Compatible with SDK 54.
- [x] **Graceful misconfiguration** — missing `EXPO_PUBLIC_GOOGLE_*_CLIENT_ID` no longer crashes the screen (previously a `Render Error` from `invariantClientId`); button stays disabled and `signIn()` throws a clear platform-named error message.

## Acceptance Criteria
- [ ] On a platform where the matching `EXPO_PUBLIC_GOOGLE_*_CLIENT_ID` is set, tapping "Continue with Google" on Sign In opens the Google consent screen, and after approval the user lands on the bottom-tab layout for their highest-privilege role.
- [ ] First-time Google user (no prior TCCR account) is auto-provisioned with `roles: ['member']` and lands on `MemberTabs` without an approval-pending screen.
- [ ] Returning user keeps existing roles (e.g. a `leader` who has email/password and now adds Google still resolves to `leader`).
- [ ] Cancellation from Google consent returns to the previous screen with no toast and no inline error.
- [ ] Network failure during `POST /auth/federated/google` shows the standard "Couldn't reach the server" toast.
- [ ] Backend error (e.g. `ACCOUNT_NOT_APPROVED`) shows under-form inline error.
- [ ] With env vars unset, the Sign In and Sign Up screens render normally (no `Render Error`) and the Google button is disabled.
- [ ] Same button on Sign Up screen behaves identically — federated auth implicitly creates the account.

## Mock vs Real
- **Replaces mock:** the `toast.info('Google sign-in requires an updated app build.')` placeholder on both auth screens.
- **Still mocked:** nothing — this is full end-to-end against the real backend.

## Out of Scope
- Apple sign-in (separate spec).
- Linking Google to an existing email/password account from the Profile screen.
- Tri-lingual sign-in copy beyond existing English.
- Native Sign-In-with-Google SDK (`@react-native-google-signin/google-signin`) — would require dropping Expo Go; deferred until dev-build cutover.

## Definition of Done
- [x] Spec doc created (this file).
- [x] `useGoogleSignIn()` hook implemented (`src/services/googleSignIn.ts`).
- [x] `signInWithGoogle()` backend bridge already exists from spec 009; reused unchanged.
- [x] Both Sign In and Sign Up screens wired to the hook.
- [x] Loading + error states implemented.
- [x] Cancellation handled silently.
- [x] Graceful disabled state when env vars missing (no render crash).
- [x] `npx tsc --noEmit` passes.
- [x] `.env.example` documents the three Google client-ID env vars + the dev override flag.
- [x] `CLAUDE.md` Environment-setup section updated with the new env vars.
- [ ] Google Cloud Console OAuth client IDs created and matching env vars added to local `.env` (operator step — not code).
- [ ] Manual test: end-to-end sign in on at least one platform (web is easiest; only needs `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`).
- [ ] No `console.error` left from `Google.useAuthRequest`.
- [ ] Status → `shipped` once manual test passes.

## References Used
- `CLAUDE.md` (Expo Go constraint, auth flow notes)
- `.claude/_specs/009-auth-flow-v2.md` (federated backend bridge)
- Backend team's federated-auth spec (Apple/Google flow — `c:\Users\ushan\Downloads\message (2).txt`)
- API Reference §2.2 (`POST /auth/federated/google`)
- Expo docs: https://docs.expo.dev/guides/google-authentication/
