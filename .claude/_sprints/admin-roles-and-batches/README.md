# Sprints: Admin Leader Promotion and Batch Lifecycle

**Plan:** [`.claude/_plan/2026-05-19-admin-roles-and-batches.md`](../../_plan/2026-05-19-admin-roles-and-batches.md)
**Spec:** [`.claude/_specs/008-admin-roles-and-batches.md`](../../_specs/008-admin-roles-and-batches.md)
**Branch:** `feat/admin-roles-and-batches`
**Created:** 2026-05-19
**Sprints:** 5

---

## 🏃 Overview

| # | Sprint | Status | Est. | Actual | Started | Done |
|---|--------|--------|------|--------|---------|------|
| 1 | Service Layer | 🟢 Complete | 4h | ~25 min | 2026-05-19 | 2026-05-19 |
| 2 | State (verify no-op) | 🟢 Complete | 0.5h | ~5 min | 2026-05-19 | 2026-05-19 |
| 3 | UI Wiring | 🟢 Complete | 6h | ~45 min | 2026-05-19 | 2026-05-19 |
| 4 | Edge Cases & Polish | 🟢 Complete | 2h | ~10 min | 2026-05-19 | 2026-05-19 |
| 5 | Manual Test on Device | 🔴 Blocked | 2h | — | 2026-05-19 | — |

**Total estimated:** ~14.5h (≈ 1.8 days)
**Status legend:** 🟡 Not Started · 🔵 In Progress · 🟢 Complete · 🔴 Blocked · ⏸ Paused

---

## 📂 Sprint Files

1. [Sprint 1 — Service Layer](./sprint-01-service-layer.md)
2. [Sprint 2 — State (verify no-op)](./sprint-02-state.md)
3. [Sprint 3 — UI Wiring](./sprint-03-ui-wiring.md)
4. [Sprint 4 — Edge Cases & Polish](./sprint-04-edge-cases-and-polish.md)
5. [Sprint 5 — Manual Test on Device](./sprint-05-manual-test-on-device.md)

---

## 🎯 Current Sprint
**Active:** Sprint 5 — Manual Test on Device 🔴 Blocked (Metro resolver cache, see sprint file)
**Progress:** 4 / 5 sprints complete (80%)

---

## 🔍 Finding the next sprint

```powershell
# PowerShell
Select-String -Path .claude/_sprints/admin-roles-and-batches/sprint-*.md -Pattern "🟡 Not Started|🔵 In Progress" -List | Select-Object -First 1
```

```bash
# Git Bash / WSL
grep -l "🟡 Not Started\|🔵 In Progress" .claude/_sprints/admin-roles-and-batches/sprint-*.md | head -1
```

---

## ✅ Closing the loop

When all sprints are 🟢:
1. Update the plan's status to 🟢 Complete.
2. Update the spec's status to `shipped`.
3. Update `.claude/_notes/admin-api-gaps-2026-05-19.md` — move integrated rows up.
4. Open a PR for `feat/admin-roles-and-batches` into **`development`** (not `main` — per project branching convention).
5. Reference this sprint folder and spec 008 in the PR description.
