# Auth Flow V2 — Register, Login, Logout, Verification and Profile Management

**Spec ID:** 009-auth-flow-v2
**Branch:** `feat/auth-flow-v2`
**Status:** shipped
**Created:** 2026-05-19

---

## Overview

Update the existing auth and profile service layer to match the TCCR API v2.3.0 spec (§2 and §3). The core sign-in/sign-out loop is already wired (spec 001); this spec covers the gaps: `preferredLanguage` in registration, the two-step OTP password-reset flow, Google and Apple federated sign-in, FCM token lifecycle, avatar upload, provider link/unlink, notification preferences, and the V2 behavioural change that registration now creates an active Member immediately (no approval queue).

---

## User Stories

- As a **new user**, I want to register with my preferred language (Sinhala, Tamil, or English), so that the app communicates with me in that language.
- As a **new user**, I want to be active immediately after registration (no waiting for approval), so that I can start using the app right away.
- As a **user who forgot their password**, I want to enter an OTP sent to my email to verify my identity before resetting, so that the reset is secure.
- As a **user**, I want to sign in with my Google or Apple account, so that I don't need to manage a separate password.
- As a **signed-in user**, I want my push notification token to be registered on login and removed on logout, so that I receive notifications on the right device.
- As a **user**, I want to upload a profile photo, so that my avatar is visible to others.
- As a **user**, I want to link or unlink a Google or Apple account to my profile, so that I can choose how I sign in.
- As a **user**, I want to control email and push notification preferences, so that I only receive the alerts I want.

---

## API Contract

### §2.1 — Register `POST /auth/register`
- **Auth:** none (public)
- **Request body:**
  ```json
  {
    "firstName": "Viruli",
    "lastName": "Weerasinghe",
    "email": "viruli@example.com",
    "password": "SecurePass1!",
    "preferredLanguage": "si"
  }
  ```
  `preferredLanguage`: `si | ta | en` — optional, defaults to `en`
- **Success:** `201` `{ "uid": "...", "message": "Registration successful. Please verify your email." }`
- **V2 change:** User is created as an active Member immediately — no pending_approval queue. `PendingScreen` is only shown if the backend explicitly returns a non-approved status.
- **Error codes:**
  - `EMAIL_EXISTS` → "This email is already registered."
  - `VALIDATION_ERROR` → surface field-level errors (password strength, name length)

### §2.2 — Google Federated Sign-In `POST /auth/federated/google` _(NEW V2)_
- **Auth:** none (public)
- **Request body:** `{ "idToken": "<google-id-token>", "preferredLanguage": "en" }`
- **Success:** `200` `{ "firebaseToken": "<custom-token>", "uid": "...", "isNewUser": false }`
- Client exchanges `firebaseToken` via Firebase `signInWithCustomToken()`, then calls `GET /me` as normal.
- **Error:** `FEDERATED_TOKEN_INVALID` `401` → "Google sign-in failed. Please try again."

### §2.3 — Apple Federated Sign-In `POST /auth/federated/apple` _(NEW V2)_
- Same shape and semantics as §2.2; `idToken` is the Apple identity token.
- **Error:** `FEDERATED_TOKEN_INVALID` `401` → "Apple sign-in failed. Please try again."

### §2.5 — Password Reset Step 1 `POST /auth/password-reset`
- **Auth:** none (public)
- **Request body:** `{ "email": "viruli@example.com" }`
- **Success:** `204` — always, whether email exists or not
- Already wired in `auth.ts`; no changes needed here.

### §2.6 — Password Reset Step 2 `POST /auth/password-reset/verify` _(missing)_
- **Auth:** none (public)
- **Request body:** `{ "email": "viruli@example.com", "otp": "482910" }`
- **Success:** `204` — backend dispatches Firebase password-reset email
- **Error codes:**
  - `INVALID_OTP` → "The code you entered is incorrect."
  - `OTP_EXPIRED` → "This code has expired. Request a new one."
  - `OTP_MAX_ATTEMPTS` → "Too many incorrect attempts. Request a new code."

### §2.7 — Track Login Failure `POST /auth/track-failure`
- Already wired; lock threshold is 10 failures in 15 minutes (V2 unchanged).

### §3.1 — Get Profile `GET /me`
- Already wired; V2 response adds `preferredLanguage`, `providers[]`, `notificationPreferences`.

### §3.2 — Update Profile `PATCH /me`
- Already wired in `profile.ts`; needs `preferredLanguage` added to `UpdateProfilePayload`.
- `email`, `roles`, `status` remain immutable through this endpoint.

### §3.3 — Change Password `POST /me/change-password`
- Already wired; no changes needed.

### §3.4 — Upload Avatar `POST /me/avatar` _(not yet wired)_
- **Auth:** bearer (any role) — `multipart/form-data`
- **Field:** `photo` — `image/jpeg` or `image/png`, max 2 MB
- **Success:** `200` `{ "profilePhotoUrl": "https://..." }`
- **Error codes:**
  - `VALIDATION_ERROR` → wrong MIME type or file too large (>2 MB) → toast error

### §3.5 — Link Provider `POST /me/providers/link` _(NEW V2)_
- **Auth:** bearer (any role)
- **Request body:** `{ "provider": "google", "idToken": "<google-id-token>" }`
- **Success:** `200` `{ "providers": ["password", "google.com"] }`

### §3.6 — Unlink Provider `DELETE /me/providers/:provider` _(NEW V2)_
- `:provider` — `google` or `apple`
- **Success:** `200` `{ "providers": ["password"] }`
- **Error codes:**
  - `INVALID_STATE` → "You can't remove your only sign-in method."

### §3.7 — Register FCM Token `POST /me/fcm-token` _(NEW V2)_
- **Auth:** bearer (any role)
- **Request body:** `{ "token": "<fcm-token>" }`
- **Success:** `204`
- Called after every successful login and on FCM token rotation.

### §3.8 — Deregister FCM Token `DELETE /me/fcm-token` _(NEW V2)_
- **Auth:** bearer (any role)
- **Request body:** `{ "token": "<fcm-token>" }`
- **Success:** `204`
- Called during logout.

### §3.9 — Update Notification Preferences `PATCH /me/notifications/preferences` _(NEW V2)_
- **Auth:** bearer (any role)
- **Request body:** `{ "email": true, "push": false }`
- **Success:** `200` `{ "email": true, "push": false }`

---

## Screens / Navigation

**New screens:** none

**Modified screens:**
- `src/screens/auth/SignUpScreen.tsx` — add `preferredLanguage` picker (si / ta / en); update `registerStudent` call to include it; update the post-registration flow to skip `PendingScreen` since V2 creates an active Member immediately
- `src/screens/auth/PasswordResetScreen.tsx` — add step 2: OTP input field + "Verify" button that calls `POST /auth/password-reset/verify`; show success state when OTP accepted
- `src/screens/auth/SignInScreen.tsx` — wire the Apple and Google social sign-in buttons (currently show "coming soon" toast); the Google/Apple buttons already exist in the UI
- `src/screens/shared/EditProfileScreen.tsx` — add `preferredLanguage` selector; wire avatar upload via `POST /me/avatar`; add notification preferences toggles for email + push
- `src/screens/student/ProfileScreen.tsx` — surface `preferredLanguage` display; surface `providers[]` if needed

**Navigation changes:**
- `SignUpScreen` → on successful registration, navigate directly to `SignIn` (not `Pending`). The `PendingScreen` route stays but is only shown if `GET /me` returns a non-approved status after sign-in.

---

## State / Stores

- **Stores touched:** `appStore`, `profileStore`
- **New state in `profileStore`:**
  - `preferredLanguage: string` — loaded from `GET /me` on sign-in
  - `providers: string[]` — loaded from `GET /me` on sign-in; updated after link/unlink
  - `notificationPreferences: { email: boolean; push: boolean }` — loaded from `GET /me`; updated optimistically on preference change
- **FCM token:** stored in component/module scope only; never in Zustand. Register after login, deregister on logout — fire-and-forget (never block the UI).
- **Caching strategy:** per-screen local state for profile edits; `profileStore` is the app-wide source of truth for the signed-in user's profile.

---

## UI States

**Registration:**
- `preferredLanguage` defaults to `en`; picker visible before or after name/email fields
- After submit: navigate to `SignIn` with a toast "Account created. Sign in to continue."

**Password reset:**
- Step 1 (already exists): enter email → "Code sent" confirmation state
- Step 2 (new): enter 6-digit OTP → loading on Verify button → on success show "Check your email for a reset link"; on error show inline message per error code

**Google / Apple sign-in:**
- Button shows loading state while waiting for OS prompt + backend exchange
- On `FEDERATED_TOKEN_INVALID`: toast error, return to sign-in form

**FCM token:**
- No visible UI; fire-and-forget; failure is silently swallowed

**Avatar upload:**
- Loading indicator on avatar thumbnail while uploading
- On success: thumbnail updates to new URL
- On error: toast with reason (type/size)

**Notification preferences:**
- Toggle switches in profile/settings; optimistic update; on error revert and toast

**Provider link/unlink:**
- _TODO_ — determine if this surfaces in a dedicated screen or in EditProfileScreen

---

## Functional Requirements

### Auth service (`src/services/auth.ts`)
- [ ] Add `preferredLanguage?: string` to `RegisterPayload`; pass it in `registerStudent` call
- [ ] Rename `registerStudent` → `registerMember` to reflect the V2 concept (or add alias)
- [ ] Add `signInWithGoogle(googleIdToken, preferredLanguage?)` — POST to `/auth/federated/google` → `signInWithCustomToken(firebaseToken)` → `GET /me` → return `LoginResult`
- [ ] Add `signInWithApple(appleIdToken, preferredLanguage?)` — same flow as Google
- [ ] Add `verifyPasswordResetOtp(email, otp)` — `POST /auth/password-reset/verify`

### Profile service (`src/services/profile.ts`)
- [ ] Add `preferredLanguage?: string` to `UpdateProfilePayload`
- [ ] Add `uploadAvatar(photoUri, mimeType)` — `POST /me/avatar` multipart (follow `attachments.ts` pattern for raw fetch)
- [ ] Add `linkProvider(provider, idToken)` — `POST /me/providers/link`
- [ ] Add `unlinkProvider(provider)` — `DELETE /me/providers/:provider`
- [ ] Add `registerFcmToken(token)` — `POST /me/fcm-token`
- [ ] Add `deregisterFcmToken(token)` — `DELETE /me/fcm-token`
- [ ] Add `updateNotificationPreferences(prefs)` — `PATCH /me/notifications/preferences`

### Screens
- [ ] `SignUpScreen` — add `preferredLanguage` picker; pass it to `registerMember`; navigate to `SignIn` on success (not `Pending`)
- [ ] `PasswordResetScreen` — add step 2 (OTP input + verify); call `verifyPasswordResetOtp`; handle `INVALID_OTP`, `OTP_EXPIRED`, `OTP_MAX_ATTEMPTS`
- [ ] `SignInScreen` — wire Google button to `signInWithGoogle`; wire Apple button to `signInWithApple`
- [ ] `EditProfileScreen` — add `preferredLanguage` field; wire avatar upload; add notification preferences toggles
- [ ] Login flow — after successful sign-in, call `registerFcmToken` fire-and-forget
- [ ] Logout flow — call `deregisterFcmToken` fire-and-forget before `POST /auth/logout`

### `profileStore`
- [ ] Load `preferredLanguage`, `providers`, `notificationPreferences` from `GET /me` on sign-in
- [ ] Update `providers` after link/unlink actions
- [ ] Update `notificationPreferences` optimistically; revert on error

---

## Non-Functional Requirements

- [ ] **Performance** — federated sign-in (OS prompt + 2 API calls) completes within 5 s
- [ ] **Accessibility** — language picker, OTP field, and toggle switches all have accessible labels
- [ ] **Security** — Google/Apple ID tokens are never logged; `redactFields` on any token body; FCM tokens are not stored in Zustand (fire-and-forget only)
- [ ] **Offline behaviour** — FCM registration/deregistration silently swallowed on failure; avatar upload shows error toast but does not crash; OTP entry requires network

---

## Acceptance Criteria

- [ ] New user registers with a preferred language and signs in immediately (no pending screen)
- [ ] `preferredLanguage` appears in `GET /me` response and is stored in `profileStore`
- [ ] Password reset step 1 sends OTP; step 2 verifies it and triggers Firebase reset email
- [ ] `INVALID_OTP`, `OTP_EXPIRED`, `OTP_MAX_ATTEMPTS` each show the correct inline error
- [ ] Google sign-in button on `SignInScreen` opens the Google auth flow and signs the user in
- [ ] Apple sign-in button on `SignInScreen` opens the Apple auth flow and signs the user in
- [ ] FCM token is registered after every successful login; removed on every logout (even if backend logout fails)
- [ ] User can upload a profile photo; thumbnail updates immediately on success
- [ ] Notification preference toggles persist to the backend and reflect the real preference on next app open
- [ ] `npx tsc --noEmit` passes throughout

---

## Mock vs Real

**Replaces mock:**
- Social sign-in buttons' `toast.info('… coming soon.')` stubs in `SignInScreen`
- Hard-coded `preferredLanguage: 'en'` if any exists in registration

**Still mocked (out of scope):**
- Apple and Google OAuth UI (requires native SDK or Expo AuthSession — out of scope while Expo Go is the target unless Expo AuthSession suffices)
- Firebase Cloud Messaging device token (requires Expo Notifications or a custom dev client)
- Provider link/unlink UI surface (screen placement TBD)

---

## Out of Scope

- Push notification delivery and display (separate feature)
- Account deletion
- Two-factor authentication
- Biometric sign-in
- Inactivity timeout (30-min web-only per spec; mobile uses Firebase SDK session management)

---

## Definition of Done

- [ ] Spec doc updated (Status → shipped)
- [ ] `preferredLanguage` in `RegisterPayload`, `UpdateProfilePayload`, and `profileStore`
- [ ] `verifyPasswordResetOtp` function in `auth.ts`; step 2 wired in `PasswordResetScreen`
- [ ] `signInWithGoogle` and `signInWithApple` in `auth.ts`; wired in `SignInScreen`
- [ ] FCM token register/deregister in `profile.ts`; called in login and logout flows
- [ ] `uploadAvatar`, `linkProvider`, `unlinkProvider`, `updateNotificationPreferences` in `profile.ts`
- [ ] `EditProfileScreen` wired for avatar + preferences
- [ ] `npx tsc --noEmit` passes
- [ ] Manual test on Expo Go — registration, OTP reset, social sign-in (if platform supports it), avatar upload
- [ ] No `toast.info('… coming soon.')` remaining on any auth or profile action
- [ ] PR description references this spec

---

## References Used

- `CLAUDE.md`
- `.claude/Blueprint/TCCR_System_Blueprint.md` (v2.0.0)
- TCCR API Reference v2.3.0 §2 (Auth Endpoints) + §3 (Profile Endpoints)
- `src/services/auth.ts` — current auth service (sign-in, logout, register, track-failure wired)
- `src/services/profile.ts` — current profile service (PATCH /me, change-password wired)
- `src/services/attachments.ts` — multipart/form-data raw fetch pattern (reference for avatar upload)
- `src/screens/auth/SignUpScreen.tsx` — registration form (missing preferredLanguage)
- `src/screens/auth/PasswordResetScreen.tsx` — step 1 only; step 2 missing
- `src/screens/auth/SignInScreen.tsx` — Google/Apple buttons present but stubbed
- Spec 001-auth-signin-logout.md — prior auth work this spec extends
