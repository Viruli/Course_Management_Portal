# Sprint 7: Edge Cases & Polish

**Plan:** [`.claude/_plan/2026-05-19-auth-flow-v2.md`](../../_plan/2026-05-19-auth-flow-v2.md)
**Spec:** [`.claude/_specs/009-auth-flow-v2.md`](../../_specs/009-auth-flow-v2.md)
**Branch:** `feat/auth-flow-v2`
**Status:** 🟢 Complete
**Estimated:** 2 hours · **Actual:** ___
**Started:** ___ · **Completed:** ___

---

## 🎯 Sprint Goal
Audit and fix all edge cases: `PendingScreen` flow, remaining stubs, brand label, dark mode, and any leftover "coming soon" toasts on auth/profile actions.

---

## 📋 Tasks

### PendingScreen audit
- [ ] Read `src/screens/auth/PendingScreen.tsx` and `src/navigation/AuthFlow.tsx` to understand when `PendingScreen` is shown
- [ ] Ensure `PendingScreen` is **only** shown when `GET /me` returns `status !== 'approved'` after sign-in — not automatically after registration (V2 creates active Members)
- [ ] Confirm `AuthFlow.tsx` no longer routes to `PendingScreen` as part of the `SignUp` → `PendingScreen` navigation chain

### Brand label
- [ ] `src/screens/auth/PasswordResetScreen.tsx` — confirm "EduPath" label was replaced with "TCCR" in Sprint 4; if missed, fix it here

### Coming soon stubs
- [ ] Search all auth + profile screens for `toast.info('… coming soon')` — replace each with either a real implementation (if done) or `toast.info('This feature requires an updated app build.')` for anything blocked on native dependencies
- [ ] Confirm no `toast.info('… coming soon')` remains on: registration, sign-in (Google/Apple), password reset, avatar upload, language change, notification preferences

### Dark mode check
- [ ] Open each modified screen with the device in dark mode and confirm:
  - Language picker chips render correctly
  - OTP input field is readable
  - Notification preference toggles are visible
  - Avatar upload loading indicator is visible
  - All new error messages use `colors.error` (not hardcoded red)

### TypeScript final pass
- [ ] Run `npx tsc --noEmit` and fix any remaining errors across all sprints' changes

---

## 📁 Files to Touch

**New:** none

**Modified:**
- `src/screens/auth/PendingScreen.tsx` (if navigation fix needed)
- `src/navigation/AuthFlow.tsx` (if `PendingScreen` routing needs adjustment)
- Any screen still containing "coming soon" stubs on auth/profile actions

**Deleted:** none

---

## 🔗 Dependencies
- **Requires:** Sprints 1–6 complete
- **Blocks:** Sprint 8 (testing)
- **External:** Device in dark mode for visual check

---

## ✅ Acceptance Criteria
- [ ] All tasks above checked off
- [ ] `npx tsc --noEmit` passes cleanly
- [ ] No `toast.info('… coming soon')` on any auth or profile action that is now implemented
- [ ] `PendingScreen` only appears for genuinely suspended/pending accounts
- [ ] All new UI elements render correctly in dark mode

---

## 🧪 Verification
```bash
npx tsc --noEmit
```

Manual check:
- [ ] Register a new account → confirm user lands on `SignIn`, not `PendingScreen`
- [ ] Toggle device to dark mode → visit SignUp, PasswordReset (both steps), EditProfile → no visual regressions

---

## 📝 Notes
- `PendingScreen` may be used by the `AuthFlow` as a catch-all — check if it's navigated to explicitly or derived from role logic. If it's only shown when `role === 'pending'` from `appStore`, the fix may already be complete (V2 never sets that role on registration).
- If Google/Apple sign-in is still stubbed due to native dependency constraints, the toast message should explain this clearly to the user — not just "coming soon".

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

**Next:** [`sprint-08-manual-testing.md`](./sprint-08-manual-testing.md)
