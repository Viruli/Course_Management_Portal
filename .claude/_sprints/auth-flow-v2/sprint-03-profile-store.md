# Sprint 3: Profile Store

**Plan:** [`.claude/_plan/2026-05-19-auth-flow-v2.md`](../../_plan/2026-05-19-auth-flow-v2.md)
**Spec:** [`.claude/_specs/009-auth-flow-v2.md`](../../_specs/009-auth-flow-v2.md)
**Branch:** `feat/auth-flow-v2`
**Status:** 🟢 Complete
**Estimated:** 1 hour · **Actual:** ___
**Started:** ___ · **Completed:** ___

---

## 🎯 Sprint Goal
Add `preferredLanguage`, `providers`, and `notificationPreferences` to `profileStore` so all screens can read and update them consistently.

---

## 📋 Tasks

- [ ] Read `src/store/profileStore.ts` in full before editing — understand the existing `apiProfile` shape and `setProfile` / `clearProfile` actions
- [ ] Add `preferredLanguage: string` field to the store state (default `'en'`)
- [ ] Add `providers: string[]` field to the store state (default `[]`)
- [ ] Add `notificationPreferences: { email: boolean; push: boolean }` field (default `{ email: true, push: true }`)
- [ ] In `setProfile(profile)` action: populate all three new fields from the `ApiUserProfile` response (use `profile.preferredLanguage ?? 'en'`, `profile.providers ?? []`, `profile.notificationPreferences ?? { email: true, push: true }`)
- [ ] Add `setNotificationPreferences(prefs: { email: boolean; push: boolean })` action — updates the store optimistically
- [ ] Add `setProviders(providers: string[])` action — called after `linkProvider` / `unlinkProvider`
- [ ] In `clearProfile()`: reset all three new fields back to their defaults

---

## 📁 Files to Touch

**New:** none

**Modified:**
- `src/store/profileStore.ts` — add fields and actions above

**Deleted:** none

---

## 🔗 Dependencies
- **Requires:** Sprint 2 complete (so `ApiUserProfile` already has the new fields from `profile.ts`)
- **Blocks:** Sprint 5 (profile screens read from store)
- **External:** none

---

## ✅ Acceptance Criteria
- [ ] All tasks above checked off
- [ ] `npx tsc --noEmit` passes
- [ ] `setProfile` populates `preferredLanguage`, `providers`, `notificationPreferences` from the API response
- [ ] `clearProfile` resets all three to defaults
- [ ] `setNotificationPreferences` and `setProviders` are callable from screens

---

## 🧪 Verification
```bash
npx tsc --noEmit
```

Manual check:
- [ ] Sign in as any user → open React DevTools or DebugPanel → confirm `profileStore.preferredLanguage`, `providers`, and `notificationPreferences` are populated from the `GET /me` response

---

## 📝 Notes
- `ApiUserProfile` already has `preferredLanguage?`, `providers?`, `notificationPreferences?` as optional fields from Sprint 1/2 — use those directly in `setProfile`.
- Keep backward compat: existing callers of `setProfile` pass a `profile` that may not have the new fields (e.g. JWT claims fallback in `loginUser`). Always use `?? default` when reading.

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

**Next:** [`sprint-04-auth-screens.md`](./sprint-04-auth-screens.md)
