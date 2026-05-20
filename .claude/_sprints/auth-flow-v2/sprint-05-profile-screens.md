# Sprint 5: UI Wiring — Profile Screens

**Plan:** [`.claude/_plan/2026-05-19-auth-flow-v2.md`](../../_plan/2026-05-19-auth-flow-v2.md)
**Spec:** [`.claude/_specs/009-auth-flow-v2.md`](../../_specs/009-auth-flow-v2.md)
**Branch:** `feat/auth-flow-v2`
**Status:** 🟢 Complete
**Estimated:** 3 hours · **Actual:** ___
**Started:** ___ · **Completed:** ___

---

## 🎯 Sprint Goal
Wire avatar upload, `preferredLanguage` selection, and notification preference toggles into `EditProfileScreen`.

---

## 📋 Tasks

### `src/screens/shared/EditProfileScreen.tsx`
- [ ] Read the full screen before editing — understand the existing form structure and which fields are already wired
- [ ] **Avatar upload:** wrap the existing avatar/photo area in a `Pressable`; on press call `expo-image-picker` (`launchImageLibraryAsync` with `mediaTypes: ['images']` per SDK 54); on selection call `uploadAvatar(uri, mimeType)`; show `ActivityIndicator` over the avatar while uploading; on success update `profileStore.apiProfile.profilePhotoUrl` and show `toast.success('Photo updated.')`; on error show `toast.error` with the API message
- [ ] **Language picker:** add a `preferredLanguage` field below existing name fields; same three-chip picker as `SignUpScreen` (English / සිංහල / தமிழ්); initialise from `profileStore.preferredLanguage`; on change call `updateMyProfile({ preferredLanguage })` and update the store
- [ ] **Notification preferences:** add a "Notifications" section with two `Switch` components — "Email notifications" and "Push notifications"; initialise from `profileStore.notificationPreferences`; on toggle call `updateNotificationPreferences` optimistically, update `profileStore.notificationPreferences`; on API error revert the toggle and show `toast.error`

---

## 📁 Files to Touch

**New:** none

**Modified:**
- `src/screens/shared/EditProfileScreen.tsx`

**Deleted:** none

---

## 🔗 Dependencies
- **Requires:** Sprint 2 (`uploadAvatar`, `updateNotificationPreferences` in `profile.ts`) + Sprint 3 (`profileStore` has new fields)
- **Blocks:** Sprint 7 (polish)
- **External:** Expo Go on device; `expo-image-picker` already installed

---

## ✅ Acceptance Criteria
- [ ] All tasks above checked off
- [ ] `npx tsc --noEmit` passes
- [ ] Tapping the avatar area opens the image picker; new photo appears after upload
- [ ] Language selection saves to the backend and persists across app restarts
- [ ] Notification toggles update optimistically; incorrect state reverts on error

---

## 🧪 Verification
```bash
npx tsc --noEmit
```

Manual test on device:
- [ ] Tap avatar → pick an image → confirm new photo displayed; confirm `GET /me` returns new `profilePhotoUrl`
- [ ] Change language to Tamil → close app → reopen → language still shows Tamil
- [ ] Toggle "Email notifications" off → close app → reopen → toggle remains off
- [ ] Kill backend → toggle notification pref → confirm error toast + toggle reverts

---

## 📝 Notes
- `expo-image-picker` is already in `package.json`. Use `mediaTypes: ['images']` (array, not string) per SDK 54 breaking change documented in `CLAUDE.md`.
- The `Switch` component from React Native works in both light and dark mode — no extra theming needed.
- Avatar loading indicator: a simple `ActivityIndicator` overlay is sufficient. Do not block the rest of the form while uploading.
- `preferredLanguage` change is a `PATCH /me` call (through `updateMyProfile`) — same endpoint already wired, just a new field being passed.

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

**Next:** [`sprint-06-fcm-token-lifecycle.md`](./sprint-06-fcm-token-lifecycle.md)
