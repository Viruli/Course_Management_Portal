# Sprints: Student Flow Updates — Profile, Learning, Enrollment & YouTube Viewing

**Plan:** [`.claude/_plan/2026-05-20-student-flow-updates.md`](../../_plan/2026-05-20-student-flow-updates.md)
**Spec:** [`.claude/_specs/010-student-flow-updates.md`](../../_specs/010-student-flow-updates.md)
**Branch:** `feat/student-flow-updates`
**Created:** 2026-05-20
**Sprints:** 6

---

## 🏃 Overview

| # | Sprint | Status | Est. | Actual | Started | Done |
|---|--------|--------|------|--------|---------|------|
| 1 | Service Layer | 🟢 Complete | 3 h | 1 h | 2026-05-20 | 2026-05-20 |
| 2 | New Screen — RoleRequestScreen | 🔵 In Progress | 2 h | — | 2026-05-20 | — |
| 3 | UI Wiring — Student Screens | 🟡 Not Started | 6 h | — | — | — |
| 4 | Navigation Updates | 🟡 Not Started | 1.5 h | — | — | — |
| 5 | Edge Cases & Polish | 🟡 Not Started | 2 h | — | — | — |
| 6 | Manual Test on Device | 🟡 Not Started | 2 h | — | — | — |

**Total estimated:** ~16.5 hours (3–4 days)

**Status legend:** 🟡 Not Started · 🔵 In Progress · 🟢 Complete · 🔴 Blocked · ⏸ Paused

---

## 📂 Sprint Files

1. [Sprint 1 — Service Layer](./sprint-01-service-layer.md)
2. [Sprint 2 — New Screen: RoleRequestScreen](./sprint-02-role-request-screen.md)
3. [Sprint 3 — UI Wiring: Student Screens](./sprint-03-ui-wiring-student-screens.md)
4. [Sprint 4 — Navigation Updates](./sprint-04-navigation-updates.md)
5. [Sprint 5 — Edge Cases & Polish](./sprint-05-edge-cases-polish.md)
6. [Sprint 6 — Manual Test on Device](./sprint-06-manual-test-on-device.md)

---

## 🎯 Current Sprint
**Active:** Sprint 1 — Service Layer
**Progress:** 0 / 6 sprints complete (0%)

---

## 📐 Dependency Chain

```
Sprint 1 (services) ──────────────────────────────────────────→ Sprint 3 (UI wiring)
Sprint 2 (RoleRequestScreen) ─────────────────────────────────→ Sprint 3 (StudentBibleScreen CTA)
Sprints 1 + 2 ────────────────────────────────────────────────→ Sprint 3 (all screens)
Sprint 3 ──────────────────────────────────────────────────────→ Sprint 4 (navigation params)
Sprint 4 ──────────────────────────────────────────────────────→ Sprint 5 (edge cases)
Sprint 5 ──────────────────────────────────────────────────────→ Sprint 6 (device test)
```

Sprints 1 and 2 can run in parallel.

---

## 🔍 Finding the next sprint

```powershell
# PowerShell
Select-String -Path .claude/_sprints/student-flow-updates/sprint-*.md -Pattern "🟡 Not Started|🔵 In Progress" -List | Select-Object -First 1
```

```bash
# Git Bash / WSL
grep -l "🟡 Not Started\|🔵 In Progress" .claude/_sprints/student-flow-updates/sprint-*.md | head -1
```

---

## ⚠️ Key Things to Check Early

Before starting Sprint 3, verify:
- **`react-native-youtube-iframe`** — is it in `package.json`? Run `npx expo install --check`. If missing: `npx expo install react-native-youtube-iframe`.
- **`batchId` in progress calls** — the v2.3 API requires it in every progress body. Confirm it flows from `BatchSelectScreen` → `CourseDetailScreen` → `StudentSubjectScreen` → `LessonPlayerScreen`.
- **Backend base URL** — `EXPO_PUBLIC_API_BASE_URL` in `.env` points to the active staging host. Confirm with the team.

---

## ✅ Closing the Loop

When all sprints are 🟢:
1. Update `.claude/_specs/010-student-flow-updates.md` → `**Status:** shipped`
2. Update `.claude/_plan/2026-05-20-student-flow-updates.md` → `**Status:** 🟢 Complete`
3. Update this README's table — fill in Actual hours and Done dates
4. `git add .` → `git commit -m "feat(student): wire full student flow to TCCR API v2.3"`
5. Open PR: `feat/student-flow-updates` → `development`
6. After QA on `development` passes, team lead merges `development` → `main`
