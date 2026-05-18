---
name: feature-spec
description: Create a feature spec file and feature branch from a short description
argument-hint: Short feature description (paragraph or sentence)
allowed-tools: Read, Write, Glob, Bash
---

# Feature Spec Creator (TCCR Mobile)

Generates a per-feature spec markdown file and creates a fresh git branch for the work.
All feature branches are created from — and must be merged back into — the **`development`** branch.
Only after QA passes on `development` is it merged into `main`.

## Branch hierarchy

```
main           ← production-ready; never commit features directly here
  └── development  ← integration branch; all feature work lands here first
        └── feat/<slug>  ← one branch per feature, created here by this command
```

## Workflow

### 1. Git Check
Run `git status`. If there are uncommitted changes (modified, staged, or untracked source files), **stop and ask the user**:

```
⚠️  You have uncommitted changes:
<short summary>

Commit them, stash them, or discard before creating a new feature branch?
```

Wait for the user to act before continuing. Do **not** auto-commit or auto-stash.

### 2. Parse $ARGUMENTS
From the user's paragraph, derive:

- **Title** — Title Case, ≤ 80 chars (e.g. `"Sign In With Email and Password"`)
- **Slug** — kebab-case, `a-z0-9-` only, ≤ 40 chars (e.g. `sign-in-email-password`)
- **Branch** — `feat/<slug>`
- **Spec number** — next available `NNN` from `.claude/_specs/` (3 digits, zero-padded)

If the description is too vague to derive a title/slug, ask the user one clarifying question before continuing.

### 3. Confirm With User
Before creating anything, show the user:

```
About to create:
  Branch: feat/<slug>  (from development)
  Spec:   .claude/_specs/NNN-<slug>.md
  Title:  <Title>

Proceed? (y/n)
```

Wait for confirmation.

### 4. Create Branch from `development`
Switch to `development`, pull the latest, then create the feature branch:

```bash
git fetch origin development
git switch development
git pull origin development
git switch -c feat/<slug>
```

If the branch already exists locally, append `-2`, `-3`, … until unique.

### 5. Load Context
Read for context before writing the spec:
- `CLAUDE.md` — project conventions
- `.claude/Blueprint/TCCR_System_Blueprint.md` — target architecture (v2)
- `.claude/_specs/template.md` — spec template
- API reference section relevant to the feature (if the user pasted it earlier in the conversation, use that; otherwise leave the API Contract section as a TODO)

### 6. Write `.claude/_specs/NNN-<slug>.md`
Use `.claude/_specs/template.md` verbatim and fill in only the sections you can confidently infer from the user's paragraph. Leave the rest as `_TODO_` markers so the user fills them in.

**Rules:**
- Describe WHAT, not HOW. Don't pre-decide implementation details.
- Use plain language; no code blocks unless quoting the API contract.
- Reference exact paths (`src/screens/...`) for affected files when obvious.
- Mark anything you're guessing with `(?)`.

### 7. Report
```
✅ Feature spec created.

Branch:  feat/<slug>     (switched, based on development)
Spec:    .claude/_specs/NNN-<slug>.md
Title:   <Title>

📚 Context loaded:
  - CLAUDE.md
  - .claude/Blueprint/TCCR_System_Blueprint.md
  - <other refs>

Next:
  1. Open the spec, fill the _TODO_ sections.
  2. git add .claude/_specs/NNN-<slug>.md
  3. git commit -m "docs(spec): add <slug>"

When work is complete:
  - Merge feat/<slug> → development  (never directly into main)
  - After QA on development passes, development → main is merged by the team lead.
```

Do **not** auto-commit the new spec file.

## Errors

| Issue | Action |
|-------|--------|
| Dirty working dir | Stop, show summary, ask user to commit/stash |
| Paragraph too vague | Ask one clarifying question (goal? user? endpoint?) |
| `development` branch missing locally | Run `git fetch origin development && git switch development` to restore it |
| Branch already exists | Append `-2`, `-3`, … |
| `.claude/_specs/template.md` missing | Stop, tell the user the template is missing |
| User answers `n` to confirmation | Abort cleanly, no changes made |

## Example

Input:
```
/feature-spec Wire the cell report form to POST /api/v1/cells/{id}/cell-reports and persist the draft locally when offline.
```

Output:
```
About to create:
  Branch: feat/cell-report-submit  (from development)
  Spec:   .claude/_specs/008-cell-report-submit.md
  Title:  Cell Report Form Submission

Proceed? (y/n)

[after y]

✅ Feature spec created.
Branch:  feat/cell-report-submit     (switched, based on development)
Spec:    .claude/_specs/008-cell-report-submit.md
📚 Context loaded:
  - CLAUDE.md
  - .claude/Blueprint/TCCR_System_Blueprint.md
  - API Reference §10 (Cell Reports)

Next:
  1. Open the spec, fill the _TODO_ sections.
  2. git add .claude/_specs/008-cell-report-submit.md
  3. git commit -m "docs(spec): add cell-report-submit"

When work is complete:
  - Merge feat/cell-report-submit → development
  - After QA on development passes, development → main is merged by the team lead.
```

---
v2.0.0
