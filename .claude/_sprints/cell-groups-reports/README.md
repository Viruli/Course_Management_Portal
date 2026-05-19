# Sprints: Cell Groups and Cell Reports

**Plan:** [`.claude/_plan/2026-05-19-cell-groups-reports.md`](../../_plan/2026-05-19-cell-groups-reports.md)
**Spec:** [`.claude/_specs/008-cell-groups-reports.md`](../../_specs/008-cell-groups-reports.md)
**Branch:** `feat/cell-groups-reports`
**Created:** 2026-05-19
**Sprints:** 7

---

## 🏃 Overview

| # | Sprint | Status | Est. | Actual | Started | Done |
|---|--------|--------|------|--------|---------|------|
| 1 | Service Layer | 🟢 Complete | 4 h | 0.5 h | 2026-05-19 | 2026-05-19 |
| 2 | Offline Draft Store | 🟢 Complete | 2 h | 0.2 h | 2026-05-19 | 2026-05-19 |
| 3 | UI Wiring — Leader / G12 | 🟢 Complete | 9 h | 1.5 h | 2026-05-19 | 2026-05-19 |
| 4 | UI Wiring — Member | 🟢 Complete | 2 h | 0.3 h | 2026-05-19 | 2026-05-19 |
| 5 | Navigation Updates | 🟢 Complete | 2 h | 0.3 h | 2026-05-19 | 2026-05-19 |
| 6 | Edge Cases & Polish | 🟢 Complete | 3 h | 0.2 h | 2026-05-19 | 2026-05-19 |
| 7 | Full Testing | 🟡 Not Started | 4 h | — | — | — |

**Total estimated:** ~26 hours (4–5 days)

**Status legend:** 🟡 Not Started · 🔵 In Progress · 🟢 Complete · 🔴 Blocked · ⏸ Paused

---

## 📂 Sprint Files

1. [Sprint 1 — Service Layer](./sprint-01-service-layer.md)
2. [Sprint 2 — Offline Draft Store](./sprint-02-offline-draft-store.md)
3. [Sprint 3 — UI Wiring: Leader / G12](./sprint-03-ui-wiring-leader-g12.md)
4. [Sprint 4 — UI Wiring: Member](./sprint-04-ui-wiring-member.md)
5. [Sprint 5 — Navigation Updates](./sprint-05-navigation-updates.md)
6. [Sprint 6 — Edge Cases & Polish](./sprint-06-edge-cases-polish.md)
7. [Sprint 7 — Full Testing](./sprint-07-testing.md)

---

## 🎯 Current Sprint
**Active:** Sprint 7 — Full Testing
**Progress:** 6 / 7 sprints complete (86%)

---

## 📐 Dependency Chain

```
Sprint 1 (Service Layer)
  └── Sprint 2 (Draft Store)
        └── Sprint 3 (UI — Leader/G12)  ←── also needs Sprint 1
              └── Sprint 5 (Navigation)
  └── Sprint 4 (UI — Member)            ←── only needs Sprint 1
        └── Sprint 5 (Navigation)
              └── Sprint 6 (Polish)
                    └── Sprint 7 (Testing)
```

Sprints 3 and 4 can run in parallel after Sprints 1 and 2 are done.

---

## 🔍 Finding the next sprint

```powershell
# PowerShell
Select-String -Path .claude/_sprints/cell-groups-reports/sprint-*.md -Pattern "🟡 Not Started|🔵 In Progress" -List | Select-Object -First 1
```

```bash
# Git Bash / WSL
grep -l "🟡 Not Started\|🔵 In Progress" .claude/_sprints/cell-groups-reports/sprint-*.md | head -1
```

---

## ✅ Closing the Loop

When all sprints are 🟢:
1. Update `.claude/_specs/008-cell-groups-reports.md` → `**Status:** shipped`
2. Update `.claude/_plan/2026-05-19-cell-groups-reports.md` → `**Status:** 🟢 Complete`
3. Update this README's table — fill in Actual hours and Done dates
4. `git add .` → `git commit -m "feat(cell-groups): wire cell groups and reports to API"`
5. Open PR: `feat/cell-groups-reports` → `development` — reference this spec in the PR description
6. After QA on `development` passes, team lead merges `development` → `main`
