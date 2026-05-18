# TCCR — System Blueprint
## The Christian Center Rathmalana · Unified Platform Architecture
### Bible School (former CMP) · Cell Groups · Analytics · Identity & Access

**Document version:** 2.0.0
**Date:** 16 May 2026
**Organisation:** Future CX Lanka (Pvt) Ltd
**Status:** Architecture Baseline — paired with TCCR SRS v2.0 (15 May 2026)
**Supersedes:** CMP Mobile Frontend Blueprint v1.0.0 (07 May 2026)

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Strategic Context — Why a New Blueprint](#2-strategic-context--why-a-new-blueprint)
3. [V1 → V2 Delta Analysis](#3-v1--v2-delta-analysis)
4. [System Architecture Overview](#4-system-architecture-overview)
5. [Repository & Codebase Topology](#5-repository--codebase-topology)
6. [Domain Model & Data Architecture](#6-domain-model--data-architecture)
7. [Identity, Authentication & Authorisation](#7-identity-authentication--authorisation)
8. [Module Specification — Bible School (refactored CMP)](#8-module-specification--bible-school-refactored-cmp)
9. [Module Specification — Cell Groups](#9-module-specification--cell-groups)
10. [Module Specification — Cell Reports](#10-module-specification--cell-reports)
11. [Module Specification — Analytics & Dashboards](#11-module-specification--analytics--dashboards)
12. [Module Specification — Notifications](#12-module-specification--notifications)
13. [Module Specification — Localisation (i18n)](#13-module-specification--localisation-i18n)
14. [Module Specification — Audit & Accountability](#14-module-specification--audit--accountability)
15. [API Surface — REST Contract](#15-api-surface--rest-contract)
16. [Mobile Application Blueprint (React Native)](#16-mobile-application-blueprint-react-native)
17. [Admin Web Portal Blueprint (Next.js + Redux)](#17-admin-web-portal-blueprint-nextjs--redux)
18. [Backend Service Blueprint (Node.js + Express)](#18-backend-service-blueprint-nodejs--express)
19. [Scheduled Jobs & Background Workers](#19-scheduled-jobs--background-workers)
20. [Offline & Sync Architecture (Mobile)](#20-offline--sync-architecture-mobile)
21. [Cross-Cutting Concerns](#21-cross-cutting-concerns)
22. [Security Architecture](#22-security-architecture)
23. [Migration & Refactor Plan — CMP → Bible School](#23-migration--refactor-plan--cmp--bible-school)
24. [Deployment, Environments & DevOps](#24-deployment-environments--devops)
25. [Testing Strategy](#25-testing-strategy)
26. [Risk Register & Mitigations](#26-risk-register--mitigations)
27. [SRS Traceability Matrix](#27-srs-traceability-matrix)
28. [Glossary](#28-glossary)

---

## 1. Executive Summary

The Christian Center Rathmalana (TCCR) platform is the successor product to the Course Management Portal (CMP). It is not a replacement but an **expansion**: the CMP product is preserved in full and re-packaged as the **Bible School** module of a larger, multi-module church-management platform. The new platform additionally introduces a **Cell Groups** module (small-group community life), a network-aware **Analytics** layer, a richer **role model** (six roles, additive), and full **tri-lingual** support (Sinhala, Tamil, English).

This blueprint is the authoritative architecture specification for TCCR Version 2. It is written for engineering, QA, and operations stakeholders, and it traces every architectural decision back to the TCCR SRS v2.0 and to the V1 blueprint where carry-over is intended.

### The five architectural commitments of TCCR

1. **CMP capabilities are preserved.** Every CMP V1 feature continues to work for legacy users post-migration. The CMP becomes the Bible School module of TCCR, with additive changes (Batches, Semester timelines, image attachments) and one breaking refactor for the registration outcome (Member by default rather than pending Student). All V1 API paths remain stable; V2 endpoints are additive under the same `/api/v1` namespace.

2. **The middleware is the single source of truth.** Authorisation, validation, and state transitions live in one place — the Node.js/Express API tier. Both clients (mobile + admin web) render state and dispatch intent; neither client encodes authoritative business rules.

3. **Roles are additive, not hierarchical.** A user may simultaneously be a Student, a Leader, and an Admin. The `roles[]` array on the user record is the single decision input for authorisation; permissions accumulate by union, with one explicit hierarchy rule (Super Admin includes all Admin privileges).

4. **Mobile is the primary surface for end-users.** Members, Students, Leaders, and G12 Leaders work on the mobile app. The web portal exists for Admin and Super Admin operations. The Cell Report entry flow is mobile-first, offline-tolerant, and completable in under three minutes on a mid-range Android device.

5. **Two-layer access control.** RBAC is enforced both at the API middleware tier (primary, authoritative) and through Firestore Security Rules (defence in depth). A misconfiguration in one layer is caught by the other.

### The two products inside one platform

| Module           | Status in V2          | Primary actors                                  | Source of truth         |
| ---------------- | --------------------- | ----------------------------------------------- | ----------------------- |
| **Bible School** | Refactored from CMP   | Member, Student, Admin, Super Admin             | `/courses`, `/courses/{id}/batches`, `/courses/{id}/semesters`, `/courses/{id}/semesters/{id}/subjects`, `/enrollments`, `/role_requests`, `/progress` |
| **Cell Groups**  | New in V2             | Member, Leader, G12 Leader, Admin, Super Admin  | `/cell_groups`, `/cell_groups/{id}/cell_reports`, `/analytics_snapshots` |

The two modules share Identity, Notifications, Localisation, Audit, and Analytics. They do not share business logic — a defect in one module cannot leak into the other.

---

## 2. Strategic Context — Why a New Blueprint

The CMP V1 blueprint described a single-product mobile application against a single-product backend. Its assumptions no longer hold:

- **Product scope has doubled.** CMP shipped one module; TCCR ships two main modules plus an analytics surface, an audit surface, and a localisation surface. A blueprint that addresses only the mobile client of a single module is no longer the right unit of documentation.

- **The role model has changed shape.** V1 used a scalar `role` field — a user was *either* a Student *or* an Admin *or* a Super Admin. V2 requires additive roles: a Leader who is also a Student who is also a Member is a normal state, not an edge case. Every authorisation check and every navigation decision must be re-thought against `roles[]` rather than `role`.

- **The registration outcome is inverted.** V1 created a pending Student record awaiting Admin approval. V2 creates an active Member account immediately on registration and only later promotes some Members to Students via an approval workflow. This is the largest behavioural break in the platform, and every screen and endpoint touched by registration must be revisited.

- **A web admin portal is now in scope.** V1 was mobile-only. V2 introduces a responsive Next.js + Redux admin web portal for Admin and Super Admin operations, while keeping the mobile app as the surface for end-users (Member, Student, Leader, G12 Leader).

- **Federated identity is mandatory.** V1 supported only Email + Password. V2 adds Google and Apple sign-in as primary methods alongside Email + Password. The identity layer must support linking and unlinking providers, and OAuth tokens must be exchanged for Firebase sessions and discarded.

- **Tri-lingual content is non-negotiable.** Every user-visible string, every notification template, every email body must exist in Sinhala, Tamil, and English with key parity enforced in CI.

- **Two release cadences must coexist.** The Bible School module evolves slowly (course content publication is the most common change). The Cell Groups module evolves weekly (every meeting produces a cell report). The architecture must allow each module to ship at its own cadence without coupling.

For these reasons, this document does not patch the V1 blueprint — it replaces it. The V1 blueprint remains available as historical reference; the CMP module-level details inside this document supersede the V1 blueprint where they differ.

---

## 3. V1 → V2 Delta Analysis

### 3.1 What is **carried over** unchanged

These elements of V1 are preserved as-is in V2 to minimise rewrite cost:

| Element                                       | Rationale for preservation                                                       |
| --------------------------------------------- | -------------------------------------------------------------------------------- |
| API base path `/api/v1`                       | V2 endpoints are additive; existing clients continue to work without modification |
| Firebase as the identity provider             | Switching identity providers mid-platform would be costly and add no user value  |
| Cloud Firestore as the primary data store     | Document model fits both Bible School and Cell Groups; security rules carry over |
| YouTube IFrame Player API for lesson video    | Constraint: TCCR does not host video files                                       |
| Mobile tech: React Native + Zustand + TanStack Query + NativeWind + MMKV | V1 stack proved out; only the navigation tree and store shapes change |
| Subject attachments (PDF, DOCX)               | Continue to work; PNG/JPG is additive                                            |
| Per-subject progress tracking                 | Continues unchanged; `batchId` is added to scope queries by intake cohort        |
| Notifications: in-app + email + push          | Channel model preserved; templates become localisable                            |
| Audit log: append-only, viewable by Admin     | Surface model unchanged; new actions are added                                   |

### 3.2 What is **amended** in V2

These elements of V1 still exist but change shape:

| Element                       | V1 shape                                              | V2 shape                                                                                       |
| ----------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| User role field               | Scalar `role: 'student' | 'admin' | 'super_admin'`    | Array `roles: string[]` containing one or more of `member`, `student`, `leader`, `g12`, `admin`, `super_admin` |
| Registration outcome          | Pending Student awaiting Admin approval               | Active Member, signed in immediately, may later request Student promotion                      |
| Course hierarchy              | Course → Semester → Subject → Lesson                  | Course → Batch (intake) and in parallel Course → Semester → Subject → Lesson; Batch carries only intake metadata, content lives under Course |
| Semester data                 | Static `number` only                                  | Adds `openDate` and `endDate` driving auto-disable behaviour                                   |
| Subject attachments           | PDF, DOCX                                             | Adds PNG, JPG cover-image URLs                                                                 |
| Enrollment target             | Course                                                | Specific Batch of a Course                                                                     |
| First-time enrollment flow    | Standalone Admin approval of enrollment               | Atomic single-transaction approval of role grant + enrollment                                  |
| Auth providers                | Email + Password only                                 | Email + Password, Google, Apple                                                                |
| User profile                  | First name, last name, email, password, photo         | Adds `preferredLanguage` (`si` / `ta` / `en`), `providers[]`                                   |
| Status field                  | `pending_approval`, `approved`, `rejected`, `suspended` | `active`, `suspended`, `deactivated` — pending-approval state is gone (Members are always active) |
| Auth gate routing             | Three top-level navigators (Student / Admin / SuperAdmin) | One unified navigator with module entry points conditionally rendered from `roles[]`         |
| Notifications                 | English only                                          | Templates rendered in user's `preferredLanguage`; rendered locale stored on the message        |
| Sync queue store              | Profile edits only                                    | Profile edits AND Cell Report drafts (24-hour retry window)                                    |

### 3.3 What is **net new** in V2

Net-new capabilities have no V1 analogue:

| Capability                       | Storage / Surface                                            | Key requirements                                                                               |
| -------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| Member role                      | `users.roles[]`                                              | Default role at registration; read-only access to home, Bible School catalogue, own cells      |
| Leader role                      | `users.roles[]`                                              | Owns cells; files reports; off-system appointment recorded by Admin / G12                      |
| G12 Leader role                  | `users.roles[]`                                              | Supervises Leaders; may promote Leader → G12; full network analytics                           |
| Role-request workflow            | `role_requests` collection                                   | Member submits one form with course + batch + student-role request                             |
| Course Batches (intakes)         | `courses/{id}/batches` sub-collection                        | Intake metadata only — name, start, end, capacity, state; no curriculum                        |
| Semester open/end timeline       | `semesters.openDate` + `semesters.endDate`                   | Auto-disable after endDate; preserves access for already-enrolled Students                     |
| Cell Groups                      | `cell_groups` root collection                                | Name, type (g12/care/children/outreach), area, leader, G12 leader, members[], counters         |
| Cell Reports                     | `cell_groups/{id}/cell_reports` sub-collection               | Per-meeting record; immutable; void-and-resubmit for corrections                               |
| Analytics snapshots              | `analytics_snapshots` root collection                        | Pre-aggregated weekly (YYYY-WW) and monthly (YYYY-MM) metrics; powers dashboards               |
| Role-aware dashboards            | API-driven; rendered on mobile and web                       | Leader, G12, Admin/Super Admin scopes; charts for cell count, attendance, growth, meeting types|
| Federated sign-in                | Firebase Auth (Google, Apple providers)                      | Tokens exchanged for Firebase session and discarded                                            |
| Tri-lingual UI + notifications   | Locale resource bundles + `users.preferredLanguage`          | English, Sinhala, Tamil; CI key parity check                                                   |
| Per-user audit log viewer        | Existing `audit_log` collection, new admin endpoint          | Admin and Super Admin can view any user's audit log entries                                    |
| Web admin portal                 | New `/apps/admin-web` repo / package                         | Next.js + Redux + TanStack Query; latest two majors of Chrome / Edge / Firefox / Safari        |
| Background jobs service          | New `/services/jobs` package                                 | Semester end-date sweep, analytics snapshot computation, notification fan-out                  |
| Cell Report offline drafting     | Extended `syncQueueStore` on mobile                          | Drafts persisted to encrypted local DB; retried up to 24 hours after reconnect                 |

### 3.4 What is **explicitly out of scope** for V2

These items are deferred and must not be designed in (per SRS section 1.2.2 and 12):

- Automated grading, quizzes, certification issuance
- Multi-tenancy
- Public discussion threads, comments, ratings
- Online payments, donations, e-commerce
- Native video hosting (YouTube remains the source)
- Public-facing church website features
- Voice input for Cell Report free-text fields (planned post-V2)

The architecture must remain compatible with these future enhancements without paying for them today — see §6.6 for the tenant-prefix readiness on collections.

---

## 4. System Architecture Overview

### 4.1 Architectural style

TCCR adopts a **layered, service-oriented architecture** organised as a **modular monolith** on the application tier. The single deployable API service is internally partitioned into domain modules — Identity, Bible School, Cell Groups, Analytics, Notifications, Audit — each with a clean internal contract and a well-defined slice of the Firestore data model.

The modular-monolith choice over microservices is deliberate. At the projected scale (10,000 registered users, 500 concurrent cells, 100,000 cell reports per year — see NFR-SCA-001 and NFR-SCA-002), microservices would impose operational overhead without delivering scaling benefit. The internal module boundaries are nonetheless tight enough that any module can be extracted into a separate service later if growth demands it.

### 4.2 Three tiers, one platform

```
+----------------------------------------------------------------------+
|                       PRESENTATION TIER                              |
|                                                                      |
|  +---------------------------+    +-------------------------------+  |
|  | Mobile App (React Native) |    | Admin Web (Next.js + Redux)   |  |
|  |  Member / Student         |    |  Admin                        |  |
|  |  Leader / G12 Leader      |    |  Super Admin                  |  |
|  +---------------------------+    +-------------------------------+  |
|                                                                      |
|  Tri-lingual (si / ta / en) · Theme-adaptive · Offline-tolerant      |
|  Firebase Auth client SDK (Email · Google · Apple)                   |
+----------------------------------------------------------------------+
                                  |
                                  | HTTPS / TLS 1.2+
                                  | Bearer: Firebase ID token
                                  v
+----------------------------------------------------------------------+
|                   API / APPLICATION TIER                             |
|                                                                      |
|  Node.js 20 LTS · Express 4 · TypeScript · Zod                       |
|  Deployed on Google Cloud Run · Auto-scale to zero                   |
|                                                                      |
|  Middleware chain:                                                   |
|   authenticate -> authorize -> validateBody -> locale -> handler     |
|                              -> audit -> rateLimit -> errorHandler   |
|                                                                      |
|  Domain modules (single deployable monolith):                        |
|   Identity | Bible School | Cell Groups | Cell Reports               |
|   Analytics | Notifications | Audit                                  |
|                                                                      |
|  Scheduled jobs (separate Cloud Run service):                        |
|   Semester sweep | Analytics snapshot | Notification fan-out         |
+----------------------------------------------------------------------+
                                  |
                                  | Firebase Admin SDK
                                  v
+----------------------------------------------------------------------+
|                          DATA TIER                                   |
|                                                                      |
|  Cloud Firestore (Native mode) — transactional + reference data      |
|  Firebase Cloud Storage         — attachments, images, photos        |
|  Firebase Authentication        — identity records (managed)         |
|  Firebase Cloud Messaging       — push to Android + iOS              |
|                                                                      |
|  Cloud Logging · Cloud Trace · Cloud Error Reporting                 |
+----------------------------------------------------------------------+
```

### 4.3 Tier responsibilities

**Presentation tier.** Mobile and web clients are presentation layers. They render state and dispatch user intent. They MUST NOT replicate authoritative business rules; any divergence between a client check and the server check is a defect to be fixed by removing the client check, not by reconciling them. Clients hold their own short-term UI state (selected tab, scroll position, draft form fields), their own local-first caches (TanStack Query persisters), and — on mobile only — a sync queue for offline-tolerant mutations.

**API / application tier.** The API tier owns every authorisation decision, every data validation, every state transition, every audit-log emission, every localised template render, every analytics snapshot read. The clients receive computed results; they do not compute results themselves. This boundary is enforced through one rule: any mutation reaches Firestore exclusively through the Firebase Admin SDK inside the API service. Mobile and web clients never write to Firestore directly through client SDKs (Firestore Security Rules are the second line of defence, not the first).

**Data tier.** Cloud Firestore is the transactional system of record. Firebase Cloud Storage holds binary objects under predictable paths. Firebase Authentication stores credentials and federated provider mappings. Firebase Cloud Messaging delivers push. The data tier is uniformly Google-managed, single-region by default with disaster-recovery posture defined in NFR-AVA-002/003.

### 4.4 Cross-cutting middleware chain

Every API endpoint passes through a fixed middleware chain in this order:

1. **authenticate** — Validates the Firebase ID token from the Authorization header. Resolves `{ uid, roles[], preferredLanguage }` from custom claims maintained by a claim-sync job that fires whenever `users.roles[]` changes. Rejects with 401 on missing or invalid token.

2. **authorize(role-list-or-action-key)** — Centralised RBAC gate. Accepts either a list of acceptable roles (any one is sufficient) or a fine-grained action key (e.g. `cell_report.file`). Decisions are evaluated against the union of the caller's `roles[]`. Rejects with 403 on mismatch.

3. **validateBody(schema)** — Zod schema validation. Emits structured 400 errors keyed by field path. Schemas live in `/packages/shared/schemas` so both clients and the server share the same validation definitions.

4. **locale** — Resolves the active locale in priority order: `Accept-Language` header → user profile's `preferredLanguage` → English default. Attaches the resolved locale to the request so downstream handlers can render templated strings.

5. **handler** — The domain-specific business logic. Always reads through and writes through repository functions, never directly through the Firebase Admin SDK.

6. **audit** — Wraps every state-changing handler. Records actor UID, action key, target collection, target ID, before/after snapshots, and the request ID. Read-only operations skip audit emission.

7. **rateLimit** — Per-IP and per-UID throttles on sensitive endpoints: registration, login, password reset, role-request submission, cell-report write. Different limits per endpoint class.

8. **errorHandler** — Last-resort error envelope. Maps any uncaught exception to a structured `{ code, message, details[], requestId }` response with appropriate HTTP status. Never leaks stack traces.

### 4.5 Architectural invariants

The following invariants are non-negotiable across all of TCCR. Any future PR that violates one of these must either be rejected or accompanied by a deliberate, documented amendment to this blueprint.

| #  | Invariant                                                                                            | Rationale                                                                                     |
| -- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| I1 | All authorisation decisions are made by the API tier.                                                | Single source of truth; no client-side rule replication.                                      |
| I2 | All state-changing reaches Firestore through the Firebase Admin SDK in the API service.              | Security rules are defence in depth, not the primary control.                                 |
| I3 | The `roles[]` array on a user record is the only decision input for authorisation.                   | No status-based gating, no parallel permission tables, no surprise inputs.                    |
| I4 | The `users` document is the source of truth for `preferredLanguage`; templates render from it.       | One language switch in the profile changes every channel.                                     |
| I5 | Course curriculum is read from the Course path (not the Batch path).                                 | Batches differ only in intake timing; all batches of a course share semesters and subjects.   |
| I6 | Cell Reports are immutable once submitted; corrections are filed as new reports with `voided=true`.  | Auditability of cell life; no silent rewrites.                                                |
| I7 | Audit log is append-only; no API path allows modification or deletion of audit entries.              | Compliance + incident response integrity.                                                     |
| I8 | The mobile app uses Zustand for client state; the web app uses Redux for client state.               | Documented technology choice per surface; matches V1 (mobile) and SRS section 2.1 (web).      |
| I9 | TanStack Query is the server-state cache on both mobile and web.                                     | Uniform server-state semantics regardless of surface.                                         |
| I10| The API namespace is `/api/v1`. V2 endpoints are additive; V1 endpoint paths remain stable.          | Backward compatibility for legacy CMP clients during migration window.                        |

---

## 5. Repository & Codebase Topology

### 5.1 Monorepo structure

TCCR is delivered as a **multi-package monorepo** with the following top-level layout. This replaces the V1 layout in which `slp-mobile` and the backend lived in separate repositories.

```
tccr/
├── apps/
│   ├── mobile/                         # React Native — TCCR end-user app
│   │   └── (Member, Student, Leader, G12 Leader)
│   │
│   └── admin-web/                      # Next.js + Redux — Admin / Super Admin portal
│       └── (Admin, Super Admin)
│
├── services/
│   ├── api/                            # Node.js + Express monolith
│   │   └── (Identity · Bible School · Cell Groups · Cell Reports
│   │        Analytics · Notifications · Audit)
│   │
│   └── jobs/                           # Scheduled functions
│       └── (Semester sweep · Analytics snapshot · Notification fan-out
│            Claim-sync · Audit archival)
│
├── packages/
│   └── shared/                         # Shared across apps and services
│       └── types/                      # TypeScript interfaces mirroring API + Firestore
│       └── schemas/                    # Zod validation schemas (shared client + server)
│       └── i18n/                       # English / Sinhala / Tamil resource bundles
│       └── constants/                  # Role keys, error codes, action keys, route names
│
└── infra/
    ├── firestore.rules                 # Firestore security rules
    ├── firestore.indexes.json          # Composite index definitions
    ├── storage.rules                   # Cloud Storage rules
    ├── terraform/                      # Cloud Run, IAM, env config
    └── github-actions/                 # CI/CD pipeline definitions
```

### 5.2 Why a monorepo

The V1 model placed mobile and backend in separate repositories with their own CI/CD. V2 needs a shared TypeScript type system because:

- Domain types (User, Course, Batch, CellGroup, CellReport, RoleRequest) appear identically in the mobile app, the admin web, and the API service. A single source of truth (in `packages/shared/types`) prevents drift.

- Validation schemas (Zod) MUST be identical on the client (for fast feedback) and on the server (for authoritative validation). Sharing the schema definition prevents client/server validation divergence.

- Locale resource keys MUST exist with parity across English, Sinhala, and Tamil. A CI key-parity check runs against the shared bundle and fails the build if a key is missing from any language.

- Constants (role names, action keys, error codes, FCM categories) are stable strings that appear in many places. Centralising them removes a common bug source.

A monorepo with workspace-aware tooling (npm workspaces or pnpm workspaces) gives all of the above without the operational cost of multi-repo coordination.

### 5.3 Independent release cadence inside one repo

Each `apps/*` and `services/*` package has its own version, its own CHANGELOG, and its own deployable artefact. The monorepo CI is configured so that:

- A change confined to `apps/mobile/**` triggers only the mobile build pipeline.
- A change to `services/api/**` triggers the API build and deploy.
- A change to `packages/shared/**` triggers all dependent packages' tests (because every consumer depends on it).

This preserves the V1 commitment that mobile, web, and backend can ship at independent cadences while still benefiting from one source tree.

### 5.4 Working-tree principles

- **No circular dependencies between apps.** `apps/mobile` and `apps/admin-web` do not depend on each other; they both depend on `packages/shared`.
- **Services do not depend on apps.** `services/api` and `services/jobs` depend on `packages/shared`; they do not depend on any `apps/*` package.
- **Infra is configuration, not code.** `infra/` contains Terraform, security rules, and pipeline definitions; no business logic.
- **One CI matrix, one deploy matrix.** A single GitHub Actions workflow detects which packages changed and runs only the corresponding pipelines.

---

## 6. Domain Model & Data Architecture

### 6.1 Storage decisions per data class

| Data class                  | Storage                                       | Reason                                                                            |
| --------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------- |
| Identity (uid, email, roles)| Firebase Authentication + `users` collection  | Auth-managed credentials; profile data in Firestore for query                     |
| Federated provider links    | `users.providers[]`                           | Single source of truth for "which providers can sign in to this account"          |
| Role requests               | `role_requests` collection                    | Single document tied to one Member's request; pending state lives here            |
| Audit trail                 | `audit_log` collection (append-only)          | High write rate; never updated; queryable by actor                                |
| Course curriculum           | `courses`, `courses/{id}/semesters`, `courses/{id}/semesters/{id}/subjects` | Shared by all Batches of a Course |
| Course intakes (Batches)    | `courses/{id}/batches` sub-collection         | Time-bound metadata only; no curriculum                                           |
| Enrollments                 | `enrollments` root collection                 | Cross-Course queries (a student's full enrollment history)                        |
| Per-subject progress        | `progress` keyed by `{userUid}_{subjectId}`   | Composite key avoids index pressure on multi-field queries                        |
| Cell groups                 | `cell_groups` root collection                 | Cross-Leader queries (G12 network view)                                           |
| Cell reports                | `cell_groups/{id}/cell_reports` sub-collection| Reports are tightly scoped to a parent cell; sub-collection avoids cross-cell scans|
| Analytics snapshots         | `analytics_snapshots` root collection         | Keyed by scope + period; dashboard queries read here, not raw reports             |
| Notifications               | `notifications` root collection               | Per-recipient timeline                                                            |
| Subject attachments / images| Firebase Cloud Storage with predictable paths | Binary objects; signed URLs issued by API tier                                    |
| Cell report attachments     | Firebase Cloud Storage with predictable paths | Optional; PNG/JPG only in V2                                                      |

### 6.2 Collection inventory (V2 final state)

```
Identity & Access
  /users/{uid}                                  [V1 amended]
  /role_requests/{id}                           [NEW V2]
  /audit_log/{id}                               [V1 carried over]

Bible School (formerly CMP)
  /courses/{courseId}                           [V1 amended]
    /batches/{batchId}                          [NEW V2 sub-collection]
    /semesters/{semesterId}                     [V1 amended]
      /subjects/{subjectId}                     [V1 amended]
  /enrollments/{id}                             [V1 amended]

Cell Groups (entirely new module)
  /cell_groups/{cellId}                         [NEW V2]
    /cell_reports/{reportId}                    [NEW V2 sub-collection]

Engagement
  /progress/{userUid_subjectId}                 [V1 amended]
  /notifications/{id}                           [V1 amended]
  /analytics_snapshots/{scope_periodKey}        [NEW V2]
```

### 6.3 Document-shape principles

Every Firestore document in TCCR carries the following baseline fields unless explicitly noted:

- `createdAt: Timestamp` — server-set at write time; immutable.
- `updatedAt: Timestamp` — server-set on every mutation. Omitted on append-only collections (`audit_log`, `cell_reports` once submitted).
- `id` is the document ID and is not stored as a field unless query patterns require it.

References to other documents are logical foreign keys — Firestore does not enforce referential integrity. The API tier validates references on write; security rules cross-check on read where feasible.

### 6.4 Hierarchy: Course → Batch || Semester → Subject

The single most important data-model change in V2 is the introduction of Batches **alongside** Semesters under a Course. The intuition:

```
Course (one entity per programme; carries the curriculum)
  |
  +-- Batches (1..M)        — intake cohorts; "2026 Intake", "2027 Intake"
  |                            no curriculum here; only intake dates
  |
  +-- Semesters (1..M)      — the curriculum proper
        |
        +-- Subjects (1..M) — title, description, images, attachments
              |
              +-- Lessons (in subjects.lessons[]) — youtubeVideoId, attachments
```

A Student is enrolled in a *Course via a Batch*. The Student then accesses the Semesters / Subjects / Lessons of the *Course* (not of the Batch). Every Batch of a Course sees the same curriculum; Batches differ only by intake timing and approval state.

This shape supports the V2 use case in which TCCR runs multiple intakes of the same Bible School programme per year. Each intake has its own enrollment window and its own student cohort, but all intakes consume identical curriculum — and any future curriculum update naturally propagates to all currently-enrolled cohorts.

### 6.5 Field-by-field schema reference

This section catalogues every collection's fields. Indexing requirements appear in §6.7.

#### 6.5.1 `users` (Identity)

| Field              | Type                          | Notes                                                                            |
| ------------------ | ----------------------------- | -------------------------------------------------------------------------------- |
| `uid`              | string (PK, mirrors Auth UID) | Document ID                                                                      |
| `firstName`        | string                        |                                                                                  |
| `lastName`         | string                        |                                                                                  |
| `email`            | string, indexed               | Unique across the platform                                                       |
| `phone`            | string                        |                                                                                  |
| `gender`           | string                        |                                                                                  |
| `dateOfBirth`      | timestamp                     |                                                                                  |
| `profilePhotoUrl`  | string                        | Cloud Storage URL                                                                |
| `preferredLanguage`| string, indexed               | `si` / `ta` / `en` — drives UI and notification rendering                        |
| `roles`            | array<string>, indexed (ARRAY_CONTAINS) | Any combination of `member`, `student`, `leader`, `g12`, `admin`, `super_admin` |
| `providers`        | array<string>                 | Linked sign-in providers: `password`, `google.com`, `apple.com`                  |
| `status`           | string, indexed               | `active` / `suspended` / `deactivated`                                           |
| `fcmTokens`        | map<deviceId, token>          | Per-device push tokens; rotated on logout / unregister callback                  |
| `createdAt`        | timestamp                     |                                                                                  |
| `updatedAt`        | timestamp                     |                                                                                  |

The V1 `status: pending_approval` value is gone. Members are active immediately.

#### 6.5.2 `role_requests` (NEW V2)

| Field             | Type                  | Notes                                                                  |
| ----------------- | --------------------- | ---------------------------------------------------------------------- |
| `id`              | string (PK)           | Document ID (auto)                                                     |
| `requesterUid`    | string FK → users     | Indexed                                                                |
| `requestedRole`   | string                | `student` (only in-system path; Leader/G12 are recorded by Admin/G12)  |
| `courseId`        | string FK → courses   | Indexed                                                                |
| `batchId`         | string FK → batches   | Indexed                                                                |
| `status`          | string                | `pending` / `approved` / `rejected` / `withdrawn`. Indexed             |
| `decisionByUid`   | string FK → users     | Who approved or rejected                                               |
| `decisionNote`    | string                | Optional reviewer note                                                 |
| `createdAt`       | timestamp, indexed    |                                                                        |
| `decidedAt`       | timestamp             |                                                                        |

Approval atomically creates the linked `enrollments` document and appends `student` to `users.roles[]` (see §8.4).

#### 6.5.3 `audit_log` (carried over)

| Field             | Type                  | Notes                                                                  |
| ----------------- | --------------------- | ---------------------------------------------------------------------- |
| `id`              | string (PK)           |                                                                        |
| `actorUid`        | string FK → users     | Indexed                                                                |
| `action`          | string                | Stable action key (e.g. `cell_report.file`, `role_request.approve`)    |
| `targetCollection`| string                |                                                                        |
| `targetId`        | string                | Indexed                                                                |
| `before` / `after`| map                   | State snapshots; may be omitted for high-volume read-only actions      |
| `requestId`       | string                | Trace correlation                                                      |
| `createdAt`       | timestamp, indexed    |                                                                        |

The collection is append-only; no API ever updates or deletes an audit entry.

#### 6.5.4 `courses` (V1 amended)

| Field              | Type                  | Notes                                                                  |
| ------------------ | --------------------- | ---------------------------------------------------------------------- |
| `id`               | string (PK)           |                                                                        |
| `name`             | string, indexed       |                                                                        |
| `description`      | string                |                                                                        |
| `coverImageUrl`    | string                |                                                                        |
| `semesterCount`    | number                | Maintained counter; shared by all Batches                              |
| `batchCount`       | number                | Maintained counter (NEW V2)                                            |
| `status`           | string, indexed       | `draft` / `active` / `archived`                                        |
| `createdAt` / `updatedAt` | timestamp      |                                                                        |

#### 6.5.5 `courses/{id}/batches` (NEW V2)

| Field              | Type                          | Notes                                                                  |
| ------------------ | ----------------------------- | ---------------------------------------------------------------------- |
| `id`               | string (PK)                   |                                                                        |
| `courseId`         | string FK → courses           | Indexed                                                                |
| `name`             | string, indexed               | e.g. "2026 Intake"                                                     |
| `intakeStart`      | timestamp, indexed            | Enrollment window opens                                                |
| `intakeEnd`        | timestamp, indexed            | Enrollment window closes                                               |
| `capacity`         | number (optional)             | Optional cap on approved enrollments                                   |
| `state`            | string, indexed               | `draft` / `open` / `closed`                                            |
| `createdAt` / `updatedAt` | timestamp              |                                                                        |

A Batch carries no curriculum. Members enroll into a Course by choosing one of its open future Batches.

#### 6.5.6 `courses/{id}/semesters` (V1 amended)

| Field              | Type                          | Notes                                                                  |
| ------------------ | ----------------------------- | ---------------------------------------------------------------------- |
| `id`               | string (PK)                   |                                                                        |
| `courseId`         | string FK → courses           | Indexed                                                                |
| `number`           | number                        | Sequence within the Course                                             |
| `openDate`         | timestamp, indexed            | Semester becomes accessible (NEW V2)                                   |
| `endDate`          | timestamp, indexed            | Semester auto-disables after this date (NEW V2)                        |
| `status`           | string, indexed               | `draft` / `active` / `disabled` (auto-disable driven by scheduled job) |
| `createdAt` / `updatedAt` | timestamp              |                                                                        |

#### 6.5.7 `courses/{id}/semesters/{id}/subjects` (V1 amended)

| Field              | Type                                                  | Notes                                          |
| ------------------ | ----------------------------------------------------- | ---------------------------------------------- |
| `id`               | string (PK)                                           |                                                |
| `semesterId`       | string FK → semesters                                 | Indexed                                        |
| `name`             | string                                                |                                                |
| `description`      | string                                                |                                                |
| `imageUrls`        | array<string>                                         | PNG / JPG cover images (NEW V2)                |
| `attachments`      | array<{ name, url, mime, sizeBytes }>                 | PDF / DOCX                                     |
| `lessons`          | array<{ id, title, description, youtubeVideoId, attachments[] }> | Ordered list                       |
| `order`            | number                                                | Display order                                  |
| `createdAt` / `updatedAt` | timestamp                                      |                                                |

#### 6.5.8 `enrollments` (V1 amended)

| Field              | Type                          | Notes                                                                  |
| ------------------ | ----------------------------- | ---------------------------------------------------------------------- |
| `id`               | string (PK)                   |                                                                        |
| `userUid`          | string FK → users             | Indexed                                                                |
| `courseId`         | string FK → courses           | Indexed                                                                |
| `batchId`          | string FK → batches           | Indexed (NEW V2)                                                       |
| `status`           | string, indexed               | `pending` / `active` / `completed` / `withdrawn` / `rejected`          |
| `roleRequestId`    | string FK → role_requests     | Set for first-time enrollments (NEW V2)                                |
| `enrolledAt`       | timestamp, indexed            | Approval timestamp                                                     |
| `completedAt`      | timestamp                     | Completion timestamp, if any                                           |
| `createdAt`        | timestamp                     | Submission time                                                        |

Curriculum content is read from the parent Course (semesterId path), not from the Batch. The Batch only determines *when* the Student joins.

#### 6.5.9 `cell_groups` (NEW V2)

| Field              | Type                          | Notes                                                                  |
| ------------------ | ----------------------------- | ---------------------------------------------------------------------- |
| `id`               | string (PK)                   |                                                                        |
| `name`             | string, indexed               |                                                                        |
| `type`             | string, indexed               | `g12` / `care` / `children` / `outreach`                               |
| `area`             | string, indexed               | Geographic area / district                                             |
| `leaderUid`        | string FK → users, indexed    | Owning Leader (or G12 acting as Leader)                                |
| `g12LeaderUid`     | string FK → users, indexed    | Supervising G12 Leader                                                 |
| `members`          | array<string FK → users>      | Member UIDs                                                            |
| `memberCount`      | number                        | Maintained counter (transactional write)                               |
| `reportCount`      | number                        | Maintained counter (transactional write)                               |
| `state`            | string, indexed               | `active` / `archived`                                                  |
| `createdAt` / `updatedAt` | timestamp              |                                                                        |

#### 6.5.10 `cell_groups/{id}/cell_reports` (NEW V2)

| Field                  | Type                          | Notes                                                                  |
| ---------------------- | ----------------------------- | ---------------------------------------------------------------------- |
| `id`                   | string (PK)                   |                                                                        |
| `cellId`               | string FK → cell_groups       | Indexed                                                                |
| `filledByUid`          | string FK → users             | Submitter (system-set from auth context)                               |
| `date`                 | timestamp, indexed            | Meeting date                                                           |
| `didMeet`              | boolean                       | Yes/no                                                                 |
| `noMeetReason`         | string                        | Required when `didMeet=false`                                          |
| `leaderPresent`        | boolean                       |                                                                        |
| `conductedByIfAbsent`  | string                        | Required when `leaderPresent=false`                                    |
| `location`             | string                        |                                                                        |
| `timeStarted` / `timeEnded` | timestamp                |                                                                        |
| `language`             | string                        | `si` / `ta` / `en`                                                     |
| `subjectDiscussed`     | string                        | `sunday_sermon` / `other`                                              |
| `otherSubjectReason`   | string                        | Required when `subjectDiscussed=other`                                 |
| `cellType`             | string                        | Defaults to parent cell's type                                         |
| `g12LeaderUid`         | string FK → users             | Selected G12 Leader                                                    |
| `immediateG12LeaderText` | string                      | Free-text reference (offline only)                                     |
| `attendance`           | array<{ userUid?, name, status: present|absent|new, isNew }> | Pre-populated from cell roster |
| `contactedAbsentees`   | boolean                       | Follow-up flag                                                         |
| `absenteeNotes`        | string                        | Free-text follow-up details                                            |
| `additionalVisitors`   | number                        | Visitor count                                                          |
| `childrenCount`        | number                        | Children present                                                       |
| `satisfactionRate`     | number                        | 1–5                                                                    |
| `additionalInfo`       | string                        | Free text                                                              |
| `voided`               | boolean, indexed              | True if superseded                                                     |
| `createdAt`            | timestamp, indexed            |                                                                        |

Reports are immutable once submitted. Corrections go through the void-and-resubmit workflow (§10.5).

#### 6.5.11 `progress` (V1 amended)

| Field              | Type                          | Notes                                                                  |
| ------------------ | ----------------------------- | ---------------------------------------------------------------------- |
| `id`               | string composite              | `{userUid}_{subjectId}`                                                |
| `userUid`          | string FK → users, indexed    |                                                                        |
| `courseId`         | string                        |                                                                        |
| `batchId`          | string                        | Denormalised for cohort-level analytics (NEW V2)                       |
| `semesterId`       | string                        |                                                                        |
| `subjectId`        | string                        |                                                                        |
| `status`           | string, indexed               | `not_started` / `in_progress` / `completed`                            |
| `lastOpenedAt`     | timestamp                     |                                                                        |
| `completedAt`      | timestamp                     |                                                                        |
| `completionSource` | string                        | `manual` / `auto` (90% watch threshold)                                |

#### 6.5.12 `notifications` (V1 amended)

| Field              | Type                          | Notes                                                                  |
| ------------------ | ----------------------------- | ---------------------------------------------------------------------- |
| `id`               | string (PK)                   |                                                                        |
| `recipientUid`     | string FK → users, indexed    |                                                                        |
| `templateKey`      | string                        | Stable key into the locale resource bundle                             |
| `payload`          | map                           | Variables substituted into the template at render time                 |
| `localeRendered`   | string                        | Locale used at render time (NEW V2)                                    |
| `channels`         | array<string>                 | `in_app` / `email` / `push`                                            |
| `readAt`           | timestamp, indexed            | Null until read                                                        |
| `createdAt`        | timestamp, indexed            |                                                                        |

#### 6.5.13 `analytics_snapshots` (NEW V2)

| Field              | Type                          | Notes                                                                  |
| ------------------ | ----------------------------- | ---------------------------------------------------------------------- |
| `id`               | string composite              | `{scope}_{periodKey}`                                                  |
| `scope`            | string, indexed               | `leader:{uid}` / `g12:{uid}` / `org`                                   |
| `periodKey`        | string, indexed               | `YYYY-WW` (weekly) or `YYYY-MM` (monthly)                              |
| `metrics`          | map                           | Pre-aggregated values: cellCount, attendance, growth, meetingTypeMix   |
| `generatedAt`      | timestamp                     |                                                                        |

### 6.6 Multi-tenancy readiness (forward compatibility)

V2 deploys single-tenant (one organisation: TCCR). However the SRS commits to multi-tenancy as a future enhancement (§12.1). The data model must therefore avoid choices that would block multi-tenancy.

The chosen path: every collection's document ID prefix may carry a tenant key in a future version. Today we deploy with no prefix; tomorrow's migration can rewrite IDs to `{tenantKey}_{originalId}` and add a `tenantKey` indexed field to every document. The current code path must therefore:

- Read tenant key from a placeholder request context (today: hard-coded "tccr").
- Pass the tenant key into every repository function signature.
- Never query Firestore with hard-coded collection names; always go through a tenant-aware repository helper.

These accommodations cost almost nothing today and unlock multi-tenancy without a schema migration when the time comes.

### 6.7 Firestore index requirements

Beyond Firestore's automatic single-field indexes, the following composite indexes are required by V2's hot queries. The list is canonical and lives in `infra/firestore.indexes.json`.

| Collection             | Composite                                                            |
| ---------------------- | -------------------------------------------------------------------- |
| `users`                | `roles ARRAY_CONTAINS + status ASC + createdAt DESC`                 |
| `role_requests`        | `status ASC + courseId ASC + createdAt DESC`                         |
| `role_requests`        | `requesterUid ASC + createdAt DESC`                                  |
| `enrollments`          | `userUid ASC + status ASC + enrolledAt DESC`                         |
| `enrollments`          | `batchId ASC + status ASC`                                           |
| `enrollments`          | `courseId ASC + status ASC + enrolledAt DESC`                        |
| `cell_groups`          | `leaderUid ASC + state ASC + name ASC`                               |
| `cell_groups`          | `g12LeaderUid ASC + state ASC + name ASC`                            |
| `cell_groups`          | `type ASC + area ASC + state ASC`                                    |
| `cell_reports` (CG)    | `date DESC + voided ASC`                                             |
| `analytics_snapshots`  | `scope ASC + periodKey DESC`                                         |
| `audit_log`            | `actorUid ASC + createdAt DESC`                                      |
| `audit_log`            | `targetId ASC + createdAt DESC`                                      |
| `notifications`        | `recipientUid ASC + readAt ASC + createdAt DESC`                     |

### 6.8 Cloud Storage layout

Binary objects use predictable paths so signed URLs can be issued and revoked consistently:

```
/users/{uid}/profile/{filename}                          profile photos
/courses/{courseId}/cover/{filename}                     course cover images
/courses/{courseId}/semesters/{semesterId}/
  subjects/{subjectId}/images/{filename}                 subject cover images (NEW V2)
/courses/{courseId}/semesters/{semesterId}/
  subjects/{subjectId}/attachments/{filename}            PDF/DOCX subject attachments
/cell_groups/{cellId}/reports/{reportId}/{filename}      cell-report attachments (optional)
```

Uploads go through the API tier, which validates MIME type and size before issuing a signed write URL. Reads go through short-lived signed URLs minted by the API at request time. Clients never receive long-lived public URLs.

### 6.9 Data retention

| Data class                  | Retention policy                                                                  |
| --------------------------- | --------------------------------------------------------------------------------- |
| Audit log                   | Indefinite; archived to cold storage after 24 months                              |
| Notifications               | 6 months past `readAt` (unread retained indefinitely)                             |
| Analytics snapshots         | Indefinite (small footprint)                                                      |
| Cell reports                | Indefinite                                                                        |
| Soft-deleted records        | Indefinite with `status=archived`                                                 |
| Cell report draft (mobile)  | Local-only; cleared after successful upload or 24h failure window                 |

---

## 7. Identity, Authentication & Authorisation

### 7.1 Identity provider

TCCR uses **Firebase Authentication** as the single identity provider. The API service never sees a plaintext password; Firebase manages the credential store under its managed salted KDF. Federated providers (Google, Apple) are configured against the Firebase Auth tenant; their OAuth tokens are exchanged once for a Firebase session and immediately discarded — TCCR does not persist any third-party token (SRS NFR-SEC-006).

### 7.2 Sign-in methods (V2)

Three sign-in methods are supported. All three terminate in the same outcome: a Firebase ID token attached to every API request.

| Method                  | New in V2 | Endpoint                              | Behaviour                                                                                       |
| ----------------------- | --------- | ------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Email + Password        | No        | `POST /api/v1/auth/register`, `/login`| Standard Firebase Auth flow; email verification required before any role above Member is granted |
| Google                  | Yes       | `POST /api/v1/auth/federated/google`  | Client obtains Google OAuth token; API exchanges for Firebase session; provider added to `users.providers[]` |
| Apple                   | Yes       | `POST /api/v1/auth/federated/apple`   | Client obtains Apple OAuth token; API exchanges for Firebase session; provider added to `users.providers[]` |

The same email may be associated with multiple providers (provider linking). A signed-in user may link or unlink Google / Apple from their profile screen (FR-AUTH-010). Email + Password remains the fallback if a federated provider is unavailable (mitigation for risk R-04, federated provider outage).

### 7.3 Registration outcome (the V2 break)

This is the biggest behavioural change in V2:

```
V1:  POST /auth/register  →  users record with role='student',
                              status='pending_approval'
                          →  user blocked from app until Admin approves
                          →  user enters StudentNavigator after approval

V2:  POST /auth/register  →  users record with roles=['member'],
                              status='active'
                          →  user signed in IMMEDIATELY
                          →  user enters the unified TCCR navigator as a Member
                          →  user may later submit a role_request to become a Student
```

Every screen that previously checked `status === 'pending_approval'` must be removed or repurposed. The `PendingApprovalScreen` from V1 is **deleted** — there is no pending state. Migration of legacy V1 users with `status='pending_approval'` is covered in §23.4.

### 7.4 Role model

A user record carries `roles: string[]` containing zero or more of these tokens:

| Role              | Granted by                                  | Removable by                            | Notes                                                                |
| ----------------- | ------------------------------------------- | --------------------------------------- | -------------------------------------------------------------------- |
| `member`          | Self (on registration)                      | Super Admin only                        | Default; everyone has this                                           |
| `student`         | Admin / Super Admin approval of role-request| Admin / Super Admin                     | Added atomically with first enrollment                               |
| `leader`          | Admin / Super Admin (off-system → recorded) | Admin / Super Admin                     | Recorded after physical request                                      |
| `g12`             | Admin / Super Admin / G12 Leader (off-system → recorded) | Admin / Super Admin     | Recorded after physical request                                      |
| `admin`           | Super Admin only                            | Super Admin                             | Subject to the last-Super-Admin rule (§7.7)                          |
| `super_admin`     | Super Admin only                            | Super Admin (with last-rule protection) | The last remaining Super Admin cannot be demoted                     |

Roles are additive. A single user may simultaneously hold `['member', 'student', 'leader']`. Authorisation evaluates against the **union** of roles — if any role grants an action, the action is allowed.

### 7.5 Firebase custom claims sync

Every API request validates the Firebase ID token and reads `roles[]` and `preferredLanguage` from the token's custom claims. Custom claims must therefore stay in sync with `users.roles[]` and `users.preferredLanguage`.

Synchronisation is performed by a **claim-sync job** in `services/jobs`:

```
Trigger:    Firestore onUpdate on /users/{uid}
Action:     If roles[] or preferredLanguage changed,
            call admin.auth().setCustomUserClaims(uid, { roles, preferredLanguage })
            The next ID token the user fetches will carry the new claims.
Eventuality:Clients may show stale role state for up to one token refresh cycle
            (≤ 1 hour). The API tier always re-reads claims at request time, so
            authorisation decisions are immediate; only the client UI may briefly
            lag, which is acceptable for non-security-critical UX.
```

### 7.6 RBAC matrix (canonical)

The RBAC matrix is the single source of truth for both API authorisation middleware and Firestore Security Rules. The matrix lives as code in `packages/shared/constants/rbac.ts`.

| Action                                            | Member | Student | Leader | G12 | Admin | Super Admin |
| ------------------------------------------------- | :----: | :-----: | :----: | :-: | :---: | :---------: |
| View home                                         |   ✓    |    ✓    |   ✓    |  ✓  |   ✓   |      ✓      |
| Edit own profile                                  |   ✓    |    ✓    |   ✓    |  ✓  |   ✓   |      ✓      |
| Submit student-role request                       |   ✓    |    —    |   —    |  —  |   —   |      —      |
| View Bible School catalogue                       |   ✓    |    ✓    |   ✓    |  ✓  |   ✓   |      ✓      |
| Submit additional enrollment (already a student)  |   —    |    ✓    |   ✓    |  ✓  |   ✓   |      ✓      |
| Access enrolled Subjects / Lessons                |   —    |    ✓    |   ✓    |  ✓  |   ✓   |      ✓      |
| View own Cell Groups (read-only)                  |   ✓    |    ✓    |   ✓    |  ✓  |   ✓   |      ✓      |
| Create Cell Group                                 |   —    |    —    |   ✓    |  ✓  |   ✓   |      ✓      |
| Add / remove cell members                         |   —    |    —    |   ✓    |  ✓  |   ✓   |      ✓      |
| File Cell Report                                  |   —    |    —    |   ✓    |  ✓  |   —   |      ✓      |
| Void Cell Report                                  |   —    |    —    |   ✓    |  ✓  |   ✓   |      ✓      |
| View Leader-scoped analytics                      |   —    |    —    |   ✓    |  ✓  |   ✓   |      ✓      |
| View G12-scoped analytics                         |   —    |    —    |   —    |  ✓  |   ✓   |      ✓      |
| View org-wide analytics                           |   —    |    —    |   —    |  —  |   ✓   |      ✓      |
| Approve student-role + enrollment                 |   —    |    —    |   —    |  —  |   ✓   |      ✓      |
| Promote Member → Leader / G12                     |   —    |    —    |   —    | G12 only |  ✓  |    ✓      |
| Create / edit Course, Batch, Semester, Subject    |   —    |    —    |   —    |  —  |   ✓   |      ✓      |
| View per-user audit log                           |   —    |    —    |   —    |  —  |   ✓   |      ✓      |
| Create / manage Admin accounts                    |   —    |    —    |   —    |  —  |   —   |      ✓      |
| Configure system settings                         |   —    |    —    |   —    |  —  |   —   |      ✓      |

The G12-only promotion of Leader → G12 is intentional: a G12 Leader recognises their own successor without requiring Admin escalation.

### 7.7 Special protection rules

- **Last Super Admin.** The system refuses to remove `super_admin` from the only remaining Super Admin. This rule is enforced both in the API tier (atomic check inside the role-removal transaction) and in Firestore security rules (server-side validation function).

- **Self-approval.** An Admin cannot approve their own role-change request (FR-ADM-008). The approval handler reads the request's `requesterUid` and rejects with 403 if it equals the caller's UID.

- **Cell Report authorship.** Only the Leader of a cell, the G12 Leader of the cell, or a Super Admin may file a Cell Report against that cell (FR-CR-001). The handler validates this against the cell's `leaderUid` / `g12LeaderUid` fields.

- **Course / Batch / Semester / Subject deletion.** Deletion is blocked when any active enrollment references the entity. The handler returns a 409 Conflict; Admins must archive instead.

### 7.8 Two-layer enforcement

The same RBAC rule is enforced in two places:

1. **API middleware (primary, authoritative).** Every endpoint declares its required role list or action key. The `authorize` middleware evaluates against `roles[]` from the verified ID token.

2. **Firestore Security Rules (defence in depth).** A misconfigured API endpoint that lets through a forbidden write must still be rejected by Firestore. Security rules read the same `roles[]` from the ID token claims and enforce the matrix.

Per-collection rule summaries appear in §22.4. Full rule text lives in `infra/firestore.rules`.

### 7.9 Session and token management

- Firebase ID tokens have a 1-hour lifetime. The Firebase client SDK auto-refreshes when ≤ 5 minutes remain; the mobile app interceptor and the web app fetch wrapper both rely on this.

- On logout, the client signs out of Firebase Auth and the API tier revokes the refresh token (`admin.auth().revokeRefreshTokens(uid)`).

- Web admin portal: auto-signout after 30 minutes of inactivity (FR-AUTH-008).

- Mobile app: retains session until explicit sign-out or refresh-token expiry. This is a deliberate UX choice — Leaders submitting reports at irregular intervals should not be repeatedly forced through login.

- Account lockout: 5 consecutive failed Email + Password sign-ins → 15-minute lock + email notification (FR-AUTH-009). Federated providers do not have failure counts on the TCCR side; their own provider handles brute-force protection.

---

## 8. Module Specification — Bible School (refactored CMP)

### 8.1 Module mission

The Bible School module preserves every CMP V1 capability while adapting to the V2 Member-default registration model and the new Batch entity. Its mission: deliver structured Christian education in courses composed of semesters and subjects, gated by intake-window-based enrollment, accessible to approved Students.

### 8.2 Carry-over from CMP

These CMP capabilities ship in V2 unchanged in behaviour (though they may exist under a renamed UI path):

- Course authoring: create / edit / archive courses with name, description, cover image
- Semester authoring: create / edit semesters under a course (V2 adds open/end dates)
- Subject authoring: create / edit subjects with name, description, lessons, attachments
- Lesson playback: embedded YouTube IFrame player with 90% auto-complete threshold
- Attachment download: signed-URL-based download with size and MIME validation
- Per-subject progress tracking: not_started / in_progress / completed
- Manual or auto completion marking (90% watch is automatic; explicit button is manual)
- Course progress percentage per semester
- Admin queues for enrollment requests (now combined with role requests)
- Bulk approve

### 8.3 New in V2

- **Batches (intakes).** Time-bound enrollment windows under a course. A Member chooses one batch when requesting student status.
- **Semester open/end dates.** Every semester carries an explicit window. After `endDate`, the semester is `disabled` for new content access, but already-enrolled Students retain read access.
- **Subject cover images.** PNG / JPG image attachments on subjects, in addition to PDF / DOCX document attachments.
- **Unified Member → Student + enrollment request.** A Member submits one form naming a Course and an open future Batch. Approval performs both actions atomically.
- **Localised lesson UI.** Lesson titles and descriptions remain author-supplied (not auto-translated), but every framework string around them is localised.

### 8.4 The atomic Member → Student transition

This is the most consequential new workflow in V2. The sequence:

```
1. MEMBER SUBMITS  (mobile screen: BibleSchoolEnrollScreen)
   POST /api/v1/role-requests
   Body: { requestedRole: 'student', courseId, batchId }
   Validation:
     - Caller has 'member' role (otherwise enrollment-only path applies)
     - Batch is in state='open' and intakeEnd > now
     - Member has no existing pending request for this courseId
   Outcome:
     - role_requests document created with status='pending'
     - In-app notification to all Admins (templated)

2. ADMIN REVIEWS  (admin web screen: RoleRequestQueue)
   GET /api/v1/role-requests?status=pending
   Returns a list joined with user, course, and batch metadata.

3. ADMIN APPROVES  (admin web button: Approve)
   POST /api/v1/role-requests/{id}/approve
   Body: { decisionNote? }
   Validation:
     - Caller has 'admin' or 'super_admin' role
     - Caller is NOT the requester (FR-ADM-008)
     - Request is still in status='pending'
     - Target batch is still in state='open' and intakeEnd > now
   Atomic transaction (Firestore transaction):
     a. role_requests.status = 'approved'
     b. role_requests.decisionByUid = callerUid
     c. role_requests.decidedAt = serverTimestamp
     d. users.roles[].arrayUnion('student')   ← idempotent
     e. INSERT enrollments {
          userUid, courseId, batchId,
          status='active', enrolledAt=now,
          roleRequestId=this.id
        }
     f. audit_log entry with actor, before/after on both docs
     g. Notification fan-out: role_request_approved template,
        rendered in requester's preferredLanguage
   On any failure, the whole transaction rolls back and the role-request
   remains in 'pending'.

4. ADMIN REJECTS  (alternative)
   POST /api/v1/role-requests/{id}/reject
   Body: { decisionNote }
   Outcome:
     - role_requests.status = 'rejected'
     - Notification to requester with the decision note
     - No role change; no enrollment created
     - Member retains 'member' role and may resubmit
```

The atomicity guarantee is essential: a partial outcome (role granted without enrollment, or enrollment created without the role) leaves the user in an inconsistent state that no UI screen handles. Firestore transactions provide the atomicity primitive; the API handler must group all six writes (a–f, with g following on commit) inside one `db.runTransaction()`.

### 8.5 Subsequent enrollments (Student already)

A user who already has the `student` role enrolls in additional Course / Batch combinations without going through the role-request flow:

```
POST /api/v1/enrollments
Body: { courseId, batchId }
Validation:
  - Caller has 'student' (or higher) role
  - Batch is in state='open' and intakeEnd > now
  - No existing active enrollment for (userUid, courseId)
Outcome:
  - enrollments document created with status='pending'
  - Admin notification queue updated
  - Admin approves via POST /api/v1/enrollments/{id}/approve
    (enrollments.status = 'active', enrolledAt = now)
```

The role-request collection is bypassed; the user already has the role, only the enrollment is new.

### 8.6 Semester open/end behaviour

Each Semester has `openDate` and `endDate`. Three states result:

| State        | `today < openDate` | `openDate ≤ today ≤ endDate` | `today > endDate` |
| ------------ | :----------------: | :--------------------------: | :---------------: |
| Status field | `draft` (or `active` if pre-open is allowed for review) | `active`           | `disabled`        |
| New enrollment access | Hidden     | Visible content              | Hidden            |
| Existing Student access | Read-only metadata | Full read access     | Full read access (preserved) |

The transition from `active` to `disabled` is performed by the **Semester sweep job** (§19.1): a scheduled job that runs daily and updates `status='disabled'` on every semester whose `endDate < now`.

API endpoint enforcement: every read of a Subject / Lesson under a Semester checks whether the requesting user's enrollment was created **before** the semester's endDate. If yes, read is allowed regardless of semester status. If no, and semester is `disabled`, the API returns 403 with code `SEMESTER_DISABLED`.

### 8.7 Course content read path (the "Batch ≠ curriculum" rule)

A Student enrolled in Batch B of Course C reads curriculum from Course C — NOT from Batch B. Concretely:

- The mobile dashboard lists the Student's enrollments. Each enrollment has `courseId` and `batchId`.
- When the Student opens an enrollment, the client fetches `GET /api/v1/courses/{courseId}/semesters` — the Course's semesters.
- The Student's `progress` records are keyed by `subjectId`, with `batchId` denormalised in for cohort analytics.

Any future curriculum change (semester added, subject updated, lesson re-recorded) is immediately visible to every Student of every Batch of that Course. There is no per-Batch curriculum fork.

### 8.8 Endpoint inventory

| Method | Path                                                       | Purpose                                                 |
| ------ | ---------------------------------------------------------- | ------------------------------------------------------- |
| GET    | `/api/v1/courses?search=&status=`                          | List courses (catalogue)                                |
| POST   | `/api/v1/courses`                                          | Create course (Admin+)                                  |
| GET    | `/api/v1/courses/{id}`                                     | Fetch one course                                        |
| PATCH  | `/api/v1/courses/{id}`                                     | Update course (Admin+)                                  |
| DELETE | `/api/v1/courses/{id}`                                     | Archive course (Admin+)                                 |
| GET    | `/api/v1/courses/{id}/batches`                             | List batches under a course (NEW V2)                    |
| POST   | `/api/v1/courses/{id}/batches`                             | Create batch (Admin+) (NEW V2)                          |
| PATCH  | `/api/v1/courses/{id}/batches/{batchId}`                   | Update batch (Admin+) (NEW V2)                          |
| GET    | `/api/v1/courses/{id}/semesters`                           | List semesters                                          |
| POST   | `/api/v1/courses/{id}/semesters`                           | Create semester with `openDate`/`endDate` (Admin+) (V2 amended) |
| PATCH  | `/api/v1/courses/{id}/semesters/{semesterId}`              | Update semester (Admin+)                                |
| GET    | `/api/v1/courses/{id}/semesters/{semesterId}/subjects`     | List subjects                                           |
| POST   | `/api/v1/courses/{id}/semesters/{semesterId}/subjects`     | Create subject with `imageUrls[]` (Admin+) (V2 amended) |
| PATCH  | `/api/v1/courses/{id}/semesters/{semesterId}/subjects/{subjectId}` | Update subject (Admin+)                         |
| GET    | `/api/v1/enrollments?courseId=&batchId=&status=`           | List enrollments (Admin+)                               |
| GET    | `/api/v1/enrollments/mine`                                 | Caller's enrollments                                    |
| POST   | `/api/v1/enrollments`                                      | Submit additional enrollment (Student+)                 |
| POST   | `/api/v1/enrollments/{id}/approve`                         | Approve enrollment (Admin+)                             |
| POST   | `/api/v1/enrollments/{id}/reject`                          | Reject enrollment (Admin+)                              |
| POST   | `/api/v1/enrollments/{id}/withdraw`                        | Withdraw own enrollment (Student+)                      |
| POST   | `/api/v1/progress/subjects/{subjectId}/open`               | Mark in_progress on Subject open                        |
| POST   | `/api/v1/progress/subjects/{subjectId}/complete`           | Mark completed (manual or auto)                         |
| GET    | `/api/v1/progress/courses/{courseId}`                      | Per-Subject progress for the caller, scoped to a Course |

---

## 9. Module Specification — Cell Groups

### 9.1 Module mission

The Cell Groups module records the structural reality of TCCR's small-group ministry: who leads which cell, who belongs to which cell, who supervises which Leader. It is the read-side foundation for the Cell Reports module (§10) and the Analytics module (§11).

### 9.2 Cell group concept

A **Cell Group** is one small group meeting regularly for worship, study, and fellowship. Every Cell Group has:

- A **name** (free text)
- A **type** — one of `g12` / `care` / `children` / `outreach`
- An **area** — geographic district / locality
- A **Leader** (UID) — the owner; runs the meetings and files reports
- A **G12 Leader** (UID) — the supervisor; oversees this Leader's cells
- A **members list** — UIDs of Members assigned to the cell
- Maintained counters: `memberCount`, `reportCount`

The four types differ only by intent (g12 = senior leadership cell, care = pastoral care, children = ministry to children, outreach = evangelism). They share the same data shape and the same reporting workflow.

### 9.3 Cell life-cycle

```
1. CREATE  (Leader or G12 Leader)
   POST /api/v1/cells
   Body: { name, type, area, g12LeaderUid }
   - leaderUid is set from the caller's UID
   - state='active', memberCount=0, reportCount=0
   - audit_log entry

2. POPULATE  (Leader or G12 Leader adds members)
   POST /api/v1/cells/{id}/members
   Body: { uids: [...] }
   - Each UID must reference a user with at least 'member' role
   - cell_groups.members[] = arrayUnion(uids)
   - cell_groups.memberCount = recomputed
   - audit_log entry per added user

3. RUN  (Leader files weekly reports — see §10)

4. EVOLVE  (Members may be removed; Leader may transfer)
   DELETE /api/v1/cells/{id}/members/{uid}
   PATCH  /api/v1/cells/{id}           — update name/type/area/g12LeaderUid

5. ARCHIVE  (Leader/G12/Admin marks the cell archived when it ceases meeting)
   PATCH /api/v1/cells/{id}  Body: { state: 'archived' }
   - The cell is read-only after archival; reports remain visible
   - No new reports can be filed; reportCount stays final
```

### 9.4 Visibility rules

A document in `cell_groups` is readable by:

- Any UID in its `members[]` array
- Its `leaderUid`
- Its `g12LeaderUid`
- Any Admin or Super Admin

Mobile and web list endpoints automatically filter to cells the caller is authorised to read. There is no cross-cell discovery surface for non-leaders — a Member sees only their cells, never others.

### 9.5 Counters are transactional

`memberCount` and `reportCount` are denormalised for fast dashboard reads. The API handlers maintain them atomically:

- When a member is added/removed: the same transaction that updates `members[]` updates `memberCount`.
- When a report is filed: the same transaction that inserts the report increments `reportCount`.

Counters are eventually-consistent with the truth (members.length, reports.count); a quarterly reconciliation job re-computes them and emits an audit_log entry on drift.

### 9.6 Endpoint inventory

| Method | Path                                       | Purpose                                                 |
| ------ | ------------------------------------------ | ------------------------------------------------------- |
| GET    | `/api/v1/cells?search=&type=&area=&state=&leaderUid=` | List cells visible to the caller             |
| POST   | `/api/v1/cells`                            | Create cell (Leader+)                                   |
| GET    | `/api/v1/cells/{id}`                       | Fetch one cell with member roster                       |
| PATCH  | `/api/v1/cells/{id}`                       | Update name / type / area / g12LeaderUid (Leader+)      |
| POST   | `/api/v1/cells/{id}/members`               | Add members (Leader+)                                   |
| DELETE | `/api/v1/cells/{id}/members/{uid}`         | Remove a member (Leader+)                               |

---

## 10. Module Specification — Cell Reports

### 10.1 Module mission

The Cell Reports module is the qualitative and quantitative record of every cell meeting (or every documented non-meeting). Reports feed three audiences: the Leader themselves (their own follow-up planning), the G12 Leader (oversight and pastoral care), and the Analytics module (dashboards).

The defining UX requirement: a Leader on a mid-range Android device, on weak cellular, should complete a report in under three minutes (NFR-USA-003). Every design decision below serves this requirement.

### 10.2 The report form

The form has fixed sections in fixed order. Conditional sections appear only when their precondition holds.

```
A.  Filled by                — auto-populated from auth context (read-only)
B.  Meeting date             — date picker, defaults to today
C.  Did the cell meet?       — Yes/No toggle
       If No → "Reason" free text required, jump to section J
D.  Was the leader present?  — Yes/No toggle
       If No → "Who conducted instead" required
E.  Meeting metadata
       Location               — free text
       Time started / ended  — time pickers
       Language              — Sinhala / Tamil / English radio
       Subject discussed     — Sunday Sermon / Other radio
          If Other → "What was discussed" free text required
F.  Cell type                — radio, defaults to parent cell's type
G.  G12 Leader               — picker (system roster) + free-text "immediate G12 Leader"
H.  Attendance               — pre-populated list of cell members:
                                 each row: [Name] [Present / Absent / New]
                                 "Add new attendee" button appends a row
                                 with isNew=true, status defaults to "New"
I.  Absentee follow-up
       Were absentees contacted? — Yes/No
          If Yes → free-text notes optional
J.  Additional metrics
       Additional visitors     — number
       Children present        — number
       Satisfaction rate       — 1-5 stars
       Additional info         — free text (long)
K.  Submit                   — single button at bottom
```

The mobile form is one vertical scroll. Section H pre-population from the cell roster is essential for time — without it the Leader would re-enter every name on every meeting.

### 10.3 Submission contract

```
POST /api/v1/cells/{cellId}/reports
Body: { ...form fields }
Validation (server-authoritative):
  - Caller is the cell's leaderUid OR g12LeaderUid OR a super_admin
  - cellId is in state='active'
  - date is not in the future
  - If didMeet=false: noMeetReason is required
  - If leaderPresent=false: conductedByIfAbsent is required
  - If subjectDiscussed='other': otherSubjectReason is required
  - attendance[].status ∈ {present, absent, new}
  - satisfactionRate ∈ {1,2,3,4,5}
Atomic transaction:
  - INSERT cell_groups/{cellId}/cell_reports/{newId}  with voided=false
  - INCREMENT cell_groups.reportCount
  - INSERT audit_log entry
  - SCHEDULE notification fan-out to cell members (templated, localised)
Response: { id, ...the created report }
```

### 10.4 Immutability and the void-and-resubmit workflow

A submitted Cell Report cannot be edited. The model captures a specific meeting's reality at the time of submission, and editing it would silently rewrite history. Corrections proceed via void-and-resubmit:

```
1. Submitter realises the original report is wrong
2. POST /api/v1/cells/{cellId}/reports/{reportId}/void
   Body: { reason }
   Outcome:
     - cell_reports.voided = true
     - cell_reports.voidedReason = "<reason>"
     - cell_reports.voidedByUid = callerUid
     - cell_reports.voidedAt = serverTimestamp
     - audit_log entry
3. Submitter files a new report with corrected fields
4. Dashboards and analytics exclude voided=true reports from aggregates
```

Only the Leader of the cell, the G12 Leader of the cell, or an Admin / Super Admin can void a report.

### 10.5 Per-cell-per-date soft uniqueness

Filing two reports for the same cell on the same date is unusual and often accidental (e.g., a Leader fills, then a G12 fills again not realising the Leader already did). The system does not strictly reject duplicates — there are legitimate cases (a second meeting on the same day, a special prayer night) — but on the second submission for the same `(cellId, date)`, the API returns a 200 response with a `warning` field: `{ code: 'DUPLICATE_DATE', existingReportId }`. The client surfaces this as a confirmation dialog: "A report for this date already exists. File another one?"

### 10.6 Offline drafting (mobile)

Per NFR-AVA-004, Cell Reports may be drafted offline. The mobile sync architecture (§20) handles this:

1. Leader opens the report form while offline.
2. As fields are filled, the form state is auto-saved every 5 seconds to MMKV (encrypted at rest on Android via EncryptedSharedPreferences; on iOS via Keychain).
3. On Submit while offline, the form is enqueued to the extended `syncQueueStore` with status='pending'.
4. The UI shows a "queued" badge with the report's date.
5. On reconnect (NetInfo isConnected → true), the queue is flushed in FIFO order.
6. Each queued report is POSTed; on success the local record is removed, on failure it is marked `failed` with the error and surfaces a manual retry button.
7. After 24 hours of repeated failures, the user is alerted to copy the report content manually.

### 10.7 Endpoint inventory

| Method | Path                                                      | Purpose                                                |
| ------ | --------------------------------------------------------- | ------------------------------------------------------ |
| GET    | `/api/v1/cells/{id}/reports?from=&to=&page=`              | List reports for a cell (members+ may read)            |
| POST   | `/api/v1/cells/{id}/reports`                              | File a report (Leader / G12 of this cell, or S.Admin)  |
| GET    | `/api/v1/cells/{id}/reports/{reportId}`                   | Fetch one report                                       |
| POST   | `/api/v1/cells/{id}/reports/{reportId}/void`              | Void a report (Leader+ / Admin+ of this cell)          |

---

## 11. Module Specification — Analytics & Dashboards

### 11.1 Module mission

The Analytics module presents pre-aggregated metrics so dashboards render in under two seconds (NFR-PER-003) regardless of cell-report volume. The module is read-mostly: end-users read, the snapshot job writes.

### 11.2 Three scopes, three audiences

| Scope         | Reader role      | Aggregation surface                                                    |
| ------------- | ---------------- | ---------------------------------------------------------------------- |
| `leader:{uid}`| Leader (their own cells) | Cells they lead; attendance and growth scoped to their cells       |
| `g12:{uid}`   | G12 Leader (their network) | Every cell whose leader reports to them; participation per Leader |
| `org`         | Admin / Super Admin | Organisation-wide totals; filters by cell type and area              |

Higher roles see lower scopes too — a G12 Leader can drill into any of their Leaders' scopes; an Admin can drill into any scope.

### 11.3 Snapshot model

`analytics_snapshots` is a root collection. Each document represents one scope × one period:

```
Document ID:    {scope}_{periodKey}
   Example:    "leader:uid_abc_2026-W19"
               "g12:uid_xyz_2026-W19"
               "org_2026-W19"
               "org_2026-05"   (monthly)
Fields:
   scope, periodKey, generatedAt, metrics, computedBy
metrics shape (canonical):
   cellCount                  — number of active cells at end of period
   activeCells                — cells that filed ≥ 1 report this period
   reportCount                — reports filed this period (voided excluded)
   meetingTypeBreakdown       — { g12: n, care: n, children: n, outreach: n }
   participationRate          — % of expected reports that were filed
   memberGrowth               — net member additions across cells in scope
   attendanceAverage          — mean attendance per meeting
   attendanceTrend            — { previousPeriod, change, delta }
   absenteeContactRate        — % of "Yes, contacted" reports
   satisfactionAverage        — mean of 1-5 rating
```

### 11.4 Snapshot computation job

Implemented in `services/jobs/computeAnalyticsSnapshot`:

```
Triggered:  Cloud Scheduler, every Monday 02:00 SLT (weekly)
            Cloud Scheduler, first of each month 02:00 SLT (monthly)

Algorithm:
  1. Determine periodKey (YYYY-WW or YYYY-MM)
  2. For each active cell:
       Scan cell_reports where date ∈ period AND voided=false
       Aggregate per-cell metrics
       Bubble up to leader scope, then to g12 scope, then to org scope
  3. Write one analytics_snapshots document per (scope, periodKey)
     using a single batched write per scope
  4. Audit-log the job run with snapshot count and timing

Cost:       O(cells × reports/cell) — bounded by NFR-SCA-002 (500 cells,
            ~10 reports/cell/week → 5000 reads per weekly run)
```

The job is idempotent: re-running for the same period overwrites snapshots. This supports both retry-on-failure and manual re-computation after voided-report corrections.

### 11.5 Dashboard read path

```
Mobile / Web dashboard for Leader U opens:
  GET /api/v1/analytics/cells/weekly?scope=leader:U&periods=12
    → 12 weekly snapshots for that leader, oldest to newest
    → renders the trend chart in <2s

GET /api/v1/analytics/attendance?scope=leader:U&period=2026-W19
    → single snapshot's attendance breakdown
```

Dashboards never query raw `cell_reports` for aggregation. They read snapshots only. The single exception is a "drill-down" feature: clicking a snapshot data point opens a list of underlying reports, which queries `cell_reports` filtered to the relevant cellIds and date range. That path is paginated and explicitly user-initiated.

### 11.6 CSV export

Admins and Super Admins can export any dashboard chart's underlying data:

```
GET /api/v1/analytics/{chart}/export?period=&scope=
    → text/csv response with one row per cell or per leader
    → audit_log entry on export (compliance trail)
```

### 11.7 Endpoint inventory

| Method | Path                                                      | Purpose                                                |
| ------ | --------------------------------------------------------- | ------------------------------------------------------ |
| GET    | `/api/v1/analytics/cells/weekly?scope=&periods=`          | Weekly cell-count series                               |
| GET    | `/api/v1/analytics/attendance?scope=&period=`             | Attendance breakdown                                   |
| GET    | `/api/v1/analytics/meeting-types?scope=&period=`          | Meeting-type breakdown                                 |
| GET    | `/api/v1/analytics/growth?scope=&periods=`                | Member growth and retention (G12 / Admin+)             |
| GET    | `/api/v1/analytics/{chart}/export?scope=&period=`         | CSV export (G12 / Admin+)                              |

---

## 12. Module Specification — Notifications

### 12.1 Module mission

Notifications are the platform's outbound voice. Every state change that the user should know about — registration approved, role granted, enrollment approved, cell report filed, new lesson added — fans out through this module in the user's preferred language.

### 12.2 Three channels

| Channel  | Transport                          | Used for                                                |
| -------- | ---------------------------------- | ------------------------------------------------------- |
| `in_app` | Firestore `notifications` doc      | Persistent timeline visible in the app's bell icon      |
| `email`  | Transactional provider (SES/SendGrid) | Out-of-app reach; verification, password reset, approvals |
| `push`   | FCM (Android + iOS via APNs)       | Real-time alerts; tap deep-links to the relevant screen |

A single notification template typically targets multiple channels. The user's per-channel opt-out (FR-NOT-006) suppresses email and push without suppressing in_app — the timeline always retains the record.

### 12.3 Localised templates

Every template lives as a key in `packages/shared/i18n/notifications/{locale}.json`:

```
en.json:
  role_request.approved = "Your student request was approved by {approver}. Welcome to {courseName}!"

si.json:
  role_request.approved = "ඔබගේ ශිෂ්‍ය ඉල්ලීම {approver} විසින් අනුමත කරන ලදී. {courseName} වෙත සාදරයෙන් පිළිගනිමු!"

ta.json:
  role_request.approved = "உங்கள் மாணவர் கோரிக்கை {approver} ஆல் அங்கீகரிக்கப்பட்டுள்ளது. {courseName}-க்கு வரவேற்கிறோம்!"
```

Renderer:
1. Resolve the recipient's `preferredLanguage`.
2. Look up the template by key in that locale's bundle.
3. Substitute variables.
4. Persist a `notifications` document with `templateKey`, the substituted `payload`, and `localeRendered`.
5. Dispatch through the requested channels.

The `localeRendered` field on the persisted notification supports re-rendering: if the user later changes language, the in-app timeline can be re-rendered against the new locale by looking up `templateKey` again. This avoids fossilising English text in Sinhala users' timelines.

### 12.4 Canonical template keys

| Key                                  | Trigger                                              |
| ------------------------------------ | ---------------------------------------------------- |
| `auth.registration_verify`           | Email verification on registration                   |
| `auth.password_reset`                | Password reset link                                  |
| `auth.account_lockout`               | After 5 failed sign-ins                              |
| `role_request.submitted`             | Sent to Admin queue on member submission             |
| `role_request.approved`              | Sent to requester on approval                        |
| `role_request.rejected`              | Sent to requester on rejection                       |
| `enrollment.approved`                | Sent to student on enrollment approval               |
| `enrollment.rejected`                | Sent to student on enrollment rejection              |
| `course.lesson_updated`              | Sent to enrolled students on subject/lesson change   |
| `cell.member_added`                  | Sent to a Member when added to a cell                |
| `cell_report.filed`                  | Sent to cell members on report submission            |
| `role.leader_granted`                | Sent on Leader role grant                            |
| `role.g12_granted`                   | Sent on G12 Leader role grant                        |
| `system.broadcast`                   | Admin-authored broadcast to a segment                |

### 12.5 Endpoint inventory

| Method | Path                                                      | Purpose                                                |
| ------ | --------------------------------------------------------- | ------------------------------------------------------ |
| GET    | `/api/v1/me/notifications?unreadOnly=&before=`            | Caller's notification timeline                         |
| POST   | `/api/v1/me/notifications/{id}/read`                      | Mark one as read                                       |
| POST   | `/api/v1/me/notifications/mark-all-read`                  | Mark all read                                          |
| PATCH  | `/api/v1/me/notification-preferences`                     | Update per-channel opt-out                             |
| POST   | `/api/v1/notifications/broadcast`                         | Admin broadcast to a segment (Admin+)                  |

### 12.6 FCM device-token lifecycle

- On app launch / login, the mobile client requests notification permission, fetches the FCM token, and PATCHes `/me` with the token under `users.fcmTokens.{deviceId}`.
- On token refresh (FCM may rotate), the client re-PATCHes.
- On logout, the client unregisters and the API removes the token entry.
- The notification dispatcher iterates `users.fcmTokens` and sends to each entry; tokens reported unregistered by FCM are removed from the user record.

---

## 13. Module Specification — Localisation (i18n)

### 13.1 Module mission

Every user-visible string in every channel — mobile UI, web UI, in-app notifications, email bodies, push titles — renders in one of three languages: Sinhala (`si`), Tamil (`ta`), or English (`en`). The user picks at registration; they can change at any time from their profile.

### 13.2 Where preferredLanguage lives

- `users.preferredLanguage` is the source of truth.
- Firebase custom claims mirror this for the API to read on every request.
- The mobile client caches it in `authStore` (Zustand) for instant UI changes.
- The web client caches it in Redux for the same reason.
- Notification rendering reads from `users.preferredLanguage` at render time.

### 13.3 The locale resource bundle

A single shared package `packages/shared/i18n/` holds all keys:

```
packages/shared/i18n/
  ui/
    en.json    si.json    ta.json
  notifications/
    en.json    si.json    ta.json
  email/
    en.json    si.json    ta.json
  errors/
    en.json    si.json    ta.json
```

Both client apps and the API service import from this package. The mobile app additionally bundles the resources into the app binary so that offline string lookup works without network.

### 13.4 Key parity in CI

A CI script enforces that every key present in `en.json` is also present in `si.json` and `ta.json`. A missing key fails the build. This catches the "Sinhala drift" risk (R-03) before it reaches production.

When a key has not yet been translated, the convention is to copy the English value into the target file with a `// TODO_TRANSLATE` comment in a sibling `.todo.json` (since JSON has no comments). CI checks that no `.todo.json` files exist in a release branch.

### 13.5 Default language detection

New accounts default `preferredLanguage` to:

1. The mobile device locale if it matches a supported language (`si`, `ta`, `en`).
2. Otherwise `en`.

The web admin portal defaults to the `Accept-Language` header's primary tag, with the same fallback.

### 13.6 What is NOT localised

- Author-supplied content: Course / Subject / Lesson titles, descriptions, free-text fields. These remain in the language the author wrote them in.
- User-supplied content: cell report free-text fields (reason, location, notes, additional info).
- Email addresses, URLs, identifiers.

Mixing scripts within a single screen is expected and acceptable: a Sinhala-speaking Student may read English lesson titles authored by an Admin, framed by a Sinhala UI.

### 13.7 Date and number formatting

Per NFR-LOC-002, date and number formatting follows the user's locale conventions. The implementation uses `date-fns` with locale loaders on both mobile and web; the API tier never formats dates for display (it serialises ISO 8601 timestamps and lets clients format).

---

## 14. Module Specification — Audit & Accountability

### 14.1 Module mission

Every state-changing administrative action leaves a trail. Admins and Super Admins use the trail to investigate incidents and to demonstrate compliance.

### 14.2 What is logged

Any handler that mutates Firestore goes through the `audit` middleware (§4.4). The middleware records:

- `actorUid` — the calling user
- `action` — a stable key, e.g. `role_request.approve`, `cell_report.file`, `users.role_grant`
- `targetCollection` and `targetId`
- `before` and `after` snapshots (omitted for high-volume read-only actions; see R-08)
- `requestId` for trace correlation
- `createdAt` server timestamp

### 14.3 What is not logged

- Read operations (GET endpoints) do not write audit entries. Read access is logged at the Cloud Logging layer with PII-scrubbed metadata, but not in `audit_log`.
- The snapshot job's batch writes are excluded from `audit_log` (the job has its own audit entry per run; per-document audit would flood the collection — risk R-08).

### 14.4 Per-user audit view

The Admin / Super Admin web portal exposes a per-user audit log timeline:

```
GET /api/v1/users/{uid}/audit-log?before=&action=
    → paginated reverse-chronological list of events
    → joined with target document summaries where applicable
    → renders in the admin web with a "Filter by action" facet
```

A Super Admin can additionally view the full log across all users:

```
GET /api/v1/audit-log?actorUid=&action=&targetCollection=&before=
```

### 14.5 Append-only enforcement

No API path allows update or delete on an `audit_log` document. Firestore Security Rules deny both operations explicitly. Archival to cold storage after 24 months (§6.9) is performed by a Super-Admin-triggered job, not by an editable API.

---

## 15. API Surface — REST Contract

### 15.1 Conventions

- All endpoints live under `/api/v1`. The v1 namespace is preserved from CMP for backward compatibility.
- `application/json` for both request and response.
- HTTP semantics: PUT is idempotent, PATCH is partial, POST creates or invokes, DELETE archives or removes.
- Cursor-based pagination on list endpoints: `?pageSize=` and `?cursor=` query parameters; response includes `nextCursor`.
- Error envelope: `{ code, message, details[], requestId }` with appropriate HTTP status.
- Every endpoint requires a `Authorization: Bearer <firebase-id-token>` header except the few marked Public below.
- All endpoints accept `Accept-Language` header; if absent, the API resolves from `users.preferredLanguage`.

### 15.2 Consolidated endpoint map

```
AUTHENTICATION
  POST   /api/v1/auth/register                                      Public
  POST   /api/v1/auth/login                                         Public
  POST   /api/v1/auth/federated/google                              Public  (NEW V2)
  POST   /api/v1/auth/federated/apple                               Public  (NEW V2)
  POST   /api/v1/auth/password-reset                                Public
  POST   /api/v1/auth/refresh                                       Public
  POST   /api/v1/auth/logout                                        Auth

USERS
  GET    /api/v1/users                          search/role/course/status   Admin+
  GET    /api/v1/users/me                                                   Auth
  PATCH  /api/v1/users/me                                                   Auth
  GET    /api/v1/users/{uid}                                                Admin+
  PATCH  /api/v1/users/{uid}/roles              (add/remove leader,g12,admin) Admin+/S.Admin
  GET    /api/v1/users/{uid}/audit-log                                      Admin+

ROLE REQUESTS  (NEW V2)
  POST   /api/v1/role-requests                                              Member
  GET    /api/v1/role-requests                  status/courseId/search      Admin+
  GET    /api/v1/role-requests/mine                                         Member+
  POST   /api/v1/role-requests/{id}/approve                                 Admin+
  POST   /api/v1/role-requests/{id}/reject                                  Admin+
  POST   /api/v1/role-requests/{id}/withdraw                                Owner

BIBLE SCHOOL — COURSES
  GET    /api/v1/courses                        search/status               Auth
  POST   /api/v1/courses                                                    Admin+
  GET    /api/v1/courses/{id}                                               Auth
  PATCH  /api/v1/courses/{id}                                               Admin+
  DELETE /api/v1/courses/{id}                                               Admin+

BIBLE SCHOOL — BATCHES  (NEW V2)
  GET    /api/v1/courses/{id}/batches                                       Auth
  POST   /api/v1/courses/{id}/batches                                       Admin+
  PATCH  /api/v1/courses/{id}/batches/{batchId}                             Admin+

BIBLE SCHOOL — SEMESTERS
  GET    /api/v1/courses/{id}/semesters                                     Auth
  POST   /api/v1/courses/{id}/semesters                                     Admin+
  PATCH  /api/v1/courses/{id}/semesters/{semesterId}                        Admin+

BIBLE SCHOOL — SUBJECTS
  GET    /api/v1/courses/{id}/semesters/{semesterId}/subjects               Auth
  POST   /api/v1/courses/{id}/semesters/{semesterId}/subjects               Admin+
  PATCH  /api/v1/courses/{id}/semesters/{semesterId}/subjects/{subjectId}   Admin+

ENROLLMENTS
  GET    /api/v1/enrollments                    search/status/courseId/batchId/userId  Admin+
  GET    /api/v1/enrollments/mine                                           Member+
  POST   /api/v1/enrollments                                                Student+
  POST   /api/v1/enrollments/{id}/approve                                   Admin+
  POST   /api/v1/enrollments/{id}/reject                                    Admin+
  POST   /api/v1/enrollments/{id}/withdraw                                  Owner+

PROGRESS
  POST   /api/v1/progress/subjects/{subjectId}/open                         Student+
  POST   /api/v1/progress/subjects/{subjectId}/complete                     Student+
  GET    /api/v1/progress/courses/{courseId}                                Student+

CELL GROUPS  (NEW V2)
  GET    /api/v1/cells                          search/type/area/state/leaderUid  Leader+
  POST   /api/v1/cells                                                      Leader+
  GET    /api/v1/cells/{id}                                                 Member+
  PATCH  /api/v1/cells/{id}                                                 Leader+
  POST   /api/v1/cells/{id}/members                                         Leader+
  DELETE /api/v1/cells/{id}/members/{uid}                                   Leader+

CELL REPORTS  (NEW V2)
  GET    /api/v1/cells/{id}/reports             from/to/page                Member+
  POST   /api/v1/cells/{id}/reports                                         Leader/G12
  GET    /api/v1/cells/{id}/reports/{reportId}                              Member+
  POST   /api/v1/cells/{id}/reports/{reportId}/void                         Leader+/Admin+

ANALYTICS  (NEW V2)
  GET    /api/v1/analytics/cells/weekly         scope/periods               Leader+
  GET    /api/v1/analytics/attendance           scope/period                Leader+
  GET    /api/v1/analytics/meeting-types        scope/period                Leader+
  GET    /api/v1/analytics/growth               scope/periods               G12+/Admin+
  GET    /api/v1/analytics/{chart}/export       scope/period                G12+/Admin+

NOTIFICATIONS
  GET    /api/v1/me/notifications               unreadOnly/before           Auth
  POST   /api/v1/me/notifications/{id}/read                                 Auth
  POST   /api/v1/me/notifications/mark-all-read                             Auth
  PATCH  /api/v1/me/notification-preferences                                Auth
  POST   /api/v1/notifications/broadcast                                    Admin+

AUDIT
  GET    /api/v1/audit-log                      actorUid/action/target/before  S.Admin
```

### 15.3 V1 endpoint preservation

The following CMP V1 endpoints continue to work in V2 with their original semantics (or with the documented amendment):

| V1 Endpoint                              | V2 status                                                                     |
| ---------------------------------------- | ----------------------------------------------------------------------------- |
| `POST /auth/register`                    | Same path; outcome changed (creates Member, not pending Student)              |
| `POST /auth/login`                       | Unchanged                                                                     |
| `POST /auth/password-reset`              | Unchanged                                                                     |
| `POST /auth/logout`                      | Unchanged                                                                     |
| `GET /me` → now `GET /users/me`          | V1 path remains as alias for backward compatibility through migration window  |
| `PATCH /me` → now `PATCH /users/me`      | V1 path remains as alias                                                      |
| `GET /courses`                           | Unchanged response shape; query params extended                               |
| `GET /courses/{id}`                      | Unchanged                                                                     |
| `POST /courses/{id}/enroll`              | Deprecated; new `POST /role-requests` or `POST /enrollments` takes its place. Returns 410 Gone after the migration window with a pointer to the new path. |
| `GET /admin/registrations`               | Deprecated; new `GET /role-requests?status=pending`                           |
| `POST /admin/registrations/{id}/approve` | Deprecated; new `POST /role-requests/{id}/approve`                            |
| `GET /admin/enrollments`                 | Deprecated; new `GET /enrollments?status=pending`                             |
| `GET /audit-log`                         | Unchanged                                                                     |

The "deprecated" endpoints serve a 6-month migration window during which V1 mobile clients continue to function. After the window, deprecated paths return 410 Gone with an `X-Migration-To` header pointing to the V2 replacement.

---

## 16. Mobile Application Blueprint (React Native)

### 16.1 Mission and constraints

The mobile app serves Members, Students, Leaders, and G12 Leaders. The same binary serves all four roles — UI surfaces gate on `roles[]`, not on a separate Student vs Leader app. The app targets:

- iOS 14+ on iPhone 8 and newer
- Android 8+ (API 26+) with ≥ 3 GB RAM, with optimisation for Android 10+ (API 29+)

The defining UX requirement: a Leader, on a mid-range Android device, on weak cellular, completes a Cell Report in under three minutes (NFR-USA-003). The architecture, the form layout, and the offline behaviour all serve this.

### 16.2 Tech stack (carried over from V1 with additions)

| Concern                  | Choice                                          | V1 / V2  |
| ------------------------ | ----------------------------------------------- | -------- |
| Framework                | React Native                                    | V1       |
| Routing / Navigation     | React Navigation 7                              | V1       |
| Styling                  | NativeWind 4 (Tailwind utilities)               | V1       |
| Client state (global)    | Zustand 4 with MMKV persister                   | V1       |
| Server state / cache     | TanStack Query 5 with MMKV persister            | V1       |
| Persist storage          | MMKV + zustand-persist                          | V1       |
| Secure storage           | react-native-keychain                           | V1       |
| Firebase                 | @react-native-firebase/* (auth, messaging, storage) | V1   |
| HTTP client              | Axios 1.x with token interceptor                | V1       |
| Forms                    | React Hook Form 7 + Zod                         | V1       |
| YouTube                  | react-native-youtube-iframe                     | V1       |
| Offline files            | react-native-fs                                 | V1       |
| Date formatting          | date-fns with locale loaders                    | V1 + locale extension |
| i18n                     | i18next + react-i18next                         | NEW V2   |
| Federated sign-in        | @react-native-google-signin/google-signin       | NEW V2   |
| Federated sign-in        | @invertase/react-native-apple-authentication    | NEW V2   |
| Charts (dashboards)      | victory-native                                  | NEW V2   |
| Push display             | @notifee/react-native                           | V1       |

### 16.3 V2 folder structure

```
apps/mobile/
├── src/
│   ├── app/                          Navigation root + linking
│   │
│   ├── navigation/
│   │   ├── RootNavigator.tsx         Unified auth gate; renders module entry points by roles[]
│   │   ├── AuthNavigator.tsx         Login / Register / Forgot
│   │   ├── HomeNavigator.tsx         Bottom tabs — Home, Bible School, Cell Groups, Profile
│   │   ├── BibleSchoolNavigator.tsx  Stack — Catalogue, Detail, MyEnrollments, Player
│   │   ├── CellGroupsNavigator.tsx   Stack — MyCells, CellDetail, ReportForm, Dashboard
│   │   └── types.ts                  All ParamLists
│   │
│   ├── screens/
│   │   ├── auth/
│   │   │   ├── LoginScreen.tsx                    Email/Password + Google + Apple buttons
│   │   │   ├── RegisterScreen.tsx                 Member registration (always succeeds, no pending)
│   │   │   ├── ForgotPasswordScreen.tsx
│   │   │   └── LanguagePickerScreen.tsx           si / ta / en
│   │   ├── home/
│   │   │   ├── HomeScreen.tsx                     Two module entry tiles + recent activity
│   │   │   └── ProfileScreen.tsx                  Profile edit, language toggle, linked providers
│   │   ├── bibleSchool/
│   │   │   ├── CatalogueScreen.tsx                Public list of courses
│   │   │   ├── CourseDetailScreen.tsx             Course + batches + semesters
│   │   │   ├── BatchSelectScreen.tsx              Pick a batch within open intake window
│   │   │   ├── RoleRequestSubmitScreen.tsx        Confirm + submit role-request
│   │   │   ├── MyEnrollmentsScreen.tsx            Student dashboard
│   │   │   ├── SubjectPlayerScreen.tsx            YouTube + attachments + mark complete
│   │   │   ├── RoleRequestStatusScreen.tsx        Pending / approved / rejected history
│   │   │   └── CourseProgressScreen.tsx           Per-semester completion %
│   │   ├── cellGroups/
│   │   │   ├── MyCellsScreen.tsx                  Cells the user belongs to / leads
│   │   │   ├── CellDetailScreen.tsx               Members, recent reports
│   │   │   ├── CellEditorScreen.tsx               Create / edit cell (Leader+)
│   │   │   ├── AddMembersScreen.tsx               Picker (Leader+)
│   │   │   ├── CellReportFormScreen.tsx           THE 3-MIN FORM (offline-tolerant)
│   │   │   ├── CellReportListScreen.tsx           Past reports for a cell
│   │   │   ├── CellReportDetailScreen.tsx         Read-only view
│   │   │   └── AnalyticsDashboardScreen.tsx       Charts scoped to caller's role
│   │   └── notifications/
│   │       └── NotificationsScreen.tsx            Bell-icon timeline
│   │
│   ├── components/                   Atomic + molecular + organism UI
│   │   ├── ui/                       Button, Card, Badge, etc. (carried from V1, extended)
│   │   ├── bibleSchool/              CourseCard, BatchCard, SubjectListItem, LessonPlayer
│   │   ├── cellGroups/               CellCard, AttendanceRow, ReportFormSection, StarRating
│   │   ├── charts/                   LineChart, BarChart, PieChart wrappers over victory-native
│   │   ├── i18n/                     LocalisedText, LanguagePicker
│   │   └── layout/                   ScreenContainer, TabBar, Header
│   │
│   ├── stores/                       Zustand stores
│   │   ├── authStore.ts              roles[], preferredLanguage, status — V2 SHAPE
│   │   ├── themeStore.ts             light / dark / system
│   │   ├── localeStore.ts            preferredLanguage + locale loading
│   │   ├── syncQueueStore.ts         profile edits + cell report drafts (EXTENDED)
│   │   └── uiStore.ts                Toasts, modals, loading
│   │
│   ├── hooks/
│   │   ├── useBreakpoint.ts
│   │   ├── useOffline.ts             NetInfo + queue flush
│   │   ├── useAuth.ts                Auth gate + token refresh
│   │   ├── useRoleCheck.ts           hasRole(roles, requiredRole|requiredRoles[])
│   │   ├── useTranslation.ts         Wraps i18next + falls back gracefully
│   │   └── useCellReportDraft.ts     Auto-save form state every 5s to MMKV
│   │
│   ├── queries/                      TanStack Query hooks (one folder per domain)
│   │   ├── auth/
│   │   ├── users/
│   │   ├── roleRequests/             (NEW V2)
│   │   ├── courses/
│   │   ├── batches/                  (NEW V2)
│   │   ├── enrollments/
│   │   ├── progress/
│   │   ├── cells/                    (NEW V2)
│   │   ├── reports/                  (NEW V2)
│   │   ├── analytics/                (NEW V2)
│   │   ├── notifications/
│   │   └── queryClient.ts
│   │
│   ├── infrastructure/
│   │   ├── apiClient.ts              Axios + Firebase token interceptor
│   │   ├── firebaseAuth.ts           Email/Password + Google + Apple
│   │   ├── googleSignIn.ts           Google OAuth flow (NEW V2)
│   │   ├── appleSignIn.ts            Apple OAuth flow (NEW V2)
│   │   ├── secureStorage.ts          react-native-keychain
│   │   ├── mmkvStorage.ts            MMKV singletons
│   │   ├── fileCache.ts              RNFS attachment cache
│   │   ├── i18nLoader.ts             Load locale bundles + format dates/numbers
│   │   └── notificationHandler.ts    FCM foreground/background/deep-link
│   │
│   ├── domain/                       From packages/shared via workspace
│   ├── theme/
│   └── utils/
│
└── package.json
```

### 16.4 Updated Zustand stores

#### authStore.ts — V2 shape

The V1 store carried scalar `role` and `status` (including `pending_approval`). V2 changes both:

- `roles: string[]` — additive, may contain multiple values.
- `status: 'active' | 'suspended' | 'deactivated'` — no `pending_approval`.
- `preferredLanguage: 'si' | 'ta' | 'en'` — new field, drives UI.
- `providers: string[]` — new field, shows linked sign-in providers.

The store exposes helper selectors `hasRole(role)` and `hasAnyRole(roles)` to avoid sprinkling array-includes calls across components.

#### syncQueueStore.ts — extended

V1 had one queue type: profile edits. V2 adds a second: cell report drafts. The store is generalised to:

```
type QueueItemKind = 'profile_edit' | 'cell_report'

interface QueueItem {
  id: string
  kind: QueueItemKind
  payload: any         // typed per kind
  status: 'pending' | 'uploading' | 'uploaded' | 'failed'
  createdAt: string
  attempts: number     // for backoff (NEW V2)
  lastError?: string   // for failed-state UI (NEW V2)
}
```

The flush job iterates items in FIFO order with exponential backoff between attempts. After 24 hours of repeated failures on a single item, the user is notified and the item is moved into a "needs attention" sub-list — it does not silently retry forever.

#### localeStore.ts — new

Mirrors `users.preferredLanguage` for instant UI changes. Loads the matching locale bundle into i18next on change; persists the choice to MMKV for the next app launch.

### 16.5 Updated navigation tree

V1 had three top-level navigators selected by scalar role: Student, Admin, SuperAdmin. V2 has one top-level navigator with conditional tab inclusion driven by `roles[]`:

```
RootNavigator
├── SplashScreen                    (while MMKV hydrates + auth bootstraps)
├── AuthNavigator                   ← no session
│   ├── LoginScreen
│   ├── RegisterScreen
│   ├── ForgotPasswordScreen
│   └── LanguagePickerScreen
│
└── HomeNavigator (Bottom Tabs)     ← any authenticated user
    │
    ├── Tab: Home                   always visible
    │   └── HomeScreen
    │       (two module entry tiles + recent notifications)
    │
    ├── Tab: Bible School           always visible
    │   ├── CatalogueScreen
    │   │   └── CourseDetailScreen
    │   │       └── BatchSelectScreen
    │   │           └── RoleRequestSubmitScreen   (if Member)
    │   ├── MyEnrollmentsScreen     (if Student+)
    │   │   └── CourseProgressScreen
    │   │       └── SubjectPlayerScreen
    │   └── RoleRequestStatusScreen (if has pending/historical role-request)
    │
    ├── Tab: Cell Groups            always visible
    │   ├── MyCellsScreen
    │   │   └── CellDetailScreen
    │   │       ├── CellReportListScreen
    │   │       │   └── CellReportDetailScreen
    │   │       └── (if Leader/G12 of this cell)
    │   │           ├── CellEditorScreen
    │   │           ├── AddMembersScreen
    │   │           └── CellReportFormScreen      ← THE 3-MIN FORM
    │   └── AnalyticsDashboardScreen   (if Leader+)
    │
    └── Tab: Profile                always visible
        ├── ProfileScreen
        ├── LinkProvidersScreen     (Google / Apple link & unlink)
        └── NotificationsScreen     (also accessible from bell icon)
```

Admin / Super Admin functions are not exposed on mobile. Admins who hold the `admin` role on their account can log into the admin web portal; the mobile app does not show admin queues even to a logged-in Admin.

### 16.6 Auth gate logic (V2)

```
On app launch:
  1. MMKV hydrates Zustand stores synchronously
  2. Firebase auth.onAuthStateChanged fires
  3. If no firebaseUser  → AuthNavigator
  4. Else GET /api/v1/users/me
     If 200:
       authStore.setUser({ uid, roles[], preferredLanguage, status, providers[] })
       i18next.changeLanguage(preferredLanguage)
       If status === 'suspended' or 'deactivated' → AuthNavigator with toast
       Else → HomeNavigator
     If 401 (token revoked) → AuthNavigator + auth().signOut()
```

Note the absence of a `pending_approval` branch. Members are active immediately; there is no waiting screen.

### 16.7 The Cell Report form — implementation notes

This is the screen on which the platform's NFR-USA-003 commitment lives or dies. Key implementation requirements:

- **One vertical scroll on a 5.5" device.** Sections collapse into the same scroll view; no horizontal swipes, no nested wizards.
- **Field auto-save every 5 seconds to MMKV** via `useCellReportDraft(cellId, date)`. Storage key includes cellId + date so concurrent drafts for different cells don't collide.
- **Conditional sections render only when needed.** If `didMeet=No`, sections E–I collapse to a single "Reason" field followed by J.
- **Attendance pre-population.** The form fetches `GET /cells/{id}` on open and pre-populates section H from `members[]`, defaulted to `absent`. The Leader taps to toggle to `present` — a single tap per present member rather than typing.
- **New attendee row.** A "+ Add attendee" button appends a row with `isNew=true, status='new'`. Tapping the name field opens a soft keyboard; no extra modal.
- **Star rating component.** Section J's satisfaction control is five tappable stars, large enough for thumb interaction (≥ 44 × 44 dp per NFR-USA-002).
- **Submit button is sticky.** The Submit control is bottom-anchored so the Leader never has to scroll back up.
- **On submit while offline.** The form is enqueued; the screen pops back to the cell with a "Queued for upload" badge.

### 16.8 Responsive behaviour

Three breakpoints, aligned with the V1 hook:

| Breakpoint   | Width      | Use                                                |
| ------------ | ---------- | -------------------------------------------------- |
| `xs` / `sm`  | < 480 dp   | Single-column on every screen                      |
| `md`         | 480–767 dp | Two-column grids on lists (catalogue, my cells)    |
| `lg` / `xl`  | ≥ 768 dp   | Tablet layout: master-detail on list screens; up to 3 columns on the catalogue |

The minimum supported viewport is 360 dp wide (per SRS section 2.4.2).

### 16.9 Offline architecture (mobile-specific summary)

The full sync architecture is specified in §20. Mobile-specific points:

- **What is cached for offline read:** course catalogue, course detail, enrolled subjects, my cells, recent cell reports, profile, notifications. TTL: 24 hours.
- **What is cached for offline write (queued):** profile edits, cell report drafts. The two are interleaved in one FIFO queue.
- **What is downloaded for offline access:** subject attachments and lesson PDFs (user-initiated download to RNFS). Videos are not downloaded (YouTube IFrame requires network).

---

## 17. Admin Web Portal Blueprint (Next.js + Redux)

### 17.1 Mission

The admin web portal exists for Admin and Super Admin users. Its mission: efficient review of role-request queues, course catalogue management, batch / semester / subject authoring, audit-log investigation, organisation-wide analytics, and system settings.

Admins and Super Admins do not use the mobile app for these functions — the web portal offers larger viewports for queue work (one screen of pending requests), proper keyboard input for content authoring, multi-window workflows, and printable views.

### 17.2 Tech stack

| Concern                  | Choice                                                  |
| ------------------------ | ------------------------------------------------------- |
| Framework                | Next.js 14 (App Router) + React 18                      |
| Language                 | TypeScript                                              |
| Client state (global)    | Redux Toolkit                                           |
| Server state / cache     | TanStack Query 5                                        |
| Styling                  | Tailwind CSS + shadcn/ui primitives                     |
| Forms                    | React Hook Form 7 + Zod                                 |
| Charts                   | Recharts                                                |
| Firebase                 | Firebase JS SDK (auth, messaging-web)                   |
| i18n                     | next-intl                                               |
| Federated sign-in        | Firebase Auth web (Google, Apple popup providers)       |
| HTTP                     | fetch wrapped with Firebase ID token attachment         |
| Testing                  | Vitest + React Testing Library + Playwright (E2E)       |

### 17.3 Why Redux on web when mobile uses Zustand

This is a deliberate divergence. Two reasons:

1. **The SRS commits the web app to Redux** (section 2.1, 3.6). The blueprint honours that decision.
2. **The web admin workload is read-heavy with complex filters.** Redux Toolkit's RTK Query plus normalised entity adapters fit large list-and-filter screens (role-request queue, audit log) better than Zustand's atomic-store pattern.

The shared types and validation schemas in `packages/shared` are framework-agnostic, so the divergence in client-state library does not duplicate domain logic. TanStack Query is used on both sides for server-state caching, so cache semantics are uniform.

### 17.4 Folder structure

```
apps/admin-web/
├── src/
│   ├── app/                            (Next.js App Router)
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx          (Email/Password + Google + Apple)
│   │   │   └── forgot-password/page.tsx
│   │   ├── (admin)/
│   │   │   ├── layout.tsx              (Auth gate; left-rail navigation)
│   │   │   ├── dashboard/page.tsx      (Pending counts, recent activity)
│   │   │   ├── users/
│   │   │   │   ├── page.tsx            (User list with filters)
│   │   │   │   └── [uid]/page.tsx      (User detail + audit log timeline)
│   │   │   ├── role-requests/
│   │   │   │   ├── page.tsx            (Pending queue, approve/reject)
│   │   │   │   └── [id]/page.tsx       (Single request detail)
│   │   │   ├── courses/
│   │   │   │   ├── page.tsx            (Course list)
│   │   │   │   ├── new/page.tsx
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx        (Course editor)
│   │   │   │       ├── batches/...     (Batch editor)
│   │   │   │       └── semesters/...   (Semester + subject editors)
│   │   │   ├── enrollments/page.tsx    (Already-Student enrollment queue)
│   │   │   ├── cells/
│   │   │   │   ├── page.tsx            (Org-wide cell list with type/area filters)
│   │   │   │   └── [id]/page.tsx       (Cell detail + reports list)
│   │   │   ├── analytics/
│   │   │   │   ├── page.tsx            (Org-wide dashboard)
│   │   │   │   ├── attendance/page.tsx
│   │   │   │   ├── growth/page.tsx
│   │   │   │   └── meeting-types/page.tsx
│   │   │   ├── audit/page.tsx          (Full audit log; Super Admin only)
│   │   │   ├── notifications/
│   │   │   │   └── broadcast/page.tsx  (Compose + segment selector)
│   │   │   └── settings/
│   │   │       ├── page.tsx            (System settings; Super Admin only)
│   │   │       └── admins/page.tsx     (Manage Admin accounts; Super Admin only)
│   │   └── api/                        (Next.js route handlers for proxying or static assets)
│   │
│   ├── store/                          (Redux Toolkit)
│   │   ├── index.ts                    (configureStore + middleware)
│   │   ├── slices/
│   │   │   ├── authSlice.ts            (uid, roles[], preferredLanguage, providers[])
│   │   │   ├── uiSlice.ts              (toasts, modals, side-rail collapsed state)
│   │   │   └── filtersSlice.ts         (persisted filter state per screen)
│   │   └── hooks.ts                    (typed useAppDispatch, useAppSelector)
│   │
│   ├── queries/                        (TanStack Query hooks — same domain shape as mobile)
│   │   ├── auth/  users/  role-requests/  courses/  batches/
│   │   ├── enrollments/  cells/  reports/  analytics/  audit/
│   │   └── queryClient.ts
│   │
│   ├── components/
│   │   ├── ui/                         (shadcn/ui primitives: Button, Card, Dialog, etc.)
│   │   ├── tables/                     (DataTable, Pagination, Filters bar)
│   │   ├── forms/                      (FormField, FormSection, FormActions)
│   │   ├── charts/                     (LineChart, BarChart, PieChart over Recharts)
│   │   └── layout/                     (TopBar, LeftRail, PageHeader)
│   │
│   ├── infrastructure/
│   │   ├── apiClient.ts                (fetch wrapper + Firebase ID token)
│   │   ├── firebaseAuth.ts             (web SDK)
│   │   └── i18nProvider.tsx            (next-intl + locale bundles)
│   │
│   ├── domain/                         (from packages/shared)
│   └── styles/
│
├── next.config.js
└── package.json
```

### 17.5 Navigation model

The admin web uses left-rail navigation (collapsible to icons on smaller viewports):

```
Top bar:    [TCCR Admin]    [Search]    [Notifications bell]    [User menu]

Left rail:
  Dashboard
  Users
  Role Requests        (badge: pending count)
  Bible School
    └─ Courses
    └─ Enrollments     (badge: pending count)
  Cell Groups
    └─ All Cells
    └─ Reports         (search across all cells)
  Analytics
    └─ Overview
    └─ Attendance
    └─ Growth
    └─ Meeting Types
  Audit Log            (Super Admin only)
  Settings             (Super Admin only)
    └─ Admins
    └─ System
```

### 17.6 Auth gate

```
On page load:
  Firebase JS SDK rehydrates the session
  If not signed in → redirect to /login
  Else GET /api/v1/users/me
    If status !== 'active' → sign out + redirect to /login with banner
    If roles does NOT include 'admin' or 'super_admin' → redirect to /forbidden
    Else → render the requested page
```

The web portal is not accessible to Members, Students, Leaders, or G12 Leaders. They use the mobile app.

### 17.7 Inactivity sign-out

Per FR-AUTH-008, the web portal auto-signs-out after 30 minutes of inactivity. Implementation: a timer reset on any user interaction event (mouse, key, scroll, click); on expiry the timer dispatches a sign-out action.

### 17.8 Bulk actions

The role-request queue and the enrollment queue support bulk approve / bulk reject:

- Multi-select checkbox column on each row
- "Select all on page" checkbox in the header
- Bulk actions toolbar appears at the top when ≥ 1 row is selected
- Server-side: API exposes `POST /api/v1/role-requests/bulk-approve` and `bulk-reject` (each takes an array of IDs and applies the same atomic-transaction rules per ID; the response reports successes and failures per ID)

### 17.9 Responsive behaviour

The portal targets desktop primarily but degrades gracefully:

- ≥ 1280 px: full left rail, multi-column dashboards
- 768–1279 px: left rail collapsible to icons; charts stack vertically
- < 768 px: a banner suggests using the mobile app; the portal remains functional for emergency use

---

## 18. Backend Service Blueprint (Node.js + Express)

### 18.1 Mission

The API service is the single source of truth for the platform. Mobile and web are presentation layers; the API is the system. Its mission: serve every endpoint listed in §15 with the correct authorisation, validation, atomicity, audit emission, and localised response.

### 18.2 Tech stack

| Concern                  | Choice                                                  |
| ------------------------ | ------------------------------------------------------- |
| Runtime                  | Node.js 20 LTS                                          |
| Framework                | Express 4                                               |
| Language                 | TypeScript (strict mode)                                |
| Validation               | Zod (schemas shared with clients via packages/shared)   |
| Auth                     | Firebase Admin SDK                                      |
| Database                 | Cloud Firestore (Native mode) via Firebase Admin SDK    |
| Object storage           | Firebase Cloud Storage (signed URLs)                    |
| Push                     | Firebase Cloud Messaging Admin                          |
| Email                    | AWS SES or SendGrid                                     |
| Logging                  | pino → Cloud Logging                                    |
| Tracing                  | OpenTelemetry → Cloud Trace                             |
| Error reporting          | Cloud Error Reporting                                   |
| Testing                  | Vitest + Supertest + Firebase emulators                 |
| Hosting                  | Google Cloud Run                                        |

### 18.3 Folder structure

```
services/api/
├── src/
│   ├── index.ts                          (server bootstrap)
│   ├── app.ts                            (Express app + middleware chain)
│   │
│   ├── middleware/
│   │   ├── authenticate.ts               (Firebase ID token validation)
│   │   ├── authorize.ts                  (RBAC gate)
│   │   ├── validateBody.ts               (Zod schema validation)
│   │   ├── locale.ts                     (Accept-Language → req.locale)
│   │   ├── audit.ts                      (state-changing action recorder)
│   │   ├── rateLimit.ts                  (per-IP + per-UID throttles)
│   │   └── errorHandler.ts               (envelope mapper)
│   │
│   ├── routes/
│   │   ├── auth.routes.ts                (register, login, federated, refresh, logout)
│   │   ├── users.routes.ts               (me, /{uid}, /{uid}/roles, /{uid}/audit-log)
│   │   ├── roleRequests.routes.ts        (CRUD + approve/reject)
│   │   ├── courses.routes.ts             (courses, batches, semesters, subjects)
│   │   ├── enrollments.routes.ts
│   │   ├── progress.routes.ts
│   │   ├── cells.routes.ts
│   │   ├── reports.routes.ts             (cell reports nested under cells)
│   │   ├── analytics.routes.ts
│   │   ├── notifications.routes.ts
│   │   └── audit.routes.ts
│   │
│   ├── modules/                          (domain modules — internal APIs)
│   │   ├── identity/
│   │   │   ├── identity.service.ts       (register, federated exchange, role grant)
│   │   │   ├── identity.repository.ts    (users, role_requests reads/writes)
│   │   │   └── identity.validators.ts
│   │   ├── bibleSchool/
│   │   │   ├── courses.service.ts
│   │   │   ├── batches.service.ts
│   │   │   ├── semesters.service.ts
│   │   │   ├── subjects.service.ts
│   │   │   ├── enrollments.service.ts
│   │   │   ├── progress.service.ts
│   │   │   └── bibleSchool.repository.ts
│   │   ├── cellGroups/
│   │   │   ├── cells.service.ts
│   │   │   ├── reports.service.ts
│   │   │   └── cellGroups.repository.ts
│   │   ├── analytics/
│   │   │   ├── analytics.service.ts      (READS snapshots; does not compute)
│   │   │   └── analytics.repository.ts
│   │   ├── notifications/
│   │   │   ├── notifications.service.ts  (template render + dispatch)
│   │   │   ├── email.adapter.ts
│   │   │   ├── push.adapter.ts
│   │   │   └── notifications.repository.ts
│   │   └── audit/
│   │       ├── audit.service.ts
│   │       └── audit.repository.ts
│   │
│   ├── infrastructure/
│   │   ├── firebase.ts                   (Admin SDK initialisation)
│   │   ├── firestore.ts                  (db handle + collection paths)
│   │   ├── storage.ts                    (Cloud Storage + signed URLs)
│   │   ├── auth.ts                       (Auth Admin helpers, custom claims)
│   │   └── logger.ts                     (pino + Cloud Logging transport)
│   │
│   ├── i18n/                             (server-side template renderer; reads from packages/shared/i18n)
│   ├── types/                            (request-context types augmenting Express)
│   └── utils/
│
└── package.json
```

### 18.4 Module → Firestore collection ownership

Each domain module owns a defined slice of Firestore. The repositories are the only code in the service that reads or writes those collections:

| Module          | Owned collections                                                              |
| --------------- | ------------------------------------------------------------------------------ |
| identity        | `users`, `role_requests`                                                       |
| bibleSchool     | `courses` (and sub-collections `batches`, `semesters`, `subjects`), `enrollments`, `progress` |
| cellGroups      | `cell_groups` (and sub-collection `cell_reports`)                              |
| analytics       | `analytics_snapshots` (read-only; written by the jobs service)                 |
| notifications   | `notifications`                                                                |
| audit           | `audit_log`                                                                    |

Cross-module reads go through the owning module's repository. A bibleSchool handler that needs to look up a user goes through `identity.repository.findUser(uid)` — it does not query `users` directly.

### 18.5 Atomicity primitives

Firestore transactions back every multi-write operation that must be atomic:

| Operation                                | Multi-write transaction contents                                                         |
| ---------------------------------------- | ---------------------------------------------------------------------------------------- |
| Approve role-request (first enrollment)  | role_requests update + users.roles arrayUnion + enrollments insert + audit_log insert    |
| File cell report                         | cell_reports insert + cell_groups.reportCount increment + audit_log insert               |
| Void cell report                         | cell_reports update + audit_log insert                                                   |
| Add cell members                         | cell_groups.members arrayUnion + cell_groups.memberCount update + audit_log insert (per member) |
| Demote Super Admin                       | (with last-super-admin check) users.roles arrayRemove + audit_log insert                 |

Notification dispatch is **not** inside the transaction — notifications are scheduled post-commit via Pub/Sub. A failed notification dispatch does not roll back the underlying state change.

### 18.6 Rate limiting

Per-endpoint rate-limit configuration:

| Endpoint                           | Per-IP limit       | Per-UID limit         |
| ---------------------------------- | ------------------ | --------------------- |
| `POST /auth/register`              | 10 / hour          | n/a (no UID yet)      |
| `POST /auth/login`                 | 30 / hour          | 5 failures → lockout  |
| `POST /auth/password-reset`        | 5 / hour           | 5 / day               |
| `POST /role-requests`              | n/a                | 3 / day               |
| `POST /cells/{id}/reports`         | n/a                | 30 / day              |
| All other authenticated endpoints  | n/a                | 600 / minute (catch-all) |

Limits are enforced by an in-memory store backed by Redis (or by Cloud Memorystore in production); the store is replicated across Cloud Run instances.

### 18.7 Observability

- **Structured logs:** every log entry is JSON with `requestId`, `actorUid`, `path`, `latencyMs`. PII is scrubbed.
- **Distributed traces:** every request emits an OpenTelemetry span; sub-spans for Firestore calls, signed-URL minting, and notification dispatch.
- **Error reporting:** every uncaught exception is reported with the `requestId` and a stack trace (scrubbed of sensitive args).
- **Metrics:** request count by endpoint, latency P50/P95/P99, error rate, transaction retry rate.

### 18.8 API versioning policy

- The current namespace is `/api/v1`. V2 endpoints are additive and live under this namespace.
- A future breaking change would create `/api/v2`. Both namespaces would coexist during a deprecation window with a hard-coded sunset date communicated in response headers.

---

## 19. Scheduled Jobs & Background Workers

### 19.1 Job inventory

The `services/jobs` package contains scheduled functions. Each is a Cloud Run service triggered by Cloud Scheduler.

| Job                              | Schedule                                  | Purpose                                                                       |
| -------------------------------- | ----------------------------------------- | ----------------------------------------------------------------------------- |
| Semester sweep                   | Daily at 01:00 SLT                        | For each Semester where `endDate < now` and `status='active'`, set `status='disabled'`. Audit-log every transition. |
| Weekly analytics snapshot        | Monday 02:00 SLT                          | Compute weekly snapshots for every leader, g12, and org scope (§11.4).        |
| Monthly analytics snapshot       | 1st of month 02:00 SLT                    | Compute monthly snapshots.                                                    |
| Notification fan-out             | Pub/Sub-triggered (immediate)             | Render localised templates + dispatch in-app/email/push.                      |
| Claim sync                       | Firestore onUpdate(`/users/{uid}`)        | When `roles[]` or `preferredLanguage` changes, update Firebase custom claims. |
| Audit archival                   | Monthly                                   | Move audit_log entries older than 24 months to a cold-storage bucket.         |
| Counter reconciliation           | Quarterly                                 | Recompute `memberCount`, `reportCount`, `batchCount`, `semesterCount`; emit drift report. |
| FCM token cleanup                | Daily at 03:00 SLT                        | Remove tokens reported "unregistered" by FCM in the previous day's dispatch.  |

### 19.2 Job design principles

- **Idempotent.** Every job can be safely re-run for the same input window. Snapshots overwrite; sweeps re-check status before transitioning.
- **Bounded.** Every job has an upper bound on read count derived from NFR-SCA-001/002. Jobs that exceed their bound emit a warning that triggers a paging alert.
- **Audited.** Every job run emits an `audit_log` entry with start time, end time, counts, and any errors.
- **Restartable.** A job that fails mid-run leaves the system in a valid state. The next scheduled run picks up the remaining work.

### 19.3 Job triggers

Cloud Scheduler invokes a Cloud Run endpoint with an OIDC token. The endpoint verifies the token, looks up the corresponding job in a job registry, and runs it. This means jobs are HTTP-triggered, which simplifies local testing (cURL the endpoint) and reuses the same authentication infrastructure as the API.

---

## 20. Offline & Sync Architecture (Mobile)

### 20.1 Mission

Per NFR-AVA-004, Cell Reports may be drafted offline and shall be retried up to 24 hours after the user reconnects. Per FR-STU-004 (carried over from V1), profile edits offline are first-class. The mobile sync architecture serves both with a unified queue.

### 20.2 Cache layers

| Layer                | Storage                            | Contents                                                  | TTL                         |
| -------------------- | ---------------------------------- | --------------------------------------------------------- | --------------------------- |
| Zustand persisted    | MMKV                               | `authStore`, `themeStore`, `localeStore`, `syncQueueStore`| Until clear                 |
| TanStack Query cache | MMKV via custom persister          | Server responses                                          | 24 h gc + 5 min stale       |
| RNFS file cache      | Device file system                 | Downloaded attachments (PDF, DOCX)                        | Explicit user delete        |
| Secure storage       | Keychain / EncryptedSharedPreferences | FCM token, sensitive draft fields                       | Until logout                |

### 20.3 Read offline

The mobile app uses TanStack Query's `networkMode: 'offlineFirst'` policy:

1. Component mounts; query fires.
2. TanStack Query reads from MMKV-persisted cache and renders immediately.
3. If online, query fires against the API in the background; new response updates the cache and re-renders.
4. If offline, the cached data continues to show; a banner indicates offline status; queries fail silently (no toast spam).

### 20.4 Write offline (the queue)

The sync queue handles two kinds of writes:

```
QueueItem = ProfileEdit | CellReportDraft

ProfileEdit:
  payload: { firstName?, lastName?, profilePhotoUrl?, preferredLanguage? }

CellReportDraft:
  payload: full Cell Report form fields, including cellId
```

Write flow:

```
User submits a write
  |
  +-- Online? ──Yes──> direct API call; on success, update query cache
  |                    on failure, fall through to queue
  |
  No (offline) OR direct call failed
  |
  +-- Enqueue with status='pending', attempts=0
      Show toast: "Saved locally — will sync when online"
      UI displays a "queued" badge

[Later: device comes online OR retry timer fires]
  |
NetInfo isConnected → true
  |
  flushQueue() iterates items in FIFO order
    For each item:
      setStatus(id, 'uploading')
      try:
        await dispatchByKind(item)
        setStatus(id, 'uploaded')
      catch err:
        attempts++
        if attempts < 5: backoff = 2^attempts seconds
        if total time queued > 24h: status='failed', surface to user
        else: status='pending' (will retry on next flush)

  remove items where status='uploaded' (clearUploaded)
```

### 20.5 Queue durability

The queue is persisted to MMKV via zustand-persist. App restart, OS kill, and crash all preserve queued items. The queue does not survive `Clear Data` from system settings — users are warned before doing so if the queue is non-empty.

Sensitive draft fields (e.g., cell-report free-text notes that might include pastoral confidences) are stored in secure storage rather than plain MMKV. The queue contains a reference to the secure-storage key; on flush, the dispatcher reads from secure storage and clears it after successful upload.

### 20.6 Failure modes and user surface

| Queue state                  | UI surface                                                                  |
| ---------------------------- | --------------------------------------------------------------------------- |
| All items uploaded           | No banner; one-shot success toast on flush completion                       |
| ≥ 1 pending, none failed     | Top banner: "N changes pending sync" (orange)                               |
| ≥ 1 failed                   | Top banner: "N changes failed — tap to retry" (red); button opens queue list |
| Single item > 24 h failing   | Push notification + queue list highlights the item with "Copy content" CTA  |

### 20.7 What is not queued

- **Authentication operations.** Sign-in, sign-up, password reset must be online. Offline failure is reported immediately.
- **Reads that drive critical decisions.** Approving a role-request must be online (the admin web does not need offline at all).
- **Large file uploads.** Profile photo uploads queue the *metadata* change but require the photo upload itself to succeed online before the queue item is created.

---

## 21. Cross-Cutting Concerns

### 21.1 Logging conventions

Every log entry carries:

- `severity` (DEBUG, INFO, WARN, ERROR)
- `requestId` (UUID per HTTP request)
- `traceId` (OpenTelemetry trace ID)
- `actorUid` (when authenticated)
- `module` (identity, bibleSchool, cellGroups, …)
- `action` (handler name)
- `latencyMs`

PII (email addresses, phone numbers, full names) is logged only at DEBUG level and only in development environments. Production logs scrub PII via a centralised serialiser.

### 21.2 Error envelope

All API errors share one envelope:

```
{
  "code": "STABLE_ERROR_CODE",
  "message": "Human-readable, localised message",
  "details": [
    { "path": "body.email", "message": "Invalid email format" }
  ],
  "requestId": "req-uuid-for-support"
}
```

`code` is stable and used by clients for branching. `message` is localised per `Accept-Language`. `details` carries field-level validation errors when applicable.

### 21.3 Stable error codes (canonical inventory)

| Code                          | Meaning                                                                  |
| ----------------------------- | ------------------------------------------------------------------------ |
| `UNAUTHENTICATED`             | Missing or invalid token                                                 |
| `TOKEN_REVOKED`               | Token explicitly revoked                                                 |
| `TOKEN_EXPIRED`               | Token expired beyond refresh window                                      |
| `FORBIDDEN`                   | Authorised user lacks required role / action                             |
| `VALIDATION_FAILED`           | Body did not pass schema validation                                      |
| `NOT_FOUND`                   | Target resource does not exist                                           |
| `CONFLICT`                    | State precondition failed (e.g., enrollment already exists)              |
| `BATCH_CLOSED`                | Requested batch is past its `intakeEnd`                                  |
| `SEMESTER_DISABLED`           | Requested semester is past `endDate` and caller was not enrolled in time |
| `LAST_SUPER_ADMIN`            | Cannot demote the only Super Admin                                       |
| `SELF_APPROVAL_FORBIDDEN`     | Admin cannot approve their own role-change request                       |
| `DUPLICATE_DATE`              | Soft conflict: a report already exists for this cell on this date        |
| `RATE_LIMITED`                | Caller exceeded rate limit                                               |
| `INTERNAL`                    | Catch-all for unexpected errors                                          |

### 21.4 Date and time

- All timestamps in Firestore are stored as Firestore Timestamps (UTC).
- All timestamps in API responses are serialised as ISO 8601 with `Z` suffix.
- Clients format dates and times for display using the user's `preferredLanguage` and the device's timezone.
- The TCCR organisation's primary timezone is Asia/Colombo (UTC+05:30). Scheduled job times in this document are in SLT.

### 21.5 Configuration management

| Type of config             | Storage                                          | Updated by                                 |
| -------------------------- | ------------------------------------------------ | ------------------------------------------ |
| Build-time env             | `.env.{dev,staging,prod}` baked into builds      | DevOps via CI                              |
| Runtime feature flags      | Firestore `/system/feature_flags`                | Super Admin via the settings UI            |
| Locale resource bundles    | `packages/shared/i18n/*`                         | Engineering via PR                         |
| Notification templates     | Same as above                                    | Engineering via PR (Super Admin requests)  |

---

## 22. Security Architecture

### 22.1 Threat model summary

| Threat                                            | Likelihood | Impact | Mitigation                                                                                              |
| ------------------------------------------------- | ---------- | ------ | ------------------------------------------------------------------------------------------------------- |
| Direct Firestore writes bypassing API             | Low        | High   | Security Rules independent of API; clients never use Firestore client SDK for writes                    |
| Brute-force on Email + Password                   | Medium     | Medium | Rate limit + 5-failure lockout (FR-AUTH-009)                                                            |
| Token theft (lost device)                         | Low        | High   | Short-lived ID tokens; refresh-token revocation on logout; per-device FCM tokens                        |
| Cell-report fraud / accidental duplication        | Medium     | Medium | Soft per-cell-per-date check; void-and-resubmit workflow; audit_log                                     |
| Localisation injection (template variable abuse)  | Low        | Low    | CI key-parity; server-side rendering only; variables are escaped                                        |
| Privilege escalation via roles[] tampering        | Low        | High   | Two-layer enforcement (API + Security Rules); audit_log on every roles change; transactional protections|
| Image attachment abuse                            | Low        | Medium | Server-side MIME + size validation; admin moderation; report-content flow                               |
| Audit-log tampering                               | Low        | High   | Append-only enforced in API and in Security Rules; cold storage archival                                |

### 22.2 Authentication summary

- Firebase Authentication is the identity provider for all three sign-in methods.
- Firebase issues ID tokens; the API validates every request's token via Admin SDK.
- Custom claims carry `roles[]` and `preferredLanguage`, kept in sync by the claim-sync job.
- OAuth tokens from Google and Apple are exchanged once and discarded; the system never persists third-party tokens (NFR-SEC-006).

### 22.3 Authorisation summary

- RBAC matrix (§7.6) is the single source of truth.
- Enforced in the API tier's `authorize` middleware.
- Mirrored in Firestore Security Rules as defence in depth.
- Special rules: last-Super-Admin, self-approval, cell-report authorship, archive-not-delete.

### 22.4 Firestore Security Rules — per-collection summary

The rule text lives in `infra/firestore.rules`. Per-collection intent:

| Collection                | Read                                                       | Write                                                                       |
| ------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------- |
| `users/{uid}`             | Self, any Admin / Super Admin                              | Self updates profile fields; Admin/S.Admin updates `roles[]` with constraints |
| `role_requests/{id}`      | Requester, Admin, Super Admin                              | Create by Member with self as `requesterUid`; status transitions by Admin/S.Admin only |
| `courses/*`               | Any authenticated                                          | Admin / Super Admin only                                                    |
| `enrollments/{id}`        | Owner, Admin, Super Admin                                  | Owner creates (status='pending'); status writes by Admin/S.Admin only       |
| `cell_groups/{id}`        | listed member, leaderUid, g12LeaderUid, Admin, Super Admin | Leader (own cell), G12 (network cell), Admin, Super Admin                   |
| `cell_reports/*`          | Parent cell's reader set                                   | Create by cell's Leader / G12 / Super Admin; update only of `voided` field  |
| `analytics_snapshots/*`   | Per scope: leader (self), g12 (self), org (Admin / S.Admin)| Snapshot job's service account only                                         |
| `audit_log/*`             | Admin, Super Admin                                         | Append by API service account only; never update or delete                  |
| `notifications/{id}`      | Recipient                                                  | API service account creates; recipient updates `readAt`                     |

### 22.5 Data protection

- TLS 1.2+ on every wire (NFR-SEC-002).
- Firebase Auth manages credential hashing (NFR-SEC-003).
- Firestore at-rest encryption: Google-managed keys.
- Sensitive PII fields (date of birth, phone) are accessible only to the user themselves and to Admin / Super Admin.
- Pastoral notes in cell reports are accessible only to the cell's reader set; they are not surfaced in cross-cell analytics.

### 22.6 Audit posture

- Every state-changing API call writes an `audit_log` entry.
- The log is append-only at every layer (API code, Security Rules, Cloud IAM on the underlying bucket).
- Admin and Super Admin can read per-user filtered views; Super Admin can read the unfiltered log.

### 22.7 Privacy & PDPA compliance

The platform processes personal data of Sri Lankan citizens and must comply with the Sri Lanka Personal Data Protection Act (PDPA). Specific commitments:

- **Lawful basis.** Members give consent at registration.
- **Right to access.** A user can export their full profile data via a Profile screen action (Pro-feature, planned post-V2 but specified here so it is designed in).
- **Right to erasure.** A user may request account deletion; Super Admin performs `status='deactivated'` immediately (soft) and a 30-day hard-delete job runs unless the user reactivates.
- **Data minimisation.** No optional fields are collected unless they serve a stated function.
- **Cross-border.** Firestore data resides in the chosen Firebase region (asia-south1 is the default for Sri Lankan deployments). Cross-border transfers happen only for Cloud Logging metadata.

---

## 23. Migration & Refactor Plan — CMP → Bible School Module

This section defines how the V1 Course Management Portal codebase and data are evolved into the TCCR Bible School module. The migration is staged and reversible at every step.

### 23.1 Migration philosophy

- **No big bang.** The transition runs over a deprecation window so that V1 clients continue to function during rollout.
- **Forward-only data.** All V1 data is preserved; no destructive migration is run until V2 acceptance is signed off.
- **Additive first.** New collections (`role_requests`, `batches`, `cell_groups`, `cell_reports`, `analytics_snapshots`) are introduced alongside V1 collections.
- **Schema deltas are applied per-document with idempotent migration jobs**, never as a single SQL-like bulk update.

### 23.2 Data migration workstreams

| ID    | Source state (V1)                              | Target state (V2)                                          | Strategy                                                                                                                 |
| ----- | ---------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| DM-01 | `users.role` (scalar)                          | `users.roles[]` (array)                                    | Migration job reads scalar `role`, writes equivalent single-element `roles` array, retains old field for one release cycle, removes after V2 GA. |
| DM-02 | `users.status='pending_approval'`              | `users.status='active'` AND a pending `role_requests` record | Migration job converts each pending V1 user into an active Member, and creates a `role_requests` document with the original course they applied for (mapped to that course's first open Batch). |
| DM-03 | `users.status='approved'` (V1 "Student")       | `users.status='active'` AND `users.roles=['student']`      | Migration job sets the status and roles values; existing V1 enrollment is updated to reference a default Batch.          |
| DM-04 | Courses without Batches                        | Each existing Course gains a default "Legacy Cohort" Batch  | Migration job creates a Batch under each Course with `intakeStart` = course `createdAt`, `intakeEnd` = `createdAt + 365 days`, `state = 'closed'`. |
| DM-05 | Existing enrollments with no `batchId`         | Enrollments with `batchId` pointing at the Legacy Cohort   | Migration job populates `batchId` field on every enrollment.                                                              |
| DM-06 | Semesters without `openDate` / `endDate`       | Semesters with explicit timeline                           | Migration job sets `openDate` = course `createdAt`, `endDate` = `openDate + (number * 90 days)`; admins review and adjust. |
| DM-07 | No `providers[]` on users                      | `providers=['password']` for V1 users                      | Migration job populates this single-value array for all existing users.                                                  |
| DM-08 | No `preferredLanguage`                         | `preferredLanguage='en'` default                           | Migration job sets a default; users can change at any time.                                                              |
| DM-09 | Notifications have no `localeRendered`         | `localeRendered='en'` for legacy notifications              | Migration job back-fills the field.                                                                                       |

All migration jobs are idempotent and re-runnable, gated by a feature flag, and produce a per-document report (`/migration_reports/{jobId}`) listing successes, skips and failures.

### 23.3 Code migration workstreams

| ID    | V1 codebase touchpoint                                   | V2 outcome                                                                                |
| ----- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| CM-01 | Three role-specific mobile navigators                     | Single unified mobile navigator with conditional tab inclusion driven by `roles[]`.        |
| CM-02 | `authStore.role` (scalar)                                 | `authStore.roles[]` and helper `hasRole(roleName)`.                                       |
| CM-03 | `pending_approval` UI states                              | Removed. Every authenticated user is a Member at minimum.                                  |
| CM-04 | `/api/v1/auth/register` returning pending status          | Returns active Member with `roles=['member']`; clients update success path accordingly.    |
| CM-05 | Course → Semester direct hierarchy in navigation          | Course → Batch → Enrollment for joining; Course → Semester → Subject for content.         |
| CM-06 | Admin web routes calling V1-only endpoints                | Routes call new V2 endpoints; deprecated routes are removed in the same release.           |
| CM-07 | Profile editing offline queue                             | Retained; extended with cell-report draft queue.                                          |

### 23.4 API path deprecation timeline

The API supports both V1 and V2 contracts simultaneously during the deprecation window. The window is 90 days from V2 GA.

| Phase          | Duration       | API behaviour                                                                                                       |
| -------------- | -------------- | ------------------------------------------------------------------------------------------------------------------- |
| Co-existence   | Day 0 – Day 60 | All V1 endpoints continue to function. New V2 endpoints are also available. V1 endpoints emit a `Sunset` header.    |
| Soft warning   | Day 60 – Day 90 | V1 endpoints respond with a `Deprecation: true` header and a structured warning in the response envelope.           |
| Removal        | Day 90+        | Removed V1 endpoints respond with `410 Gone` and a remediation URL.                                                  |

The deprecation policy is published in the developer documentation and announced 30 days before each phase transition.

### 23.5 Cutover sequence (production)

1. **T-7 days.** Migration jobs run in dry-run mode against production data; reports reviewed.
2. **T-3 days.** V2 backend is deployed with feature flags disabled. Smoke-tested against the V1 dataset.
3. **T-0.** Maintenance window (≤ 30 minutes). Migration jobs run live. New writes are paused; reads continue.
4. **T+0.** Feature flags enabled. V2 endpoints become live. V1 endpoints continue to serve.
5. **T+1 day.** Validation suite runs: counts of users, courses, enrollments match pre/post. Reconciliation report archived.
6. **Day 60.** Soft-warning phase begins.
7. **Day 90.** V1 endpoints removed.

### 23.6 Roll-back plan

- **0–60 minutes after cutover.** Disable feature flags; V2 endpoints stop accepting writes. Investigate.
- **0–24 hours after cutover.** Restore Firestore from the pre-cutover backup. Re-enable V1 stack.
- **>24 hours.** Forward-fix: identify defective migration, run a corrective job. Roll-back beyond this point is not supported because V2 writes will have accumulated.

### 23.7 Client migration

- **Mobile.** V2 mobile app is released to the stores ahead of V2 GA, set to call `/api/v1` (both V1 and V2 endpoints exist). Forced upgrade is enforced from Day 60 via a minimum-version check at startup.
- **Admin web.** Deployed atomically with V2 backend; no version coexistence is necessary because admin users are managed.

---

## 24. Deployment, Environments & DevOps

### 24.1 Environments

Three environments are maintained:

| Environment | Purpose                                          | Firebase project        | Data            | Access                                |
| ----------- | ------------------------------------------------ | ----------------------- | --------------- | ------------------------------------- |
| Development | Day-to-day developer work                        | `tccr-dev`              | Synthetic       | Engineering team                      |
| Staging     | Pre-release verification and load tests          | `tccr-staging`          | Production-like (anonymised)| Engineering + QA      |
| Production  | Live tenant deployment                            | `tccr-prod`             | Real            | Operations only; engineers via break-glass |

Each environment has its own isolated Firestore database, Auth tenant, Cloud Storage bucket, FCM project and Cloud Run services. Cross-environment writes are forbidden by IAM.

### 24.2 Infrastructure as code

All cloud-side infrastructure is declared in `/infra` using Terraform. The Terraform modules cover:

- Cloud Run services (API, jobs).
- Firestore composite indexes.
- Firestore Security Rules.
- Cloud Storage buckets and IAM policies.
- Firebase Auth provider configuration.
- FCM and APNs setup.
- Cloud Scheduler jobs.
- Cloud Logging sinks and Error Reporting alert policies.
- IAM service accounts.

Terraform state is stored in a Cloud Storage bucket with state locking. Manual cloud-console changes are forbidden by policy and detected by a nightly drift-detection job.

### 24.3 Monorepo build topology

The monorepo uses a single package manager (pnpm) and a workspace-aware task runner (Turborepo) so that only the touched apps and their dependents rebuild.

- `packages/shared` is built first; everything depends on it.
- `services/api` and `services/jobs` build in parallel; both depend on `packages/shared`.
- `apps/admin-web` depends on `packages/shared`.
- `apps/mobile` depends on `packages/shared` (subset — type definitions and i18n only; no Node modules).

### 24.4 CI/CD pipelines

CI/CD runs on GitHub Actions. Each push triggers a pipeline that is monorepo-aware: only the affected packages run their build, test and deploy stages.

| Stage          | Triggers on every push    | Triggers on `main`      | Triggers on `release/*`              |
| -------------- | ------------------------- | ----------------------- | ------------------------------------ |
| Lint           | Yes                       | Yes                     | Yes                                  |
| Type check     | Yes                       | Yes                     | Yes                                  |
| Unit tests     | Yes                       | Yes                     | Yes                                  |
| Integration tests (against Firebase emulators) | Yes | Yes | Yes                            |
| E2E tests (Playwright web, Detox mobile)       | No (manual) | Yes (gating)| Yes (gating)                   |
| Build artefacts| No                        | Yes (deploys to staging)| Yes (deploys to prod after approval) |
| Deploy         | No                        | Staging (auto)          | Production (manual approval)         |

Deployments require a second-person approval for production. Mobile builds are signed and uploaded to TestFlight and the Play Console internal track on every staging deploy.

### 24.5 Cloud Run deployment

- **Region.** `asia-south1` (Mumbai), the nearest region to Sri Lanka with full Firebase services.
- **Concurrency.** 80 requests per instance.
- **Min instances.** 1 in production (eliminates cold-start for typical hours); 0 in staging.
- **Max instances.** 50; scaled by request count and CPU.
- **Strategy.** Blue-green via Cloud Run revisions. Traffic is split 0% → 5% → 50% → 100% over 30 minutes for production releases.
- **Rollback.** Single-click revision rollback if the canary phase shows elevated error rates.

### 24.6 Secrets management

Secrets are stored in Google Secret Manager and injected as environment variables at Cloud Run startup. Categories:

- Firebase service-account JSON.
- Email-provider API key (SES or SendGrid).
- FCM server key.
- Apple Sign-In private key.
- Google OAuth client secret.

Secrets are rotated every 90 days for high-value credentials, every 12 months for low-value ones, with automation in Terraform.

### 24.7 Mobile release management

- iOS and Android binaries are published from the same Git tag.
- Versioning follows semver: `MAJOR.MINOR.PATCH` with build numbers monotonically increasing per platform.
- Force-upgrade is enforced by checking the response of a `GET /api/v1/clients/version-check` endpoint at app startup. Below the minimum supported version, the app shows a non-dismissible upgrade prompt.

### 24.8 Disaster recovery

- **Firestore.** Daily exports to a Cloud Storage bucket with 30-day retention; weekly to a 12-month retention bucket. RPO ≤ 1 hour via Firestore's PITR feature.
- **Cloud Storage.** Object versioning enabled with 30-day retention on deleted versions.
- **Configuration.** Terraform state is the source of truth; full recreation of the environment is documented and rehearsed quarterly.
- **RTO.** 30 minutes for API tier; 4 hours for full Firestore restore from export.

---

## 25. Testing Strategy

### 25.1 Test pyramid

The platform follows a conventional test pyramid: many fast unit tests, fewer integration tests, and a small number of end-to-end tests focused on the highest-value journeys.

| Tier             | Volume    | Surface                                              | Tooling                                         |
| ---------------- | --------- | ---------------------------------------------------- | ----------------------------------------------- |
| Unit             | Many       | Pure functions, reducers, validators, repositories  | Vitest (API, web, shared), Jest (mobile)        |
| Integration      | Moderate   | API routes, Firestore reads/writes, security rules  | Vitest + Supertest + Firebase Emulator Suite    |
| Component        | Many        | Web/mobile UI components in isolation               | React Testing Library, React Native Testing Library |
| E2E              | Few        | High-value user journeys                            | Playwright (web), Detox (mobile)                |
| Manual / Exploratory | As needed | UX, accessibility, content review                   | Engineering + QA                                |

### 25.2 Coverage targets

- **Backend code.** ≥ 80% line coverage on `services/api/src/domain/**` (domain modules); ≥ 60% on infrastructure code (adapters, repositories).
- **Shared packages.** ≥ 90% line coverage on `packages/shared` because it is reused everywhere.
- **Web admin.** ≥ 70% line coverage on reducers and selectors; ≥ 50% on components.
- **Mobile.** ≥ 70% line coverage on stores; ≥ 50% on screens.

The single threshold reported externally (per NFR-MNT-001) is ≥ 70% application-tier line coverage on the main branch.

### 25.3 Specific test suites

**Authentication & authorisation.**

- Every endpoint has a positive test (right role passes) and a negative test (each other role is rejected with 403).
- The RBAC matrix is encoded as a parameterised test that loops through every (role, endpoint) cell.
- Last-Super-Admin protection has dedicated tests.
- Self-approval protection has dedicated tests.

**Member → Student transition.**

- Atomic transaction is tested with a forced-failure injection between the two writes; the test asserts that neither write persists.
- Concurrent approve / reject attempts on the same `role_request` are tested; only one succeeds, the other yields a stable error code.

**Semester open/end.**

- Boundary tests at 00:00 and 23:59 in Asia/Colombo time on the open and end dates.
- Disabled semester returns 403 with `SEMESTER_DISABLED` for non-enrolled access; returns the lesson for enrolled access (per requirement).

**Cell report submission.**

- Field-level validation tests on every required field.
- Offline draft survival across app restart.
- Duplicate-detection soft warning.
- Void-and-resubmit preserves the original document with `voided=true`.

**Analytics.**

- Snapshot job is tested with synthetic input data and asserted to produce the documented metrics.
- The dashboard endpoints query only snapshots (no raw `cell_reports` scan) — verified with a Firestore trace.

**Firestore Security Rules.**

- Tested with the `@firebase/rules-unit-testing` library. Every collection has a test that asserts read/write are allowed for in-scope roles and rejected for out-of-scope roles, including unauthenticated access.

**Localisation.**

- CI key-parity check fails the build if any key is present in one locale and absent in another.
- Server-rendered notifications are tested in all three languages.

### 25.4 Test data

- A canonical fixture set lives in `packages/shared/fixtures` and is used by every test surface.
- Personal data in fixtures is synthetic.
- Staging is seeded weekly from a sanitised, anonymised dump of production.

### 25.5 Performance testing

- Load tests run nightly against staging using k6.
- Targets verify NFR-PER-001 and NFR-PER-002 hold at the documented load.
- Analytics dashboard render is tested under cold-snapshot and warm-snapshot conditions.

### 25.6 Security testing

- Static analysis (eslint-plugin-security, Semgrep) runs in CI.
- Dependency scanning runs in CI (Renovate + GitHub Dependabot).
- A penetration test is commissioned before V2 GA and annually thereafter.
- A bug bounty programme is planned for post-GA.

### 25.7 Accessibility testing

- Web admin uses `@axe-core/playwright` in E2E tests; the build fails on any new WCAG 2.1 AA violation.
- Mobile uses screen-reader walk-throughs in QA cycles.

---

## 26. Risk Register & Mitigations

The risk register identifies the principal risks to TCCR V2 delivery and operation, with their architectural mitigations. SRS risks R-01 through R-12 are reflected here, recast through the blueprint's design lens.

| ID    | Risk                                                                       | Impact | Likelihood | Architectural mitigation                                                                                                                                              |
| ----- | -------------------------------------------------------------------------- | ------ | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R-01  | Approval bottleneck — admins fall behind on role / enrollment requests     | High   | Medium     | In-app pending-request queue with SLA indicator; reminder notifications at 24h and 72h; bulk-approve action; multiple admins encouraged.                              |
| R-02  | Cell-report data quality — leaders fill reports inconsistently             | Medium | High       | Required-field enforcement at API layer; cell-type defaults from parent cell; per-cell-per-date soft duplicate detection; void-and-resubmit; field-level help text. |
| R-03  | Localisation drift — Sinhala/Tamil bundles fall behind English             | Medium | Medium     | CI key-parity check fails the build on missing keys; English fallback at render time so the UI is never blank; quarterly translation review process.                  |
| R-04  | Federated sign-in disruption — outage at Google or Apple blocks logins     | High   | Low        | Email/password retained as primary fallback; if Google/Apple endpoints fail, sign-in screen shows a banner directing to email/password; status page communication.    |
| R-05  | Mobile offline data loss — cell reports drafted offline are lost on uninstall | Medium | Low      | Queue stored in encrypted MMKV; retry up to 24h; pre-uninstall warning when queue is non-empty; export-queue action in profile (safety valve).                         |
| R-06  | Firestore index gaps — new query patterns hit unindexed reads, slowing dashboards | Medium | Medium | Composite indexes declared in `infra/firestore.indexes.json`; performance test in CI flags any query that exceeds the latency budget on staging.                  |
| R-07  | Privilege escalation — flawed RBAC change grants over-broad access         | High   | Low        | Two-layer enforcement (API + Security Rules); RBAC matrix as single source of truth; parameterised regression test loops every role × endpoint cell.                  |
| R-08  | Audit-log volume — high write rate floods `audit_log`                      | Low    | Medium     | Read-only jobs excluded from audit writes; partition strategy by month; cold-storage archival after 24 months; alarms on write rate beyond baseline.                  |
| R-09  | Notification fatigue — members opt out broadly, missing critical updates    | Medium | Medium     | Two categories — essential (cannot opt out) and informational (per-channel opt-out); sensible defaults; in-app banner for essential notifications.                    |
| R-10  | Single-region availability — regional Firebase outage takes TCCR down       | High   | Low        | Multi-region Firestore configuration; documented failover runbook; status page communication plan; client-side graceful degradation.                                  |
| R-11  | Schema-evolution debt — additive Firestore fields accumulate without cleanup | Low    | High       | Quarterly schema review; deprecation labels in shared types; migration jobs scheduled in deprecation cadence.                                                          |
| R-12  | Image attachment abuse — uploads of inappropriate or oversized images       | Medium | Low        | Server-side MIME and size validation before signed URL is honoured; admin moderation flow; report-content action visible to all viewers.                              |
| R-13  | Counter drift — denormalised counters (memberCount, reportCount) drift from reality | Low | Medium  | Counters maintained in Firestore transactions on every write; nightly reconciliation job recomputes from authoritative collection and corrects drift.                  |
| R-14  | Custom-claim staleness — `roles[]` mutates but token still carries old claims | Medium | Medium   | Claim-sync job updates Auth claims within a minute of `users.roles[]` change; client forces ID token refresh on receiving a `STALE_CLAIM` server-side error.          |
| R-15  | Monorepo CI blast radius — a change to `packages/shared` triggers full pipeline | Low | High        | Turborepo with explicit task dependencies and remote caching so unchanged downstreams skip; selective workflows for documentation-only changes.                       |
| R-16  | PDPA compliance gap — personal data persists past required retention        | Medium | Medium     | Documented retention policy with automated enforcement (Cloud Scheduler jobs); user-initiated erasure path; audit-log records every erasure.                          |

Risks are reviewed quarterly. New risks identified during operation are added to the same table with `discoveredAt` and `lastReviewedAt` annotations.

---

## 27. SRS Traceability Matrix

Every functional and non-functional requirement in the SRS maps to one or more blueprint sections. This matrix is the contract between SRS and blueprint: a requirement without a blueprint home is a hole in the design; a blueprint section without an SRS anchor is overengineering.

### 27.1 Functional requirements

| SRS ID            | Requirement summary                                                | Blueprint section(s)                                  |
| ----------------- | ------------------------------------------------------------------ | ----------------------------------------------------- |
| FR-AUTH-001       | Register creates Member, active immediately                        | §7.2, §7.4, §8.1, §16.4                                |
| FR-AUTH-002       | Sign in with email and password                                    | §7.1, §16.4                                           |
| FR-AUTH-003       | Google sign-in / register                                          | §7.1, §16.4                                           |
| FR-AUTH-004       | Apple sign-in / register                                           | §7.1, §16.4                                           |
| FR-AUTH-005       | Email verification before non-Member roles                          | §7.4, §8.1                                            |
| FR-AUTH-006       | Password reset via email link                                       | §7.1, §15.1                                           |
| FR-AUTH-007       | Password policy ≥ 8 chars, letter+number                            | §7.1, §16.4                                           |
| FR-AUTH-008       | Auto sign-out on web after 30 min; mobile session retained          | §17.4                                                 |
| FR-AUTH-009       | Account lock after 5 failed attempts                                | §7.1, §18.5                                           |
| FR-AUTH-010       | Link/unlink Google and Apple on profile                             | §16.4                                                 |
| FR-SADM-001       | Create, edit, deactivate Admins                                     | §7.5, §17.3                                           |
| FR-SADM-002       | Approve/reject student-role + enrollment in single action           | §7.4, §8.5                                            |
| FR-SADM-003       | Promote Member to Leader / G12                                      | §7.4, §17.3                                           |
| FR-SADM-004       | Demote (except last Super Admin)                                    | §7.6, §22.3                                           |
| FR-SADM-005       | View per-user audit log                                              | §14, §15.1                                            |
| FR-SADM-006       | Has every lower-role privilege                                       | §7.5, §7.6                                            |
| FR-SADM-007       | Configure system-wide settings                                       | §17.3                                                 |
| FR-ADM-001        | View, search, filter all users                                       | §15.1, §17.3                                          |
| FR-ADM-002        | Approve/reject student-role + enrollment                            | §7.4, §8.5                                            |
| FR-ADM-003        | Promote Member to Leader / G12 (off-system request)                  | §7.4, §17.3                                           |
| FR-ADM-004        | Manage Course / Batch / Semester / Subject                          | §8.6, §15.1                                           |
| FR-ADM-005        | View per-user audit log                                              | §14                                                   |
| FR-ADM-006        | Upload Subject attachments and images                               | §6.3, §15.1                                           |
| FR-ADM-007        | Broadcast notifications                                              | §12.3                                                 |
| FR-ADM-008        | Cannot approve own role-change requests                              | §7.6 (special protection 2)                            |
| FR-MEM-001        | Home with module entry points                                        | §16.4                                                 |
| FR-MEM-002        | Browse public catalogue with Batches                                 | §8, §15.1                                             |
| FR-MEM-003        | Submit student-role request with Course + Batch                     | §8.4, §15.1                                           |
| FR-MEM-004        | View status of own role requests                                     | §8.4, §16.4                                           |
| FR-MEM-005        | Edit own profile                                                     | §16.4, §20                                            |
| FR-MEM-006        | View own Cell Groups and past reports (read-only)                   | §9.4, §10                                             |
| FR-MEM-007        | Cannot fill reports, create cells, enroll directly                  | §7.6, §22                                             |
| FR-STU-001        | Dashboard lists enrolled Courses with current Batch / Semester      | §8.6, §16.4                                           |
| FR-STU-002        | View Subject lessons with YouTube + attachments                     | §8.6, §16.4                                           |
| FR-STU-003        | Per-Subject completion status                                        | §6.3 (progress)                                       |
| FR-STU-004        | Submit additional enrollments (post-role)                            | §8.5                                                  |
| FR-STU-005        | Blocked from disabled-semester content unless pre-enrolled          | §8.6 (semester open/end)                              |
| FR-STU-006        | Has every Member privilege                                           | §7.5, §7.6                                            |
| FR-LDR-001        | Create Cell Group                                                    | §9.4, §16.4                                           |
| FR-LDR-002        | Add/remove members of own cell                                        | §9.4                                                  |
| FR-LDR-003        | Fill and submit Cell Report                                          | §10, §16.4                                            |
| FR-LDR-004        | View past Cell Reports of own cells                                  | §10                                                   |
| FR-LDR-005        | View Leader-scoped analytics                                          | §11                                                   |
| FR-LDR-006        | Has every Member privilege                                           | §7.5                                                  |
| FR-G12-001        | Create cells of any type                                              | §9.4                                                  |
| FR-G12-002        | Fill reports for network cells                                        | §10                                                   |
| FR-G12-003        | Promote Leader to G12                                                 | §7.4, §17.3                                           |
| FR-G12-004        | View G12-scoped analytics                                              | §11                                                   |
| FR-G12-005        | Has every Leader privilege                                           | §7.5                                                  |
| FR-CRS-001        | Create / edit / archive Courses                                       | §8.6                                                  |
| FR-CRS-002        | Create Batches under a Course (NEW V2)                                | §6.3, §8.6                                            |
| FR-CRS-003        | Semester with openDate, endDate                                       | §6.3, §8.6                                            |
| FR-CRS-004        | Semester auto-disable after endDate                                   | §8.6, §19                                             |
| FR-CRS-005        | Subjects with attachments + image URLs                                | §6.3, §8.6                                            |
| FR-CRS-006        | Lesson carries title, description, youtubeVideoId, attachments       | §6.3, §8.6                                            |
| FR-CRS-007        | List endpoints with query filters                                    | §15.1                                                 |
| FR-CRS-008        | No deletion of in-use entities; archive only                          | §8.6, §22                                             |
| FR-ENR-001        | Member submits enrollment naming Course + open future Batch         | §8.5                                                  |
| FR-ENR-002        | Admin / Super Admin approval required for content access              | §8.5                                                  |
| FR-ENR-003        | First-time approval: add 'student' role + create enrollment atomically | §8.5                                                |
| FR-ENR-004        | Reject if Batch intake closed at review time                          | §8.5, §8.6                                            |
| FR-ENR-005        | Notify requestor by in-app + email on decision                        | §12.3                                                 |
| FR-ENR-006        | No simultaneous active enrollments in same Course                     | §8.5                                                  |
| FR-LRN-001        | YouTube IFrame player streams lesson video                            | §16.4                                                 |
| FR-LRN-002        | Download Subject attachments                                          | §16.4                                                 |
| FR-LRN-003        | Record Subject 'in-progress' / 'completed'                            | §6.3 (progress)                                       |
| FR-LRN-004        | Show % completed Subjects per Semester                                | §16.4                                                 |
| FR-LRN-005        | Prevent access after Semester endDate unless pre-enrolled             | §8.6                                                  |
| FR-CG-001         | Cell Group fields (name, type, area, leader, g12, members, counts, state) | §6.3, §9                                          |
| FR-CG-002         | Leader CRUD on own cells                                              | §9.4                                                  |
| FR-CG-003         | G12 CRUD on network cells                                             | §9.4                                                  |
| FR-CG-004         | Add/remove cell members by Leader or G12                              | §9.4                                                  |
| FR-CG-005         | Member sees cells they belong to                                       | §9.4                                                  |
| FR-CG-006         | Cell list query filters                                                | §9, §15.1                                             |
| FR-CG-007         | memberCount, reportCount maintained atomically                          | §9.4                                                  |
| FR-CR-001         | Only Leader / G12 of cell (or Super Admin) can file report             | §10                                                   |
| FR-CR-002         | 'Filled by' pre-fills with submitter's display name                    | §10                                                   |
| FR-CR-003         | Date picker defaults to today                                          | §10                                                   |
| FR-CR-004         | Did-meet question with conditional flow                                | §10                                                   |
| FR-CR-005         | Leader-present question with substitute name                            | §10                                                   |
| FR-CR-006         | Capture location, time, language                                       | §10                                                   |
| FR-CR-007         | Subject discussed (Sunday Sermon or Other + free text)                  | §10                                                   |
| FR-CR-008         | Record cell type, default from parent cell                              | §10                                                   |
| FR-CR-009         | Selectable G12 from roster + free-text fallback                         | §10                                                   |
| FR-CR-010         | Attendance pre-populated; add ad-hoc names                              | §10                                                   |
| FR-CR-011         | Absentee contact yes/no + note                                          | §10                                                   |
| FR-CR-012         | Capture visitor and children counts                                    | §10                                                   |
| FR-CR-013         | Satisfaction 1-5 + additional info                                      | §10                                                   |
| FR-CR-014         | Reports immutable; void-and-resubmit                                    | §10                                                   |
| FR-CR-015         | Mobile-optimised; survive rotation and short disconnections              | §10, §20                                              |
| FR-ANL-001        | Leader dashboard (own cells)                                            | §11                                                   |
| FR-ANL-002        | G12 dashboard (network) + participation per leader                      | §11                                                   |
| FR-ANL-003        | Admin dashboard (org-wide) with cell type and area filters              | §11                                                   |
| FR-ANL-004        | Pre-aggregated weekly + monthly snapshots                               | §11, §19                                              |
| FR-ANL-005        | CSV export of chart data                                                 | §11                                                   |
| FR-NOT-001        | Localised in-app + email + push                                          | §12.3                                                 |
| FR-NOT-002        | Notify on role / enrollment decision                                    | §12.3                                                 |
| FR-NOT-003        | Notify on Subject / Semester update                                     | §12.3                                                 |
| FR-NOT-004        | Notify cell members when report filed                                   | §12.3                                                 |
| FR-NOT-005        | Notify on Leader / G12 appointment                                      | §12.3                                                 |
| FR-NOT-006        | Per-channel opt-out                                                      | §12.3                                                 |
| FR-I18N-001       | UI available in si, ta, en                                              | §13                                                   |
| FR-I18N-002       | Apply preferredLanguage to UI, notifications, email                     | §13                                                   |
| FR-I18N-003       | Change preferredLanguage from profile                                   | §13                                                   |
| FR-I18N-004       | Default to device locale, fall back to English                          | §13                                                   |
| FR-I18N-005       | Translation files version-controlled; CI key parity                     | §13, §25.3                                            |

### 27.2 Non-functional requirements

| SRS ID         | Requirement                                                  | Blueprint section(s)                                           |
| -------------- | ------------------------------------------------------------ | --------------------------------------------------------------- |
| NFR-PER-001    | 95% GETs < 800 ms at 50 RPS                                  | §11 (snapshots), §18.6, §25.5                                    |
| NFR-PER-002    | 95% writes < 1500 ms at 30 RPS                               | §18.6, §25.5                                                    |
| NFR-PER-003    | Analytics dashboards render < 2 s                             | §11, §19                                                        |
| NFR-PER-004    | Mobile cold-start ≤ 4 s on mid-range device                  | §16, §20                                                        |
| NFR-SCA-001    | Support ≥ 10 000 users without redesign                       | §4, §18                                                         |
| NFR-SCA-002    | 500 active cells, 100 000 reports/year                       | §11, §18                                                        |
| NFR-SCA-003    | Scale to zero idle; to 10× in 2 min                          | §24.5                                                           |
| NFR-AVA-001    | 99.5% monthly uptime                                          | §24, §18                                                        |
| NFR-AVA-002    | RPO ≤ 1 h                                                     | §24.8                                                           |
| NFR-AVA-003    | RTO ≤ 30 min for API tier                                    | §24.8                                                           |
| NFR-AVA-004    | Offline drafting + 24h retry                                  | §10, §20                                                        |
| NFR-SEC-001    | Firebase ID token required on every request                  | §7, §22                                                         |
| NFR-SEC-002    | TLS 1.2+                                                       | §22.5                                                           |
| NFR-SEC-003    | Password hashing via bcrypt-equivalent (Firebase)             | §22.5                                                           |
| NFR-SEC-004    | Firestore Security Rules enforce RBAC                         | §22.4                                                           |
| NFR-SEC-005    | Audit-log on every state change                                | §14                                                             |
| NFR-SEC-006    | Discard OAuth tokens after Firebase exchange                  | §22.2                                                           |
| NFR-USA-001    | WCAG 2.1 AA contrast ≥ 12 pt                                  | §25.7                                                           |
| NFR-USA-002    | 44 dp minimum touch targets                                    | §16, §25.7                                                      |
| NFR-USA-003    | Cell report completable in < 3 min                            | §10, §25.7                                                      |
| NFR-USA-004    | UI strings translated to si, ta, en at release                 | §13                                                             |
| NFR-MNT-001    | ≥ 70% line coverage on main                                    | §25.2                                                           |
| NFR-MNT-002    | Schema and indexes version-controlled                          | §24.2                                                           |
| NFR-MNT-003    | Shared linter and formatter                                    | §5 (monorepo), §24.3                                            |
| NFR-POR-001    | iOS 14+, Android 8+                                            | §16                                                             |
| NFR-POR-002    | Latest two majors of Chrome, Edge, Firefox, Safari            | §17                                                             |
| NFR-LOC-001    | si, ta, en full parity; scripts render correctly              | §13                                                             |
| NFR-LOC-002    | Date and number formats follow preferred language             | §13                                                             |

A blueprint section without an entry in this table indicates a design decision that exists for engineering reasons (modularity, testability, operability) rather than a direct SRS mandate; such decisions are still explicit in the Architectural Invariants (§4.3).

---

## 28. Glossary

The glossary captures the meaning of every term used in this blueprint, with cross-references where the term is defined in detail elsewhere. Terms inherited from V1 retain their V1 meaning unless explicitly marked.

| Term                     | Definition                                                                                                                                              |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Admin**                | TCCR role authorised to manage course content, approve role + enrollment requests, record off-system Leader / G12 promotions, and view per-user audit logs. See §7.5. |
| **Analytics snapshot**   | Pre-aggregated metrics document, keyed by scope (`leader:{uid}` / `g12:{uid}` / `org`) and `periodKey` (`YYYY-WW` or `YYYY-MM`), used to serve dashboards. See §11.2. |
| **API tier**             | The Node.js + Express service that owns business logic and authoritative state transitions. The single source of truth for the system. See §4.          |
| **Append-only**          | Property of a collection where documents can be created and read but never updated or deleted (technically: only one immutable field, `voided`, on the cell-report variant). |
| **Atomic Member → Student transition** | Single Firestore transaction that grants the `student` role, creates the enrollment, writes the audit entry and emits the notification, all-or-nothing. See §8.5. |
| **Audit log**            | Append-only Firestore collection (`audit_log`) recording every state-changing API call with actor, target, action, before/after. See §14.               |
| **Authorise middleware** | Express middleware that gates an endpoint by role or action key, evaluated against the request's `roles[]`. See §4.2.                                    |
| **Batch**                | An intake cohort of a Course with `intakeStart` and `intakeEnd` dates and a `state` of draft / open / closed. Members enroll into a Course by choosing one of its open Batches. Batches carry no curriculum. See §6.3, §8.2. |
| **Bible School**         | The refactored V1 Course Management Portal, now one of two top-level TCCR modules. See §8.                                                              |
| **Cell Group**           | A small-group community led by a Leader and overseen by a G12 Leader, with one of four types (`g12`, `care`, `children`, `outreach`). See §9.            |
| **Cell Report**          | A per-meeting record filed by a Leader (or G12 / Super Admin) capturing attendance, meeting metadata and satisfaction. Immutable once submitted. See §10. |
| **Claim sync job**       | Scheduled job that mirrors `users.roles[]` and `users.preferredLanguage` into Firebase Auth custom claims so tokens carry up-to-date authorisation context. See §19. |
| **CMP**                  | Course Management Portal — the V1 product; in V2 it is refactored as the Bible School module of TCCR. See §3.                                          |
| **Composite index**      | A Firestore index spanning multiple fields, required to support the system's filtered + sorted queries. Declared in `infra/firestore.indexes.json`. See §6.3, §6.4. |
| **Course**               | The top-level Bible School entity. Owns one or more Batches and one or more Semesters; Subjects live under Semesters and are shared across all Batches of the Course. See §6.3, §8. |
| **Custom claim**         | A Firebase Auth attribute attached to an ID token carrying the user's `roles[]` and `preferredLanguage`. Authoritative source for API authorisation. See §7.4. |
| **Defence in depth**     | The principle of enforcing the same policy at multiple layers so that a misconfiguration in one is caught by the other. In TCCR: API middleware (primary) + Firestore Security Rules (secondary). See §4.3, §22. |
| **Enrollment**           | A record linking a user to a specific Batch of a Course, with status `pending` / `active` / `completed` / `withdrawn` / `rejected`. See §6.3, §8.       |
| **FCM**                  | Firebase Cloud Messaging — the push-notification platform used by TCCR for mobile push. See §12.4.                                                       |
| **Federated sign-in**    | Authentication via a third-party identity provider (Google, Apple); TCCR exchanges the third-party token once for a Firebase session and discards it. See §7.1, §22.2. |
| **G12 Leader**           | TCCR role overseeing a network of Leaders. May create cells of any type, file reports for any cell in the network, promote a Leader to G12 (off-system, recorded in-system), and see network-wide analytics. See §7.5, §9. |
| **i18n**                 | Internationalisation. TCCR ships Sinhala (`si`), Tamil (`ta`) and English (`en`). See §13.                                                              |
| **Last-Super-Admin protection** | System invariant that the final remaining Super Admin cannot be demoted or deleted; tested explicitly. See §7.6.                                       |
| **Leader**               | TCCR role owning one or more Cell Groups; may add members, file Cell Reports and view leader-scope analytics. See §7.5, §9.                              |
| **Lesson**               | Atomic learning unit within a Subject — title, description, optional YouTube video ID, optional attachments. See §6.3, §8.                              |
| **Locale resolver**      | Middleware that resolves the request's display language from `Accept-Language` → user's `preferredLanguage` → default English. See §4.2, §13.            |
| **Member**               | Default TCCR role granted at registration. Members may view, request a Student role, edit their profile and view Cell Groups they belong to. See §7.5.    |
| **MMKV**                 | Mobile-side encrypted key-value store used by Zustand for persisted state and by the offline draft queue. See §16, §20.                                  |
| **Module (TCCR sense)**  | A top-level functional area of TCCR — Bible School, Cell Groups, Analytics, Notifications, Identity, Audit, Localisation. Each is a domain module of the API monolith. See §3, §4. |
| **Monorepo**             | Single Git repository housing all TCCR apps and services under `/apps`, `/services`, `/packages`, `/infra`. See §5.                                     |
| **Off-system promotion** | A role grant (Leader / G12 / Admin) authorised through a physical / pastoral channel and recorded in TCCR by a higher role; contrast with the in-system Member → Student request. See §7.4. |
| **Open enrollment window** | The interval between a Batch's `intakeStart` and `intakeEnd` during which Members may submit enrollment requests against that Batch. See §6.3, §8.5.   |
| **PDPA**                  | Sri Lanka Personal Data Protection Act, the data-protection regime that TCCR must comply with. See §22.7.                                              |
| **preferredLanguage**     | User profile field carrying one of `si` / `ta` / `en`. Drives UI rendering and notification template selection. See §13.                                  |
| **Repository (data sense)** | A thin module in the API tier that encapsulates Firestore reads and writes for one collection, providing a typed, intention-revealing interface to the domain layer. See §18. |
| **Role request**          | An in-system request from a Member to be granted the Student role and enroll into a chosen Course / Batch. See §8.4.                                    |
| **Role array (`roles[]`)** | Array of role strings on the `users` collection. Replaces V1's scalar `role`. Supports additive role accumulation (e.g. Student + Leader). See §6.3, §7. |
| **Scope (analytics sense)** | The aggregation key for an analytics snapshot — `leader:{uid}`, `g12:{uid}` or `org`. See §11.                                                          |
| **Semester**              | A timed sub-division of a Course's curriculum, bounded by `openDate` and `endDate`. After `endDate` the semester auto-disables for new access. See §6.3, §8. |
| **Semester sweep job**    | Daily scheduled job that flips Semesters whose `endDate` has passed into the `disabled` state. See §19.                                                  |
| **Snapshot job**          | Scheduled job that recomputes analytics snapshots for the active period. See §11, §19.                                                                  |
| **Soft delete / archive** | Marking a document as no longer active without removing it. TCCR uses archival universally for Courses, Batches, Semesters, Subjects and Cell Groups. See §22. |
| **SSE / WebSocket**       | Real-time communication channels. **TCCR does not use them in V2**; clients refetch on demand. Noted here to set expectations.                          |
| **Student**               | TCCR role granted to Members who have a Course enrollment approved. May access enrolled Course content. See §7.5, §8.                                  |
| **Sub-collection**        | A Firestore collection that lives under a parent document (e.g., `courses/{id}/batches`). Used for naturally hierarchical data. See §6.                |
| **Super Admin**           | TCCR's highest privilege role. May create / manage Admin accounts and configure system settings, on top of every Admin capability. See §7.5.            |
| **TanStack Query**        | Library for server-state caching and synchronisation, used on both mobile and web. See §16, §17.                                                        |
| **Tenant-aware repository helper** | A function that reads / writes Firestore via a path constructor that could in future prefix the tenant ID without invasive refactoring. Multi-tenancy readiness without multi-tenancy today. See §4.3 (invariant I9). |
| **Token-refresh handshake** | Client-side flow where, upon a `STALE_CLAIM` response from the API, the mobile / web client forces a Firebase ID token refresh and retries the request once. See §7.4. |
| **TypeScript shared package** | `/packages/shared` — types, schemas, i18n keys, fixtures consumed by every other package. See §5.                                                       |
| **Unified mobile navigator** | A single navigation graph in the mobile app, with tabs conditionally included based on the user's `roles[]`, instead of separate navigators per role. See §16.4. |
| **Void-and-resubmit**     | Cell-report correction workflow: the erroneous report is flagged `voided=true` and a new corrected report is submitted in its place; the original is preserved for audit. See §10.4. |
| **YouTube IFrame Player** | The embed used to render lesson videos. TCCR never hosts video bytes. See §16.4.                                                                       |
| **Zustand**               | Mobile-side state library used for client state (auth, UI). Server state lives in TanStack Query. See §16.                                              |

---

*End of TCCR System Blueprint v2.0.0.*
