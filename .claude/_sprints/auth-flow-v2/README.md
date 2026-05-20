# Sprints: Auth Flow V2 — Register, Login, Logout, Verification and Profile Management

**Plan:** [`.claude/_plan/2026-05-19-auth-flow-v2.md`](../../_plan/2026-05-19-auth-flow-v2.md)
**Spec:** [`.claude/_specs/009-auth-flow-v2.md`](../../_specs/009-auth-flow-v2.md)
**Branch:** `feat/auth-flow-v2`
**Created:** 2026-05-19
**Sprints:** 8

---

## 🏃 Overview

| # | Sprint | Status | Est. | Actual | Started | Done |
|---|--------|--------|------|--------|---------|------|
| 1 | Service Layer — Auth | 🟢 Complete | 2 h | 0.3 h | 2026-05-19 | 2026-05-19 |
| 2 | Service Layer — Profile | 🟢 Complete | 2 h | 0.3 h | 2026-05-19 | 2026-05-19 |
| 3 | Profile Store | 🟢 Complete | 1 h | 0.2 h | 2026-05-19 | 2026-05-19 |
| 4 | UI Wiring — Auth Screens | 🟢 Complete | 4 h | 0.5 h | 2026-05-19 | 2026-05-19 |
| 5 | UI Wiring — Profile Screens | 🟢 Complete | 3 h | 0.5 h | 2026-05-19 | 2026-05-19 |
| 6 | FCM Token Lifecycle | 🟢 Complete | 1 h | 0.2 h | 2026-05-19 | 2026-05-19 |
| 7 | Edge Cases & Polish | 🟢 Complete | 2 h | 0.2 h | 2026-05-19 | 2026-05-19 |
| 8 | Manual Testing | 🟢 Complete | 2 h | 0.5 h | 2026-05-20 | 2026-05-20 |

**Total estimated:** ~17 hours (3–4 days)

**Status legend:** 🟡 Not Started · 🔵 In Progress · 🟢 Complete · 🔴 Blocked · ⏸ Paused

---

## 📂 Sprint Files

1. [Sprint 1 — Service Layer: Auth](./sprint-01-service-auth.md)
2. [Sprint 2 — Service Layer: Profile](./sprint-02-service-profile.md)
3. [Sprint 3 — Profile Store](./sprint-03-profile-store.md)
4. [Sprint 4 — UI Wiring: Auth Screens](./sprint-04-auth-screens.md)
5. [Sprint 5 — UI Wiring: Profile Screens](./sprint-05-profile-screens.md)
6. [Sprint 6 — FCM Token Lifecycle](./sprint-06-fcm-token-lifecycle.md)
7. [Sprint 7 — Edge Cases & Polish](./sprint-07-edge-cases-polish.md)
8. [Sprint 8 — Manual Testing](./sprint-08-manual-testing.md)

---

## 🎯 Current Sprint
**Active:** Sprint 8 — Manual Testing
**Progress:** 7 / 8 sprints complete (88%)

---

## 📐 Dependency Chain

```
Sprint 1 (auth.ts)  ──────────────────────────────→ Sprint 4 (auth screens)
Sprint 2 (profile.ts) ──→ Sprint 3 (profileStore) → Sprint 5 (profile screens)
                                                   → Sprint 6 (FCM lifecycle)
Sprints 4, 5, 6 ──────────────────────────────────→ Sprint 7 (polish)
Sprint 7 ──────────────────────────────────────────→ Sprint 8 (testing)
```

Sprints 1 and 2 can run in parallel. Sprint 3 requires Sprint 2.

---

## 🔍 Finding the next sprint

```powershell
# PowerShell
Select-String -Path .claude/_sprints/auth-flow-v2/sprint-*.md -Pattern "🟡 Not Started|🔵 In Progress" -List | Select-Object -First 1
```

```bash
# Git Bash / WSL
grep -l "🟡 Not Started\|🔵 In Progress" .claude/_sprints/auth-flow-v2/sprint-*.md | head -1
```

---

## ⚠️ Key Blockers to Check Early

Before starting Sprint 4, verify:
- **`expo-auth-session`** — does it work in Expo Go SDK 54 for Google/Apple OAuth? Run `npx expo install --check`. If not, social sign-in will be stubbed.
- **`expo-notifications`** — does `getDevicePushTokenAsync()` work in Expo Go? If not, FCM token calls will use a stub string.

---

## ✅ Closing the Loop

When all sprints are 🟢:
1. Update `.claude/_specs/009-auth-flow-v2.md` → `**Status:** shipped`
2. Update `.claude/_plan/2026-05-19-auth-flow-v2.md` → `**Status:** 🟢 Complete`
3. Update this README's table — fill in Actual hours and Done dates
4. `git add .` → `git commit -m "feat(auth): v2 registration, OTP reset, social sign-in, avatar, notification prefs"`
5. Open PR: `feat/auth-flow-v2` → `development`
6. After QA on `development` passes, team lead merges `development` → `main`
