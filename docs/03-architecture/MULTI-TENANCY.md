# Syncora — Multi-Tenancy Architecture

| | |
|---|---|
| **Repository path** | `docs/03-architecture/MULTI-TENANCY.md` |
| **Document status** | **DRAFT FOR ARCHITECTURE REVIEW — not approved.** Nothing in this document may be implemented until the approval gate in §27 is passed. |
| **Subject authority** | Tenant ownership, tenant isolation, cross-tenant boundaries |
| **Does not own** | Product scope, roles/permissions, data entities, schema conventions, API contracts (see §2.2) |

**Decision-status vocabulary used throughout**

| Label | Meaning |
|---|---|
| **CONFIRMED** | Explicitly established by existing documentation or an approved decision. Source is cited. |
| **RECOMMENDED** | Technically preferred by this document; awaiting approval. Not a requirement. |
| **OPEN** | Needs a product or architectural decision. No default may be silently assumed. |
| **BLOCKED** | Cannot be decided until another decision is made. |
| **DEFERRED** | Consciously postponed; must not be built now. |

---

## 1. Evidence Base and Verification Record

The new Syncora repository contains the monorepo foundation, the approved product references, and six architecture drafts. Implementation and approval status are recorded separately below.

| Source | Status | Used for |
|---|---|---|
| `SCOPE-AND-BOUNDARIES.md` | **Inspected** | Confirmed modules, exclusions, Super Admin/Institution Admin boundaries, billing-agnostic principle, architecture boundaries, open product decisions |
| `ROLE-PERMISSION-MATRIX.md` | **Inspected** | System roles, scope levels, institutional models, delegation, cross-institution rules, audit/retention expectations |
| [AUTH-AND-AUTHORIZATION.md](AUTH-AND-AUTHORIZATION.md) | **Draft** | Identity, session lifecycle and scoped access checks |
| [SYSTEM-ARCHITECTURE.md](SYSTEM-ARCHITECTURE.md) | **Draft** | Next.js and NestJS application boundaries, infrastructure and domain workflows |
| [DATA-MODEL.md](DATA-MODEL.md) | **Draft** | Logical entities, ownership and relationships. The examples in this document remain illustrative. |
| [SCHEMA-CONVENTIONS.md](SCHEMA-CONVENTIONS.md) | **Draft** | Physical identifiers, tenant constraints, indexes and migrations |
| [API-CONVENTIONS.md](API-CONVENTIONS.md) | **Draft** | REST routes, validation, error contracts and scoped responses |
| Prisma schema, migrations, auth code and infrastructure implementation | **Absent from this foundation** | Architecture drafts and decision records establish design status only |

Consequences:

1. Every statement about implementation in this document is a **design intent or recommendation**, never a description of existing code. No security control described here should be treated as already in place.
2. PostgreSQL and Prisma are confirmed. Supabase is a candidate managed PostgreSQL provider. Hosting is pending under D-06, and host-specific compatibility checks remain open under MT-D21.
3. Supabase Auth is **not** assumed. Authentication mechanics belong to `AUTH-AND-AUTHORIZATION.md`.

---

## 2. Purpose, Authority and Precedence

### 2.1 Purpose

Define precisely what a tenant is in Syncora, how every request is bound to exactly one validated tenant context, and how isolation is enforced and verified — so that engineers building different modules in parallel do not interpret tenant boundaries differently.

### 2.2 Document responsibility matrix

| Document | Owns | Relationship to this document |
|---|---|---|
| `SCOPE-AND-BOUNDARIES.md` | Product scope, confirmed modules, exclusions, product decisions | This document supports that scope and may not expand it |
| `ROLE-PERMISSION-MATRIX.md` | System roles, permissions, scope levels, designations, delegation | This document defines the *tenant boundary inside which* those rules operate; it does not redefine them |
| [AUTH-AND-AUTHORIZATION.md](AUTH-AND-AUTHORIZATION.md) | Authentication and authorization mechanics (tokens, sessions, guards) | Draft for review against the tenant-binding rules in §8–§10 |
| `MULTI-TENANCY.md` | Tenant ownership, isolation, cross-tenant boundaries | This document |
| [DATA-MODEL.md](DATA-MODEL.md) | Logical entities and ownership | Draft for review against the ownership classification in §6 |
| [SCHEMA-CONVENTIONS.md](SCHEMA-CONVENTIONS.md) | Physical naming and constraint conventions | Draft for review against the constraints in §13 |
| [SYSTEM-ARCHITECTURE.md](SYSTEM-ARCHITECTURE.md) | Application architecture and technology | Draft for review against the NestJS request lifecycle in §8.3 and the data boundary in §13 |
| [API-CONVENTIONS.md](API-CONVENTIONS.md) | API contracts and error conventions | Draft for review against the API isolation rules in §14 |

### 2.3 Conflict handling

If this document conflicts with another, the conflict is recorded in §26 with the exact statements, the implication, and the owner — it is **not** silently resolved. Product decisions in `SCOPE-AND-BOUNDARIES.md` take precedence over technical preferences here.

---

## 3. Governing Principle and Non-Goals

> **Every institutional tenant owns and controls its data within an explicitly defined organizational boundary. Every request operates within a validated tenant context. Organizational relationships never automatically grant cross-tenant access. Authorization is enforced independently of tenant membership, and no privileged platform role may bypass institutional data boundaries without an explicitly authorized, controlled, and auditable process.**

Every institution is an independently governed and isolated tenant **unless an explicitly approved architecture decision defines otherwise** (the only open question of that kind is affiliated colleges — §5.1).

### 3.1 Scope guard

AI is out of scope for this version — do not implement AI Assistant, AI Timetable Optimizer, LLM/RAG/agents/vector DB/AI-specific tables or endpoints. Design for structured data; do not build AI.

Tenant architecture here introduces no AI tables, endpoints, vector columns, embedding pipelines, or dormant AI infrastructure. It also introduces no billing, subscription, plan, or payment fields, and no plan-based authorization (CONFIRMED — `SCOPE-AND-BOUNDARIES.md`, *Architectural Boundaries → Billing & Commercial Model*). Notification delivery is described as **near-real-time**, never guaranteed real-time.

### 3.2 Explicit non-goals (unless separately approved)

- A separate application deployment per institution.
- Automatic cross-tenant user access or automatic sharing of institutional records.
- Automatic affiliated-college data sharing, or parent-university access to affiliated-college records by virtue of affiliation.
- Unrestricted Super Admin access to institutional content.
- A hard-coded university hierarchy.
- A *mandatory* database-per-tenant architecture.
- Unrestricted global reporting.
- Automatic tenant deletion after suspension or contract end.
- Current-version billing/subscription implementation.
- AI functionality or infrastructure.
- Unconfirmed modules or system roles. No HR/payroll/CRM/ERP expansion.
- Microservices, Kubernetes, multi-region databases, or additional data stores.

---

## 4. Terminology

| Term | Definition in Syncora | Not to be confused with |
|---|---|---|
| **Platform** | The whole Syncora application and infrastructure | A tenant |
| **Tenant** | An independently isolated institutional customer environment | An organizational unit |
| **Organization** | Tenant ownership uses `organization_id`. An institution is the education-domain description of an organization. Whether an affiliated college is a separate organization is pending. | Internal unit or affiliation |
| **Organizational unit** | Internal structure inside a tenant: campus, school, institute, department, program, batch, section. **Not automatically a tenant.** | A tenant |
| **Affiliated institution** | An institution linked to another through an explicitly configured affiliation relationship | A department of the parent |
| **Global user identity** | A person’s account principal in Syncora. Login identifier uniqueness is an independent pending decision. | Membership or role assignment |
| **Organization membership** | The explicit, status-bearing association of a user identity with one organization | A role assignment |
| **Active tenant context** | The validated `(user, membership, organization)` under which one request is processed | A client-supplied organization ID |
| **System role / designation / permission / scope / delegated authority** | As defined in `ROLE-PERMISSION-MATRIX.md` §3, §6, §7, §10 | Each other — never interchangeable |

---

## 5. Critical Architecture Decisions (Governance)

Three decisions are evaluated in full below. **None is converted to a confirmed requirement by this document.** Each carries a classification, and each lists the data-model and authorization consequences that must be carried into `DATA-MODEL.md`, `SCHEMA-CONVENTIONS.md`, `AUTH-AND-AUTHORIZATION.md`, and `API-CONVENTIONS.md`.

### 5.1 Decision ADG-1 — Affiliated College Ownership

**Classification: RECOMMENDED (Option A). Product decision: OPEN. Blocks schema implementation.**

**Confirmed:** An affiliated college is distinct from a university department and requires its own scoped administration. A person holding the Principal designation acquires Institution Admin access only through a separate role assignment. Whether a college has a separate tenant key is pending D-01.

| Dimension | **Option A — Independent tenant** (college has its own `organization_id`; affiliation is an explicit relationship) | **Option B — Unit under parent tenant** (college is an organizational unit in the university's `organization_id`) |
|---|---|---|
| Institutional autonomy | Strong: own admins, settings, calendar, policies | Weak: autonomy simulated through scoped authorization inside one tenant |
| Data ownership | Unambiguous: college owns its student/faculty/academic records | Ambiguous: records legally/organizationally the college's, physically the university's tenant |
| Administrative responsibility | Matches the confirmed Principal ≈ Institution Admin-of-the-college mapping with a hard boundary | Requires "Institution Admin scoped to a unit" — the tenant-level admin boundary becomes a *unit* boundary |
| Authorization complexity | Simple within a tenant; cross-institution needs are explicit grants | Complex within the tenant; a scope bug between sibling colleges is a data leak that tenant isolation would otherwise have prevented |
| Isolation strength | Isolation between colleges is the same hard boundary as between any two institutions | Isolation between colleges rests only on in-tenant scope checks (weaker; larger blast radius) |
| Parent oversight / reporting / exam coordination | Needs explicit, auditable sharing (grants, submissions, aggregates) — more design work | Natural: same tenant, same queries |
| Student/faculty records | Stay with the college; parent sees only what is granted | Visible to the parent unless carefully scoped out |
| Structural diversity | Each college may use any internal model (A–E) independently | All colleges share the parent's configuration surface |
| Changing affiliation / disaffiliation / multiple parents | Change a relationship record | Requires data extraction/migration between tenants |
| Provisioning | Each college provisioned by Super Admin like any institution | Provisioned as units by the parent's Institution Admin |
| Future scalability | Scales per tenant; cross-tenant features are additive | Parent tenants grow large; noisy-neighbour and blast-radius concerns concentrate |

**Recommendation (technical, not approved):** **Option A.** It preserves the confirmed principle that an affiliation grants no automatic data access, keeps one uniform isolation boundary, and makes autonomy and data ownership structural rather than policy. The cost is that parent-level oversight must be designed as **explicit, enumerated, auditable grants** (§15) rather than falling out of shared tenancy. Option B remains legitimate if the product owner decides parent universities are, in practice, the data controller for their colleges; that is a product/legal question this document cannot answer.

**Consequences if Option A is approved**
- `ROLE-PERMISSION-MATRIX.md` scope "College" collapses into the college's own *Institution* scope; "Parent University/Affiliation" becomes a **relationship-mediated, grant-based** scope, never a tenant-crossing default. The matrix's Examination Admin (Parent-University scope, §12.2) and University Registrar examples then require specific grants. **Required change reported in §26 (C-01, C-02).**
- `DATA-MODEL.md` needs a relationship-owned `Affiliation` concept (parent org, child org, status, effective period) and an enumerated grant concept (capability, resource type, direction, read/write, expiry). Illustrative only — not defined here.
- A single person working at both a college and its university (common) makes ADG-3 more important.

**Consequences if Option B is approved**
- An organizational-unit type "affiliated college" with its own Institution-Admin-equivalent scope boundary must be added; scope enforcement between sibling units becomes security-critical and needs its own isolation test suite; disaffiliation/export processes must be designed up front.

**Must be decided before:** any `organization_id`-bearing schema is finalized (it changes what an organization *is*).

### 5.2 Decision ADG-2 — Database Isolation Strategy

**Classification:** shared discriminator column with server-side enforcement = **CONFIRMED in direction** (product docs require `organization_id` on tenant-scoped tables, enforced server-side and at the repository layer); **shared database + shared schema as the formal physical model = RECOMMENDED** (no ADR has evaluated the alternatives until now); **PostgreSQL RLS adoption = OPEN**; schema- or database-per-tenant = **DEFERRED** (not recommended now, not forbidden forever).

**Constraints:** NestJS modular monolith, Prisma, PostgreSQL, small-team operations and parallel module development. Hosting and Redis responsibilities are separate pending decisions.

| Dimension | **A — Shared DB, shared schema, `organization_id`** | **B — Shared DB, schema per tenant** | **C — Database per tenant** |
|---|---|---|---|
| Isolation strength | Logical. Depends on enforcement discipline; can be hardened with composite FKs + RLS | Stronger namespace separation; still one DB/role/pool | Strongest (separate credentials, storage) |
| Prisma fit | **Native.** One schema, one client, one migration history | Poor. Prisma's multi-schema support targets a fixed, declared schema list, not schemas created per tenant at runtime; typically needs a client/connection per tenant or `search_path` juggling (verify against pinned version) | Poor-to-moderate. One client per tenant; migration orchestration across N databases |
| Migrations | One migration applied once | Every migration applied N times; partial-failure states (tenant 37 failed) | Same, plus per-database orchestration |
| Connection management | Single pool | Per-tenant `search_path` conflicts with pooled/transaction-mode connections | N pools or on-demand clients; connection explosion |
| Managed PostgreSQL fit | Simplest operational footprint | Per-schema lifecycle and pooling review | Per-database routing, lifecycle and hosting cost review |
| Operational overhead | Lowest | High | Highest |
| Cost at many small institutions | Lowest | Moderate | Highest |
| Cross-tenant analytics / platform aggregates | Simple (explicit, audited platform path) | Awkward (cross-schema) | Very awkward (federation) |
| Tenant provisioning | Insert rows | Create schema + migrate | Create database + migrate |
| Backup/restore | Whole-DB backups; **tenant-level restore is not available from DB backups** (§23) | Per-schema dump/restore feasible | Per-tenant backup/restore natural |
| Tenant export / offboarding | Needs purpose-built tenant-scoped export | Simpler | Simplest |
| Noisy neighbour | Shared; mitigate with per-tenant throttling (§24) | Shared | Isolated |
| Failure mode | A missed filter leaks data | A wrong `search_path` leaks data | A wrong connection string leaks data |

**Proposed:** Option A with tenant-constrained data access, tenant-aware referential integrity, and RLS only after the proof of concept and adoption decision. Keep one data-access boundary across modules. Revisit physical isolation if a demonstrated requirement warrants it.

**Consequences for other documents:** every tenant-owned table carries `organization_id` as a non-null column (including *child* tables, which RLS and composite FKs require — see §13); `SCHEMA-CONVENTIONS.md` must define the composite-key and index conventions; `SYSTEM-ARCHITECTURE.md` must record the data-access layer and the database role model.

### 5.3 Decision ADG-3 — Multi-Institution User Membership in the Initial Release

**Classification:** data model separating identity from membership = **RECOMMENDED**; *product behavior* (may a person hold more than one active membership at launch?) = **OPEN**. **Blocks schema implementation** (it decides where `user` ends and `membership` begins).

**What existing documents establish:** users are registered into an institution by Institution Admin (`SCOPE-AND-BOUNDARIES.md`, Registration / User Management); roles and designations are institution-specific; "a role assigned in one institution does not transfer to another" is implied by tenant isolation. **No document decides** whether one person may belong to several institutions.

| Approach | Description | Pros | Cons / security implications |
|---|---|---|---|
| **1. One user = one institution** | `organization_id` lives on the user row | Simplest; no switching | Retrofitting multi-membership later changes identity, email uniqueness, tokens, role assignments, and every "user-owned" table — the most expensive possible migration. Real cases exist (visiting faculty; a faculty member at a college and its affiliated university under ADG-1 Option A; a person who is a student at one institution and staff at another) |
| **2. Identity/membership split, one active membership enforced at launch** | Global identity + `OrganizationMembership`; an application rule limits to one active membership initially | Schema ready for multi-membership; no switching UI, no switching attack surface at launch; later relaxation is a rule change, not a migration | Slightly more schema (one join table) and a rule to enforce/test |
| **3. Full multi-membership with switching at launch** | Identity/membership split + tenant switcher | Fully flexible | Adds scope (switching UX, per-membership notifications/device tokens, token re-issue flows) not in confirmed scope; larger leakage surface at launch |

**Proposed:** Separate global identity from organization membership. Approve the launch cardinality independently. Single active membership and multiple active memberships with a validated context-selection workflow remain options. See D-03.

**Dependencies/consequences**
- **Identifier uniqueness (OPEN, MT-D07):** Decide between a global login identifier and organization-context login. Institution-assigned identifiers, such as enrollment numbers, use organization-scoped uniqueness as appropriate. Invitation errors must not disclose another membership.
- **Per-membership authorization:** roles, designations, responsibilities, organizational assignments hang off the **membership**, not the identity.
- **Session binding:** Each ordinary tenant request uses one validated active membership and organization. Credential transport remains pending under D-04.
- **Device tokens and push:** if device tokens belong to the identity but notifications belong to a membership, a device could display Institution A's notification while the user is acting in B. Needs a decision once multi-membership is enabled (MT-D19).
- Super Admin is a **platform identity** with no institutional membership by default (§11.1).

---

## 6. Tenant Model and Ownership Classification

### 6.1 Classification

| Ownership category | Examples and owner | Access and validity |
|---|---|---|
| **Platform-owned** | Organization registration/provisioning, lifecycle metadata, platform configuration, global identities and platform audit. The Organization record identifies the tenant boundary; it is not an operational record owned by its own tenant. | Restrict under platform or dedicated identity policy. An organization identifier on a target reference confers no tenant access. |
| **Tenant-owned** | Academic units, classes, subjects, timetables, attendance, assignments, examinations, results, notices and events owned by a specific organization. | Require `organization_id` and tenant-aware integrity. Unit and self scope may limit visibility further. |
| **Relationship-owned** | Memberships, affiliations, grants, delegations, designation and responsibility assignments. Govern by the authorized parties and relationship lifecycle. | Keep same-organization membership and unit relationships consistent. Cross-organization edges explicitly name both organizations, preserve operational ownership and confer only authority defined by the approved grant model. |
| **Global reference data** | Common non-sensitive values, such as country and timezone names. | Shared read access as approved. Personal, credential and institution-specific records belong to other categories. |

`organization_id` is the canonical ownership identifier on tenant-owned records. Tenant-bound relationship records carry the organizational reference needed to enforce consistent endpoints. An explicit cross-organization relationship uses separately identified endpoints. A missing or null ownership value never enables unrestricted access. See [schema conventions](SCHEMA-CONVENTIONS.md#referential-integrity-and-indexes).

### 6.2 Preliminary application to confirmed modules *(illustrative; final ownership is pending review of [the data model draft](DATA-MODEL.md))*

| Area (modules per `SCOPE-AND-BOUNDARIES.md`) | Classification |
|---|---|
| Organization (the tenant root; its `id` *is* the tenant identifier) | Platform-owned record that defines the tenant |
| User identity (credentials, contact identifier) | Platform-owned / global identity |
| Organization membership; role & designation & responsibility assignments | Relationship-owned, tenant-bound |
| Academic structure (departments, programs, classes, subjects, sessions) | Tenant-owned; unit-owned where it hangs off a unit |
| Student/faculty profiles, People directory | Tenant-owned |
| Timetable, Calendar, Events, Tasks | Tenant-owned (unit-scoped where applicable) |
| Attendance, Assignments, Exams, Results | Tenant-owned, unit/assignment-scoped |
| Notices, Notifications (history, preferences), Approvals | Tenant-owned (preferences are user-owned within a membership) |
| Leave Management, Fees, Library, Transport, Hostel, Mentor Connect | Tenant-owned |
| Reports, exports, files, audit records | Tenant-owned (platform audit is platform-owned) |
| Institution settings, designation/responsibility definitions | Tenant-owned |
| Country/timezone lists and similar | Globally shared reference data |
| Affiliation and affiliation grants (if ADG-1 = A) | Relationship-owned |

Messages has no data model of its own in the current version — it is delivered through the Notification Engine (CONFIRMED — `SCOPE-AND-BOUNDARIES.md`, Confirmed Module List #28), so it inherits Notification ownership.

---

## 7. Organizational Hierarchy and Administrative Models

### 7.1 Hierarchy is configuration, not structure

The proposed configurable typed hierarchy is pending D-12. It models internal units separately from tenant ownership and institutional affiliations. See the [hierarchy lifecycle](DATA-MODEL.md#organizational-hierarchy-lifecycle) for type validation, cycle prevention, reorganization and effective historical assignments.

A **platform** hosts independently authorized organizations. A **tenant** is an isolation boundary, and an **institution** is the education-domain customer. A **campus** is an optional location/unit. A **department** is an internal organizational unit. **Academic structure** includes programs, classes and subjects that can reference units without constituting tenant boundaries. A **parent university** and an **affiliated college** participate in a configured organizational relationship. Approval of D-01 determines which college records constitute independent tenant ownership. Ownership follows explicit classification, and access follows authorized permissions and grants. See [data model](DATA-MODEL.md).

### 7.2 Distinct concepts that must never be merged

| Concept | Answers | Example |
|---|---|---|
| Tenant ownership | Which institution owns this row? | `organization_id` |
| Organizational hierarchy | Where does this unit sit inside the institution? | Department → School |
| Institutional affiliation | Which institutions are formally related? | College → University |
| Academic oversight | Who sets/validates academic rules? | University examination standards |
| Administrative delegation | Who has been handed which authority? | Dean receives timetable sign-off |
| Data-sharing authorization | What data may cross a tenant boundary? | A specific, granted result submission |

### 7.3 Supported models on one architecture

| Model | Tenant representation | Authority representation |
|---|---|---|
| **A Centralized** | One tenant; central admin roles at Institution scope | Schools/departments hold only delegated academic scope |
| **B Decentralized** | One tenant; units hold delegated authority | Delegation (§10 of the RBAC doc) at School/Department scope — no new tenant concepts |
| **C Affiliated** | **ADG-1**: A = several tenants + affiliation grants; B = one tenant + units | Parent scope is relationship-mediated (A) or unit-based (B) |
| **D Autonomous** | One tenant | Central admin; departments beneath |
| **E Hybrid** | One tenant | Per-function delegation; no institution-specific hard-coded rules |

All five share the same tenant machinery. Institution-specific authorization logic must be configuration (roles, scopes, delegation), never code branches on an institution.

---

## 8. Tenant Identification and Request Context

### 8.1 Evaluated mechanisms

| Mechanism | Role | Verdict |
|---|---|---|
| Authenticated identity | Establishes *who* | Required |
| Organization membership | Establishes *which institutions they may act in* | Required — the authority |
| Active organization selection | Chooses among memberships | Allowed only as a *request to be validated* |
| Session or token binding | Carries or references the active organization context | Revalidated with authoritative membership, organization and access state |
| Subdomain / custom domain | Branding and routing hint (`university-a.syncora.com`) | **DEFERRED / RECOMMENDED later**; a hint only, validated against membership |
| Common app domain + post-login selection | Works for the Next.js App Router web application | **RECOMMENDED** default (the same app serves every institution) |
| Request header / URL / query / body organization ID | Convenience for the client | **Never** authoritative |

### 8.2 Hard rules (CONFIRMED in principle: server-side enforcement, `SCOPE-AND-BOUNDARIES.md`)

Never trust a client-supplied organization identifier independently. None of the following may establish authorization on its own: an `organization_id` in a body, query, URL, or custom header; frontend state; local storage; a client route. The server derives the tenant from the authenticated user's **active membership** and verifies the requested organization against it. Frontend filtering is not a security boundary.

### 8.3 Request lifecycle and where each step lives in NestJS

The Next.js App Router application in `apps/web` consumes the NestJS REST API in `apps/api`. This lifecycle applies to protected API operations regardless of whether the request originates in the browser or during Next.js server rendering. NestJS and its data-access layer enforce authorization and tenant isolation.

Use the [canonical authorization sequence](AUTH-AND-AUTHORIZATION.md#backend-authorization-sequence) for request ordering. Request context setup, guards and repository boundaries below are architectural options under D-19. A checked session and permitted route establish scope before any target data is accessed. Platform routes and explicitly granted operations use separate authorization paths. A foreign tenant resource is concealed; an authenticated denial returns a safe `403` where acknowledging the operation or resource is permitted.

**Mechanism evaluation**

| Option | Strengths | Weaknesses / risks | Verdict |
|---|---|---|---|
| Middleware only | Runs first; can open an `AsyncLocalStorage` scope that wraps the whole request | Runs *before* guards, so it cannot know the authenticated user | Use only to **create** the store |
| Guards | Run after authentication; natural place to validate membership/org/status; can fail the request | Cannot wrap downstream execution | **Populate** the store here |
| Interceptors | Can wrap the handler and post-process | Run after guards; context needed earlier | Use for response/audit concerns, not context creation |
| Request-scoped providers | Familiar DI | Scope "bubbles" up the dependency tree, costs performance, awkward for jobs | **Not recommended** |
| `AsyncLocalStorage` (Node built-in; a wrapper library is optional) | No DI scope penalty; readable anywhere in the request's async chain; discarded when the request's async scope ends | Context is **lost or wrong** across queues, event emitters, and some callbacks; invisible dependency if overused | **Recommended** for HTTP, with one accessor that **throws if no validated context exists** |
| Explicit `TenantContext` parameter | Testable, visible, works for jobs | Boilerplate | **Recommended at repository and job boundaries** |

**Recommendation (RECOMMENDED, OPEN as MT-D05):** hybrid — middleware creates the store, guards populate a single immutable `TenantContext`, and repositories obtain it through one accessor that fails closed. Jobs construct a `TenantContext` explicitly from their payload (§17). Context cleanup relies on the async scope ending; tests must prove two concurrent requests never observe each other's context (§25). A short spike should confirm behavior under the pinned NestJS/Node versions.

### 8.4 Session binding and revocation

- A validated tenant session or credential is bound to one active membership and organization per ordinary tenant request.
- Resolve current membership, organization and authorization state on the server. Revocation and tenant suspension must invalidate affected access without waiting for normal credential expiry. Cache policy remains pending.
- If switching is approved, verify the target membership and establish a fresh binding. The client clears organization-scoped query and UI state.
- Platform sessions use a separately authorized platform context. Approved support operations additionally require an explicit grant and target scope.

---

## 9. User Identity and Tenant Membership

### 9.1 Separation

| Layer | Lives where | Examples |
|---|---|---|
| Global identity | Platform-owned | Login identifier, credential material, verification state |
| Organization membership | Relationship-owned, tenant-bound | `(identity, organization)`, status, joined/removed times |
| Authorization data | Attached to membership | System role(s), designation, additional responsibilities, organizational assignments, delegations |

Do not duplicate identity per institution unless approved (it would break single sign-in and make later multi-membership a data merge).

### 9.2 Membership lifecycle *(RECOMMENDED states; OPEN as MT-D07)*

`Invited → Active ⇄ Suspended → Revoked/Removed`. Suspension is reversible; removal ends authorization immediately and must invalidate tokens, cached authorization, and pending jobs for that membership. Invitation and onboarding flows must respond identically whether or not an identity already exists elsewhere (no enumeration). Reassigning a role never carries authority across organizations.

### 9.3 If multi-membership is enabled (ADG-3 Approach 3)

Each membership has independent authorization. A future switch verifies the target membership and organization, establishes a fresh server-side binding, and clears tenant client state. The server enforces isolation independently.

---

## 10. Tenant Isolation and RBAC

### 10.1 Separate security dimensions

| # | Dimension | Question it answers | Owner |
|---|---|---|---|
| 1 | Tenant ownership | Which institution owns the data? | **This document** |
| 2 | User identity | Who is this person? | Auth doc |
| 3 | Organization membership | May they act inside this institution? | **This document** / Auth doc |
| 4 | System role | Which functional role do they hold here? | RBAC doc |
| 5 | Designation and responsibility | What title or operational duty is recorded? | Permission matrix and data model. Each assignment has an independent lifecycle and no automatic access effect. |
| 6 | Permission | What action may they perform? | RBAC doc |
| 7 | Organizational scope | Where does that apply? | RBAC doc |
| 8 | Delegated authority | What has been explicitly handed to them? | RBAC doc |

HOD, Dean, Director, Registrar, Principal, Chancellor, Vice Chancellor and Pro Vice Chancellor are **designations/responsibilities, not system roles**, and grant no permissions by themselves (CONFIRMED — `ROLE-PERMISSION-MATRIX.md` §3, §9; `SCOPE-AND-BOUNDARIES.md`, *Organizational Structure & RBAC Architecture*). This document uses only the confirmed active roles (Student, Faculty, Institution Admin, Super Admin) and the specialized roles defined, as configurable, in the RBAC document; it activates none.

### 10.2 Evaluation order

Follow the [backend authorization sequence](AUTH-AND-AUTHORIZATION.md#backend-authorization-sequence). Validate active membership for ordinary tenant requests and use separate platform authority for platform operations. A valid membership establishes the boundary only. Role, action, resource, organizational scope and any delegation must still permit the operation. Grant routes additionally check the executed action and resource under §15.

### 10.3 Example

Organization: University A · System role: Faculty · Designation: Head of Department · Permission: `student.view` · Scope: assigned department. The designation grants nothing; the permission and scope decide, and only inside University A's tenant boundary.

---

## 11. Platform Administration, Institution Administration and Support Access

### 11.1 Super Admin (platform role)

CONFIRMED responsibilities: create/configure/suspend/offboard institutions; manage Institution Admin accounts; platform configuration; platform-level aggregate reporting (`SCOPE-AND-BOUNDARIES.md`, Institution Management, User Management, Super Admin Portal). The Super Admin Portal is a **separate portal**, not a view inside Institution Admin.

Super Admin has **no standing access** to student records, faculty personal information, academic records, leave records, institutional financial records, or private institutional documents. It does not directly manage individual Student/Faculty accounts. No billing or subscription capability exists in the current version.

| Data tier | Super Admin default access |
|---|---|
| Platform metadata (institution name, status, provisioning facts) | Yes |
| Aggregated operational metrics (non-identifying) | Yes — subject to disclosure thresholds (OPEN, MT-D20) |
| Institution account configuration | Platform institution account configuration and lifecycle operations. Tenant operational settings remain under institution authority. |
| Actual institutional records | **No**, except through an approved, audited support grant (§11.3) |

### 11.2 Institution Admin

Operates within exactly one organization; cannot see, list, search, infer the existence of, or configure another institution (CONFIRMED — `ROLE-PERMISSION-MATRIX.md` §17.2). Authority over its own institution is configuration plus oversight, not unlimited data access beyond role scope.

### 11.3 Controlled support access *(RECOMMENDED model; the workflow itself is OPEN — `SCOPE-AND-BOUNDARIES.md` lists it as Requires Product Decision; MT-D08)*

Nothing here authorizes building standing cross-institution access. If a support workflow is approved, it should have at least:

| Element | Requirement |
|---|---|
| Authorization | Explicit, per-incident grant — never a role capability |
| Approver | Defined in the decision (e.g., a second platform approver and/or the institution) — OPEN |
| Purpose | Mandatory, recorded, tied to a ticket/incident |
| Duration | Time-boxed; maximum set by policy (value OPEN); auto-expiry |
| Resource scope | Named resource types/records only; read-only by default |
| Sensitive data | Masked/excluded classes by default (e.g., results, fees, leave, personal documents) |
| Audit | Written to **both** the platform audit and the target institution's visible audit trail |
| Revocation | By the grantor, the institution, or automatically |
| Reviewability | Periodic review of all grants and their use |

---

## 12. Tenant Configuration Isolation

Tenant-specific configuration (institution identity, branding, academic calendar/years/semesters, attendance and leave policies, grading, examination settings, organizational structure, designation and responsibility definitions, role assignments, notification preferences, module settings) is **tenant-owned data**, written and read only inside its tenant context. Platform-level defaults are **platform-owned reference values**; tenant overrides live in the tenant. A change in Organization A never alters Organization B.

Rules: a default is a *fallback value*, never an authorization grant; an unset tenant value resolves to the default **at read time** (so a default change cannot silently overwrite a tenant's explicit choice); no configuration key may encode a plan/tier (billing-agnostic — CONFIRMED). The Attendance T+2 rule is a platform-wide fixed rule, not a tenant-configurable setting (CONFIRMED — `SCOPE-AND-BOUNDARIES.md`, Attendance), so it is not a tenant configuration key.

---

## 13. Database Multi-Tenancy Implementation (assuming ADG-2 Option A is approved)

### 13.1 Conceptual relational examples *(illustrative — reconcile with the [data model draft](DATA-MODEL.md) before approval)*

```
organizations                 id, name, status                           -- the tenant root
users                         id, login_identifier                        -- platform-owned identity
organization_memberships      id, user_id, organization_id, status        -- relationship-owned
departments                   id, organization_id, parent_unit_id?        -- tenant-owned
students                      id, organization_id, membership_id, department_id
attendance_records            id, organization_id, student_id, session_id -- child rows carry organization_id too
```

Child rows carry `organization_id` even when it could be inferred through a parent: it makes composite foreign keys and RLS possible, and makes a missing join unable to leak.

### 13.2 Tenant-aware constraints and foreign keys

| Rule | Rationale |
|---|---|
| Tenant-owned parent tables expose `UNIQUE (organization_id, id)` | Required target for composite foreign keys |
| Tenant-owned → tenant-owned references use composite keys `(organization_id, x_id) → (organization_id, id)` | Makes a cross-tenant reference **impossible at the database**, not merely unlikely (RECOMMENDED; MT-D17; exceptions must be justified in `SCHEMA-CONVENTIONS.md`) |
| Institution-assigned identifiers are unique **per organization** (`UNIQUE (organization_id, enrollment_no)`) | Two institutions can reuse numbers |
| A global key requires an approved global uniqueness rule | Login identifier scope remains pending D-03 and MT-D07; do not impose a global login constraint. |
| Proposed active membership constraint per identity and organization | Preserve historical rows and choose the exact lifecycle and uniqueness constraint only after D-03. |
| Platform-owned and global-reference tables have no tenant FK | Not tenant data |
| Indexes lead with `organization_id` for tenant-scoped access patterns | Performance and plan stability (§24) |

Prisma expresses composite relations; confirm the exact syntax and the behavior of non-unique filters in `update`/`delete` against the pinned Prisma version before relying on it. Composite keys increase schema verbosity — acceptable cost for the guarantee.

### 13.3 PostgreSQL Row-Level Security (D-05, proof of concept required)

**What RLS protects:** it makes the database itself refuse rows outside the current tenant even if application code forgets a filter or a raw query slips through. **What it does not do:** replace application authorization (roles, scopes, ownership), protect against privileged roles, or validate the *business* correctness of the tenant context itself.

**Candidate controls for evaluation**
- A transaction-local setting carries the context, e.g. `set_config('app.current_organization_id', <uuid>, true)` — the `true` (transaction-local) is essential; a session-level setting can leak across requests on a pooled connection.
- Policies compare each tenant-owned table's `organization_id` to that setting; write policies also use `WITH CHECK`. Use a null-safe read of the setting (an unset or reset custom setting can read as empty rather than NULL) and make an **absent context return nothing/raise**, never everything.
- Tables must `ENABLE` and `FORCE ROW LEVEL SECURITY`; otherwise table owners bypass policies.
- The application connects with a **dedicated non-owner role without `BYPASSRLS`**; migrations use a separate privileged role. Roles with `BYPASSRLS`/superuser ignore policies — verify what the hosted default role can do (§13.5).
- Membership lookup occurs before an active tenant may be established. Review a narrowly scoped identity/membership lookup path in the proof of concept; leave its implementation pending.
- Platform/Super Admin operations use a separate, minimal path (a separate role or function), never a blanket "bypass" flag settable by the application.

**Prisma and pooling implications:** every tenant-scoped unit of work must run inside a single (interactive) transaction that first sets the context — this changes how services are written and adds per-request overhead. Under transaction-mode pooling, session-level state is not preserved between statements, which is exactly why only transaction-local settings are safe; Prisma additionally needs the pooler-compatibility connection settings. Both must be verified against the pinned Prisma version and the actual pooler.

**Background jobs:** each job sets its own context from its payload before touching the database; a job without context sees nothing.

**Maintainability test:** if the team cannot run *every* tenant-scoped query through a transaction that sets context without the pattern becoming error-prone, RLS should be deferred rather than adopted halfway — a half-applied RLS that engineers assume is complete is worse than none.

**Proposed:** Evaluate RLS with Prisma and the candidate deployment’s connection pool, database roles and administrative paths. [ADR-006](../05-decisions/ADR-006-POSTGRESQL-RLS.md) defines the proof-of-concept gate. Application enforcement stands independently.

### 13.4 Repository-level enforcement (D-19, proposed mechanism)

Under D-19 and MT-D05/MT-D16, approve context propagation, transaction and repository scope, raw-query review, tenant-aware joins, background context, least-privilege platform exceptions, and tenant/actor-partitioned caching with invalidation on membership, role, delegation or permission change. Prisma does not confer isolation automatically. Tenant repositories fail closed for missing, invalid, expired, membership-inconsistent or resource-inconsistent context. There is no unrestricted fallback.

- All tenant-owned access goes through repositories that **require a `TenantContext`** and inject it into every query (reads, updates, deletes, creates, and nested/related reads). Implementation options (Prisma client extension vs. wrapper repositories) are to be chosen in the spike; either way, one mechanism for all 20+ modules.
- Direct use of the raw database client outside the data-access library is **forbidden by lint/CI**. Raw SQL (`$queryRaw`/`$executeRaw`) is allowed only in a reviewed, small allow-list, and each use must demonstrate a tenant predicate.
- Lookups "by id" use `(organization_id, id)`, never `id` alone; a miss and a cross-tenant hit are indistinguishable (§14).
- Creates take `organization_id` from the context, never from the DTO; DTOs for tenant-owned entities **omit** `organization_id`.
- Service-layer ownership validation remains necessary for **relationships between records** (e.g., "this section belongs to this department") even when each query is tenant-constrained.
- A CI test enumerates every model carrying `organization_id` and fails if any lacks coverage by the enforcement mechanism.
- Keep module boundaries: no module reads another module's tables directly (CONFIRMED — `SCOPE-AND-BOUNDARIES.md`, Parallel Development Rules); cross-module needs go through service interfaces that carry the same `TenantContext`.

### 13.5 Managed PostgreSQL hosting considerations (pending D-06)

1. **Alternate data interfaces:** If a candidate hosting service exposes an additional data API, verify its access model and prevent a second tenant-data path outside NestJS. Keep tenant data private to authorized backend execution.
2. **Database role used by Prisma:** determine whether the default role can bypass RLS; create the dedicated application role described in §13.3.
3. **Pooling mode:** determine which pooler endpoint/mode Prisma will use and its implications for transactions and prepared statements.
4. **Backups/PITR:** retention and point-in-time-recovery availability depend on the hosting plan — verify; do not assume (§23).
5. **Supabase Auth is not assumed.** If it is ever adopted, its tokens and user table would need their own tenant-binding analysis.

---

## 14. API-Level Tenant Isolation

CONFIRMED principle: tenant isolation is enforced server-side. The API contract details belong to `API-CONVENTIONS.md`; the isolation requirements are:

| Operation | Requirement |
|---|---|
| **List / search / filter / paginate** | Tenant constraint injected by the repository, **before** filter, sort, and pagination; cursors are opaque and bound to the context; counts and facets never include other tenants |
| **Detail** | Look up within permitted ownership. Match the safe 404 for missing and foreign-organization resources. Use 403 for an authenticated denial only when existence disclosure is safe. |
| **Create** | `organization_id` from context only; referenced IDs validated to the same tenant (composite FK + service validation) |
| **Update / delete** | Scoped by tenant and identity in the same statement; no "load then trust" patterns |
| **Bulk** | Validate each item’s ownership, action permission, scope and applicable grant before mutations. Reject the request on any mismatch without identifying foreign items. |
| **Nested resources** | Parent and child verified in the same tenant; URL nesting is never trusted as proof |
| **Exports** | Authorization and scope evaluated when the job is created *and* when it executes; generated files stored and served under tenant rules (§18) |
| **File downloads** | Authorization via metadata ownership, never via path knowledge |
| **Error messages** | Generic; never echo another tenant's identifiers, names, or counts |

**Proposed route contract:** Organization selectors appear only on explicitly documented context-establishing flows, such as login selection and a future approved switch. Ordinary tenant operations use the validated session or credential context. Platform operations use separate authorization and require an explicit grant for institutional record access.

**Route governance (RECOMMENDED):** every controller route must declare its tenancy class (*tenant-scoped*, *platform*, or *public*); CI fails on an undeclared route. This turns "someone forgot a guard" into a build failure.

Identifier unguessability (UUIDs) is **not** a control — it reduces noise only.

---

## 15. Cross-Tenant Access and Affiliation

**Default: deny** cross-tenant access unless an explicit, authorized, auditable relationship permits a *specific* operation.

| Case | Initiated by | Authorizing relationship | Accessible | Actions | Mode | Audit / revocation |
|---|---|---|---|---|---|---|
| Parent-university oversight (ADG-1 = A) | A parent-side actor holding the relevant permission | An active **Affiliation** plus a specific **grant** | Only enumerated resource types (e.g., submitted examination results, aggregate performance) | Only enumerated actions | Read-only unless the grant states otherwise | Logged in both tenants' visible trail; revocable by either side per policy (OPEN) |
| Platform administration | Super Admin | Platform role | Platform metadata, institution status, provisioning | Provision, suspend, offboard | Platform-owned data only | Platform audit |
| Authorized support | Platform support staff | Time-boxed support grant (§11.3) | Named resources | Read-only default | Time-boxed | Both trails; auto-expiry |
| Platform aggregate analytics | Super Admin | Platform role | Non-identifying aggregates | Read | Read-only | Platform audit; disclosure thresholds (MT-D20) |

An affiliation carries no authorization. Under independent tenancy, approve an explicit grant for each supported cross-organization operation. Under a shared parent tenant, still enforce college scope and expressly authorize parent visibility. Sibling colleges receive no default access to one another's records.

---

### 15.1 Proposed affiliation grant contract

Ownership identifies the organization that owns operational data. Hierarchy describes internal structure. Affiliation records an institutional relationship. Oversight describes an approved purpose. Delegation assigns authority within its bounds. An explicit cross-organization grant authorizes specific external access. Each has its own lifecycle, and none substitutes for another.

| Conceptual field | Purpose and constraint |
| --- | --- |
| Grant identity | Stable reference for review, audit, revocation and use |
| Issuer and recipient | Identify owning and receiving organizations, and the permitted membership or actor where applicable |
| Resource and allowed action | Explicit resource type and exact resource or bounded set; actions are enumerated |
| Approval and purpose | Record approval authority, reason and reviewed operating scope |
| Effective period and status | Track effective start, expiry, activation and whether withdrawn |
| Audit history | Record request, approval, activation, authorized use, expiry and revocation with scoped visibility |

Request and validate intent → approve under the applicable policy → activate in the effective period → evaluate at each use → expire or revoke. Before accessing target content, check the receiving actor’s active membership and permission, route eligibility, organization and resource ownership, authorized action, grant scope, purpose, validity, status and any delegation or required affiliation. Deny stale or mismatched grants and record required audit events. Suspension must stop ordinary access and invalidate or pause affected grants according to D-17 policy. Issuer authority loss and immediate revocation handling must be defined before activation.

[D-07](../05-decisions/README.md#d-07) must settle who can request and approve, whether approval is delegable, whether recipients can reject, actor- and resource-level limits, what happens on approver authority loss or organization suspension, and immediate revocation and propagation. Do not assume a single approval hierarchy. Platform support is separately gated by [D-14](../05-decisions/README.md#d-14).

Individual record access and bounded resource-set access each require explicit authorization. Aggregate reporting exposes approved summaries and no underlying rows. Anonymized reporting requires a reviewed disclosure standard and does not permit re-identification. Platform diagnostics cover operational metadata and health, with no standing institutional record access.

---

## 16. Tenant Lifecycle and Provisioning

### 16.1 States

The only lifecycle facts already established are that Super Admin creates, configures, **suspends** and **offboards** institutions, that onboarding is verified by Super Admin, and that offboarding must precede any hard delete (`SCOPE-AND-BOUNDARIES.md`; `ROLE-PERMISSION-MATRIX.md` §14, §17.4). Everything else below is **proposed** and OPEN (MT-D09, MT-D14).

| State | Status | Meaning | Allowed transitions (initiator) | Tenant access | Memberships | Jobs / notifications / exports | Audit |
|---|---|---|---|---|---|---|---|
| Created / Pending Verification | PROPOSED (an onboarding-approval step exists in the approval matrix) | Record exists; not yet usable | → Active, → Rejected/Archived (Super Admin) | None | None active | None | Required |
| Active | PROPOSED (implied) | Normal operation | → Suspended, → Offboarding (Super Admin) | Normal | Normal | Normal | Required on transitions |
| Suspended | **CONFIRMED to exist** (soft suspend) | Operations blocked; data retained | → Active (reactivate), → Offboarding (Super Admin) | **Recommended: reject all tenant-context requests with a generic response**; exact exceptions OPEN | Retained, unusable | **Recommended: pending jobs do not execute (fail closed, resumable on reactivation per policy); no sends; no new exports** | Required |
| Offboarding | **CONFIRMED to exist** | Controlled wind-down. Tenant-level data export/restore remains deferred pending approval. | → Archived | Limited, if any — OPEN | Retained until policy | Only explicitly approved offboarding jobs | Required |
| Archived | PROPOSED | Retained, inaccessible | → Deleted (only per approved policy), → Active (if approved) | None | Inactive | None | Required |
| Deleted | PROPOSED / OPEN | Permanent removal | Terminal | None | Removed | None | Deletion record retained per policy — OPEN |

Do **not** automatically delete data when a service relationship ends, and **do not invent retention periods** — retention is OPEN (`ROLE-PERMISSION-MATRIX.md` §17.4 already flags it). Because tenant status is re-validated on every request (§8.4), suspension invalidates affected access without waiting for credential expiry.

### 16.2 Provisioning (conceptual; steps and requirements OPEN — MT-D10)

```
Super Admin → create institution → establish organization identity
  → configure initial institutional details → assign authorized Institution Administrator
  → (Institution Admin) configure organizational structure → configure institution settings
  → activate
```

| Category | Content |
|---|---|
| Created automatically | Organization record; the first Institution Admin membership; default (empty) configuration surface |
| Configured manually | Institutional details, structure, designation/responsibility definitions, policies, calendar |
| Optional | Anything institution-specific (campuses, schools, institutes) |
| Required | At minimum an identity and an authorized first administrator — exact list OPEN |
| Unresolved | First-administrator bootstrap and invitation security; onboarding verification evidence; self-service onboarding (**not** in scope; do not build public institution registration) |

---

## 17. Background Jobs and Notifications

Near-real-time triggering by the Notification Engine is confirmed. A Redis-backed queue is the planned option, pending D-08. Channel and provider choices are pending D-09. Background execution requires its own validated organization and resource context.

**Job contract (RECOMMENDED — MT-D13):**

| Rule | Detail |
|---|---|
| Mandatory payload | `organization_id`, job type/version, a reference to the resource, and (where relevant) the initiating membership — **not** a copy of sensitive record data |
| Context creation | The worker builds a `TenantContext` from the payload, re-validates organization status, and (where an actor is involved) membership status, before any tenant data access |
| Ownership check | Loads the referenced resource through the tenant-constrained repository; if its `organization_id` ≠ payload → **fail closed**, alert |
| Missing/invalid context | Reject; never default to "all tenants" |
| Queues | Prefer shared queues per job *type* with tenant fields and per-tenant rate limiting over per-tenant queues (per-tenant queues do not scale operationally); fairness so one institution's burst (e.g., an examination period) cannot starve others |
| Retries | Re-run all validation on every attempt; idempotency key includes the organization |
| Privileged workers | A worker with broad database privileges still executes each job inside a single tenant context |
| Scheduled jobs | Iterate tenants explicitly, one context per tenant; per-tenant failures isolated |
| Push, if selected | Target eligible recipients and validate organization and device association. FCM is a provider candidate. |
| Failure handling | Failed jobs retain tenant fields, are visible only through platform operations tooling without exposing record content |

| Event after job creation | Behavior (RECOMMENDED) |
|---|---|
| Tenant suspended | Do not execute; hold or fail per policy (OPEN) |
| Membership revoked | Skip actor-dependent work; system-originated notifications to *other* recipients proceed only if still valid |
| Retry | Revalidate everything |
| Context missing | Fail closed |
| Resource belongs to another tenant | Fail closed + security alert |
| Privileged worker | Same as above |

---

## 18. File and Document Isolation

The storage provider is **not confirmed** and no storage configuration exists; this section is provider-neutral. Conceptual layout: `/tenants/{organization_id}/{students|faculty|documents|reports|…}/`.

- **A path is not a security boundary.** A file is reachable only through application authorization.
- Every file has **metadata owned by a tenant** (owner organization, owning record/unit, uploader membership, classification). Authorization is decided from the metadata and the owning record, never from a client-supplied path or key. Keys are generated server-side; clients cannot choose them.
- **Upload:** validate tenant context, permission, and scope for the target record *before* issuing an upload credential; bind the credential to a specific key.
- **Download:** authorize first, then issue a **short-lived signed URL** (or stream through the API). Signed URLs must not be cacheable shared links and must not be logged as long-lived secrets. Validity duration is a policy value, not set here.
- Export/report files inherit the tenant of the generating job and the *requesting user's scope* at generation time.
- Deletion and retention follow the record's rules; deleting a tenant's files at offboarding is governed by the (OPEN) retention decision; storage backups have their own retention implications (§23).
- Never include organization names or personal data in object keys exposed to clients.

---

## 19. Cache, Session and Application State Isolation

| Area | Rule |
|---|---|
| Redis cache keys | Include every relevant security dimension: `t:{organization_id}:{module}:{membership-or-scope-hash}:{query-hash}`. A key that omits the organization is a defect. Keys for user-specific data include the membership |
| Authorization cache | Keyed by `(membership, organization, permission-version)`; short validity; invalidated by a version bump on role/membership/delegation changes; **never trusted beyond its approved validity** |
| Session context | One active membership per ordinary tenant request. Revocation, suspension and role changes invalidate affected access without waiting for credential expiry. |
| User preferences | Stored per membership when they affect institutional behavior |
| Rate limiting | Keys include organization and user; per-tenant throttling protects against noisy neighbours (not a billing mechanism) |
| Search/report caches | Same key discipline; never cache cross-scope aggregates under an unscoped key |
| Tenant switching (if enabled) | Client clears all tenant-held state; server never relies on that |
| Tenant suspension | Cache entries for the tenant are invalidated or made unreachable by the status check |

---

## 20. Search, Reporting and Analytics

No dedicated search engine is confirmed; search is performed through tenant-constrained database queries. If a search index is ever added it requires mandatory tenant filtering (or tenant-separated indexes) and its own review — **do not introduce new infrastructure for this.**

- Dashboards, reports, aggregations, exports, and audit queries run through the same tenant-constrained access layer. Tenant context and **scope** are applied **before aggregation and export generation**, never merely when rendering results (otherwise totals leak even if rows are hidden).
- Institution reports are scoped to the viewer's role scope (e.g., Faculty sees only assigned-scope data).
- Platform aggregates are non-identifying and computed through an explicit platform path; thresholds that prevent small-population disclosure are an OPEN decision (MT-D20). Platform reporting never becomes a route to raw institutional rows.
- Audit-log queries are tenant-scoped for institution roles (§21).

---

## 21. Audit Logging

**Minimum tenant-aware audit record (CONFIRMED expectation level: audit logging is required for security-relevant actions — `ROLE-PERMISSION-MATRIX.md` §17.6; the shared audit-log service is a planned component, not existing code):**

`actor identity + membership · organization_id · action · resource type/id · timestamp · outcome (allow/deny/error) · authorization context (role, scope, delegation used) · correlation/request id · IP/device metadata where appropriate`

Must be audited with particular care: tenant provisioning, suspension, reactivation, offboarding; membership changes; role/designation/delegation changes; permission changes; any cross-tenant operation; support access (grant, use, expiry); data exports; sensitive-data access; **denied cross-tenant attempts** (as security events).

| Principle | Detail |
|---|---|
| Ownership | Institution events are tenant-owned; platform events (provisioning, support grants) are platform-owned |
| Visibility | Institution Admin reads only its own organization's audit records (CONFIRMED scope boundary); platform audit visibility **does not imply access to institutional record contents** |
| Transparency | Support access and parent-side grants write a visible entry into the *target* tenant's trail |
| Integrity | Append-only; no edit/delete through application roles |
| Retention | Not defined here — OPEN |

---

## 22. Security Threat Model

| # | Threat | Attack scenario in Syncora | Preventive control | Detection | Verification test |
|---|---|---|---|---|---|
| 1 | Cross-tenant data leakage | Faculty at Institution A obtains an Institution B student list through a shared code path | Tenant gate before authorization; repository-enforced constraint; composite FKs; optional RLS | Denied-access and anomaly logging; cross-tenant read alerts | Two-tenant harness across every route (§25) |
| 2 | Tenant identifier manipulation | Client edits `organization_id` in body/header/URL | Identifier never authoritative; derived from token/membership; DTOs omit it | Log mismatches between requested and active tenant | Send foreign IDs on every endpoint; expect rejection/ignored |
| 3 | Insecure direct object reference | Replace a student/assignment/leave ID with another tenant's | `(organization_id, id)` lookups; 404 uniformity | Repeated-miss rate alerts | Enumerate foreign IDs; expect identical 404 |
| 4 | Broken object-level authorization | Faculty reads an unassigned class's attendance in their own tenant | Scope + ownership checks after tenant gate (RBAC doc §11) | Authorization-denied audit | Per-role negative tests per module |
| 5 | Missing tenant filters | A new module query omits the constraint | Single enforced access layer; raw-client ban; coverage test over models | CI failure; lint | Static + dynamic test enumerating models |
| 6 | Cross-tenant foreign-key relationships | A timetable entry referencing another tenant's room | Composite FKs; service validation | DB constraint violation logs | Attempt cross-tenant insert/update; expect DB rejection |
| 7 | Invalid or stale session context | Resolve current membership and organization on the server | Safe security events | Verify invalid or revoked contexts are denied |
| 8 | Unauthorized tenant switching | User with membership in A requests B without membership | Server validates membership before establishing a fresh session binding | Switch-attempt audit | Switch to non-member org; expect denial with generic error |
| 9 | Privilege escalation | Institution A's Institution Admin role presumed in B; designation treated as role | Roles bound to membership; designations carry no authority | Role-change audit | Reuse role across orgs; verify no effect |
| 10 | Organization membership manipulation | Attacker invites/self-adds membership | Only authorized actors create memberships; invitation tokens single-use, scoped | Membership-change audit | Attempt unauthorized membership creation |
| 11 | Cache leakage | Cached student list returned to another tenant | Tenant-and-membership key discipline; versioned auth cache | Key-pattern lint; cache hit anomalies | Same query from two tenants; verify isolation |
| 12 | Background job tenant confusion | Retry of an attendance-notification job runs against wrong org | Explicit context in payload; ownership re-check; fail closed | Failed-job security alerts | Inject mismatched payload/resource |
| 13 | File-storage exposure | Guessable path or reused signed URL fetches another tenant's file | Metadata-authorized access; server-generated keys; short-lived signed URLs | Download audit | Request foreign file IDs/paths; expect denial |
| 14 | Search/reporting leakage | Aggregate counts or exports include other tenants | Constraints applied before aggregation; export revalidation | Export audit; anomaly on volume | Compare totals/exports across two tenants |
| 15 | Unauthorized support access | Platform staff reads student records without a grant | No standing access; grant required, time-boxed, double-logged | Support-grant audit; alert on out-of-grant reads | Attempt platform read of tenant records without grant |
| 16 | Tenant enumeration | Probing login/invite/subdomain responses to discover institutions | Uniform responses; rate limiting; no existence disclosure in errors | Enumeration-pattern detection | Compare responses for existing/non-existing orgs and identifiers |
| 17 | Database connection-context leakage | Pooled connection retains previous tenant's setting | Transaction-local settings only; context reset; fail-closed policy | Context-mismatch probes | Concurrent mixed-tenant load; verify no bleed |
| 18 | Raw-query bypass | `$queryRaw` without tenant predicate | Allow-list; review; RLS if adopted | Query audit/lint | Static scan; targeted tests on every allow-listed query |
| 19 | Bulk-operation leakage | Bulk update/delete with IDs including another tenant's | Validate every ID; reject whole request; size limits | Bulk-mismatch alerts | Mixed-tenant ID lists |
| 20 | Export and signed-URL leakage | Export link shared or reused after membership revoked | Re-validate at generation and download; short-lived links; revoke on membership change | Export/download audit | Revoke membership then use link |

---

## 23. Backup, Recovery and Data Retention

- Platform backups/PITR depend on the hosting plan — **verify; do not assume** (§13.5).
- Under a shared schema, a full-database backup **cannot restore a single tenant** without a purpose-built process. Tenant-level export and restoration are therefore **not available** merely because backups exist. A tenant-scoped logical export (for offboarding and data return) is a distinct capability whose inclusion in the current version is OPEN (MT-D11); it is not part of confirmed scope and must not be silently built or silently promised.
- Restore validation must include isolation checks (restored data must not reintroduce records into the wrong tenant).
- Offboarding and permanent deletion follow the lifecycle (§16); backup copies of deleted tenants persist until backup retention expires — a policy fact that must be stated to institutions if deletion promises are made.
- **No retention periods or legal requirements are asserted here.** Retention, legal hold, and regulatory obligations (e.g., student-record regulations) are OPEN and need an approved decision.

---

## 24. Performance and Scalability

Principles only; no new infrastructure.

- Lead indexes with `organization_id`; verify query plans for the largest-tenant case, not the average.
- Expect skew: one university may hold more data than hundreds of colleges. Test with a deliberately skewed dataset.
- Peak patterns (attendance windows, examination periods, result publication, report generation) concentrate load; mitigate with per-tenant rate limiting, job fairness, and pagination — not new data stores.
- Mind connection-pool limits with the hosted pooler; RLS-in-transaction raises per-request cost (measure in the spike).
- Declarative partitioning or tenant relocation is an option for extreme tenants **later**, with evidence; not now. No microservices, Kubernetes, multi-region databases, or additional data stores without a demonstrated requirement and explicit approval.

---

## 25. Tenant Isolation Test Strategy

Tests must be **automated and run in CI; production authorization of tenant-isolation work requires them passing.** *None of these tests exist yet — there is no codebase.*

**Harness:** two (later three) seeded tenants with **structurally identical** data, so a leak shows up as wrong-but-plausible data. Every tenant-scoped route is exercised as tenant A against tenant B's IDs. A route registry test fails when a route lacks a declared tenancy class (§14).

| Category | Cases |
|---|---|
| **Positive** | User accesses own-tenant data; Institution Admin accesses permitted institutional resources; Faculty accesses assigned resources; configured oversight works as configured; an explicitly granted cross-tenant operation works within its exact scope |
| **Negative — access** | A cannot retrieve/update/delete/export/search B's records; a modified organization ID or resource ID grants nothing; role from A unusable in B; suspended tenant blocked; revoked membership blocked immediately; cross-tenant composite reference rejected; Super Admin cannot read institutional content without a valid grant; foreign IDs return responses indistinguishable from nonexistent |
| **Negative — async/files/cache** | Job cannot cross tenants; mismatched payload fails closed; cache entry cannot leak; file URL cannot bypass authorization; export link dies on revocation |
| **Database** | Cross-tenant FK rejected; tenant-aware uniqueness correct; repository coverage over all models; RLS (if adopted) verified independently of the application layer with a non-privileged role; connection reuse cannot leak context |
| **Concurrency** | Parallel requests from different tenants stay isolated; context never persists across requests; concurrent jobs keep their own context; tenant switching (if enabled) cannot leak state |
| **Governance** | Raw client usage outside the data-access library fails lint; every `organization_id` model is enforced; no AI/billing/plan fields exist in the schema |

---

## 26. Open Decisions and Cross-Document Conflicts

### 26.1 Open architectural decisions

"Before schema" = must be resolved before any tenant-owned schema is finalized.

| ID | Topic | Current evidence | Options | Recommendation | Status | Decision owner | Dependencies | Before schema? |
|---|---|---|---|---|---|---|---|---|
| **MT-D01** | Affiliated college ownership (ADG-1) | RBAC doc: college is its own scoped unit, not a department; silent on tenant vs unit | A independent tenant + grants / B unit under parent | **A** | **RECOMMENDED** (product decision OPEN) | Product Owner + Architecture | D-12 hierarchy and D-03 membership coordination; sets the boundary for MT-D18 | **Yes** |
| **MT-D02** | Physical isolation model (ADG-2) | Tenant ownership and server-side enforcement confirmed | Shared schema / schema-per-tenant / database-per-tenant | Shared database and schema | **RECOMMENDED / OPEN** | Architecture | D-02, D-06 | Yes |
| **MT-D03** | RLS adoption | None; not enabled | Adopt now / adopt after spike / do not adopt | **Spike, then adopt as defense-in-depth if viable** | **OPEN** | Architecture | MT-D02, MT-D05, MT-D21 | **Yes** (needs `organization_id` on child tables) |
| **MT-D04** | Multi-institution membership (ADG-3) | Launch multiplicity unresolved | One organization / split identity and membership with one active / multi with switching | Separate identity and membership; approve launch cardinality separately | **OPEN** | Product Owner + Architecture | D-03, MT-D07, MT-D19 | Yes |
| **MT-D05** | Prisma tenant-context mechanism and transactions | Repository enforcement required | Scoped repositories, Prisma extension or reviewed combination | Spike for context propagation and transactions | **OPEN** | Architecture | D-19; coordinate with D-05 if RLS is evaluated | Before tenant repositories |
| **MT-D06** | Tenant resolution at the edge | None | Common domain / subdomains / custom domains | **Common app domain; subdomains later** | **RECOMMENDED** (custom domains DEFERRED) | Architecture | Auth doc | No (optional slug field) |
| **MT-D07** | Identity uniqueness & membership lifecycle | None | Global login identifier vs per-org; institution IDs per org | Global identity identifier; per-org institutional IDs | **OPEN** | Product Owner + Architecture | MT-D04 | **Yes** |
| **MT-D08** | Support-access workflow | `SCOPE-AND-BOUNDARIES.md`: Requires Product Decision; no standing access | See §11.3 | Model in §11.3 | **OPEN** | Product Owner | Audit design | No (before Super Admin tooling) |
| **MT-D09** | Tenant lifecycle states, suspension semantics, retention | Suspend/offboard exist; retention OPEN in RBAC doc | See §16 | Fail-closed suspension | **OPEN** | Product Owner | MT-D14 | No |
| **MT-D10** | Provisioning process & required initial config | Super Admin creates; onboarding verified | See §16.2 | As §16.2 | **OPEN** | Product Owner | MT-D09 | No |
| **MT-D11** | Tenant-level export & restoration | Not in confirmed scope | Build later / manual process | Do not promise; decide before onboarding real institutions | **DEFERRED** (needs decision) | Product Owner | MT-D09 | No |
| **MT-D12** | Final ownership classification per entity | Logical model is in draft | Per §6.2 | Use §6.2 as input to the model review | **BLOCKED** pending final ownership decisions in `DATA-MODEL.md` | Architecture | DATA-MODEL.md | **Yes** |
| **MT-D13** | Job tenant-context contract | Queue responsibilities remain pending D-08 | Compare proposed scoped job contracts | See §17 | **RECOMMENDED** | Architecture | MT-D05, D-08 | Before tenant-aware background execution |
| **MT-D14** | Suspension effect on auth/sessions/pending jobs | None | §16, §8.4 | Per-request status check; fail closed | **RECOMMENDED** | Architecture | MT-D09 | No |
| **MT-D15** | Storage provider and isolation implementation | No provider confirmed | Provider-neutral controls in §18 | Choose provider, apply §18 | **OPEN** | Architecture | — | No |
| **MT-D16** | Cache/key conventions | None | §19 | §19 | **RECOMMENDED** | Architecture | — | No |
| **MT-D17** | Composite-FK policy | None | Composite everywhere / selective / none | **Composite by default; justified exceptions** | **RECOMMENDED** | Architecture | MT-D02 | **Yes** |
| **MT-D18** | Affiliation grant model | None | Enumerated grants / broad scopes | Enumerated, auditable grants | **BLOCKED** on MT-D01 | Product Owner | MT-D01 | Yes if A |
| **MT-D19** | Device tokens and push under multi-membership | None | Identity-level / membership-level | Decide with MT-D04 | **BLOCKED** on MT-D04 | Architecture | MT-D04 | No |
| **MT-D20** | Platform aggregate disclosure thresholds | None | Thresholds / none | Define thresholds | **OPEN** | Product Owner | — | No |
| **MT-D21** | Hosting compatibility | PostgreSQL confirmed; provider pending | Validate candidate roles, pooler, recovery, data API exposure | Verify before schema/RLS adoption | **OPEN** | Architecture / hosting owner | D-05, D-06 | Yes for RLS/role enforcement |

### 26.2 CONFIRMED baseline relied upon

| Statement | Source |
|---|---|
| `organization_id` is the tenant ownership identifier; tenant isolation is enforced server-side and at the repository layer | `SCOPE-AND-BOUNDARIES.md` (Purpose; Architectural Boundaries); project overview |
| No module may introduce cross-institution data access unless explicitly confirmed | `SCOPE-AND-BOUNDARIES.md` (Data Boundaries) |
| Super Admin: platform scope, no automatic access to institution-internal records; support access must be audited and time-boxed | `SCOPE-AND-BOUNDARIES.md`; `ROLE-PERMISSION-MATRIX.md` §17 |
| Institution Admin is confined to its own institution | Both documents |
| Designations/titles are not system roles; HOD is an additional responsibility | Both documents |
| Next.js App Router over REST to a NestJS modular monolith with Prisma and PostgreSQL; Redis, Docker and Nginx selected | [Technology stack](../05-decisions/ADR-001-TECHNOLOGY-STACK.md) |
| Notification Engine and near-real-time leave-related triggering | Product scope. Queue responsibilities and delivery providers remain separate pending decisions. |
| Billing-agnostic core entities; no plan-based authorization | `SCOPE-AND-BOUNDARIES.md` (Billing & Commercial Model) |
| AI exclusion (verbatim in §3.1) | `SCOPE-AND-BOUNDARIES.md` (AI Boundary) |

### 26.3 Cross-document issues and review dependencies

| ID | Documents | Statements | Implication | Owner to resolve |
|---|---|---|---|---|
| **C-01** | `ROLE-PERMISSION-MATRIX.md` §6, §5.3 vs this document | Scope levels include both **College** and **Institution** plus **Parent University/Affiliation**; Institution Admin "scoped to College" in Model C. Compatible with *either* tenant model | Under ADG-1 = A, "College" scope = the college's own Institution scope and "Parent University/Affiliation" is grant-mediated, not tenant-crossing; under B, "College" is a unit scope needing in-tenant isolation tests | Product Owner (ADG-1), then RBAC doc owner |
| **C-02** | Permission matrix §12.2/§13 | Review of university-set examination actions is conditional on role approval and explicit resource/action scope | Cross-organization actions require an explicit grant. The exact authority remains pending under D-01 and D-07. | Product Owner and architecture |
| **C-03** | Super Admin boundaries | User Management scope is limited to Institution Admin accounts. Platform institution-account settings are separate from tenant operations. | Approved platform actions only. Support workflow remains open. | Product Owner (D-14) |
| **C-04** | All five companion drafts in §2.2 | Drafts now cover token binding, organizational ownership, composite keys, application boundaries, and API conventions | Cross-document review and approval remain pending. Reconcile contracts and open decisions before implementation. | Engineering Manager (sequence in §27) |
| **C-05** | PostgreSQL hosting | Supabase is a candidate. PostgreSQL is confirmed. | Host-dependent RLS and recovery decisions remain pending. | Architecture (D-06) |
| **C-06** | `SCOPE-AND-BOUNDARIES.md` (Leave Management data strictly institution-scoped) vs ADG-1 = A | A person may hold a leave record at a college and a role at the university | Under A, leave data never crosses tenants; any parent view must be an explicit aggregate grant | Product Owner |

The [decision register](../05-decisions/README.md) maps the MT-D entries in §26.1 to approval priorities and owners. Ownership, membership, support and affiliation access remain pending.

---

## 27. Required Sequence and Approval Gate

1. **Review this multi-tenancy draft and the five companion drafts** listed in §2.2.
2. **Resolve the foundation gates** in the [decision crosswalk](../05-decisions/README.md#decision-crosswalk). D-01, D-02, D-03 and D-12 precede dependent ownership/schema work. Record D-05 adoption or explicit deferral, MT-D12/MT-D17 integrity choices and D-06 hosting compatibility for the affected database design. Authentication, repository, grant and support gates are scoped to their implementation paths.
3. **Align `DATA-MODEL.md` and `SCHEMA-CONVENTIONS.md`** with §6, §13.
4. **Align `AUTH-AND-AUTHORIZATION.md` and `API-CONVENTIONS.md`** with §8–§10 and §14. Review `SYSTEM-ARCHITECTURE.md` against the application and data-access boundaries in §8.3 and §13.
5. **Obtain architecture approval before implementing tenant isolation.**

No application code, Prisma schema, migrations, APIs, or authentication behavior should be created or changed before step 5. This document describes none of them as existing.

---

## 28. Self-Validation Record

| Check | Result |
|---|---|
| Architecture document status | This draft and its five companion drafts are present for review |
| Sources and approval status | The product references and companion drafts are identified in §1 and §2.2 |
| `organization_id` used consistently as the canonical tenant identifier | Yes; no `tenant_id` introduced |
| Tenant ownership, hierarchy, affiliation, oversight, delegation, data-sharing kept distinct | Yes (§7.2) |
| Affiliated-college decision not invented | Yes — ADG-1 is RECOMMENDED/OPEN |
| Identity and membership distinct; RBAC and tenancy separate layers | Yes (§9, §10) |
| Super Admin and Institution Admin boundaries match product scope | Yes (§11) |
| No unconfirmed modules/roles, billing, or AI added | Yes (§3) |
| PostgreSQL and Prisma | Confirmed. Hosting and RLS remain pending. |
| API, repository, jobs, cache, storage, reporting, audit, threats, tests covered | Yes (§14–§25) |
| Open decisions explicit with statuses | Yes (§26.1) |
| Code, schema, migrations, APIs, auth, guards modified | **No** — documentation only |
| Tenant-isolation tests exist | **No** — none exist; specified only |
