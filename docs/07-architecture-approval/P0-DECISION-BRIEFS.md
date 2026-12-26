# P0 decision briefs

**Approval preparation.** Each recommendation remains pending. Owners and status come from the [central register](../05-decisions/README.md). These four decisions govern the initial schema and authorization foundation.

## D-01 · Affiliated college ownership

[Canonical decision](../05-decisions/README.md#d-01) · [ADR-003](../05-decisions/ADR-003-ORGANIZATION-OWNERSHIP.md) · [Ownership alternatives](../03-architecture/MULTI-TENANCY.md#51-decision-adg-1--affiliated-college-ownership)

| Criterion | A · Independent college tenants | B · Colleges under parent ownership | C · Both models by explicit configuration |
| --- | --- | --- | --- |
| Isolation and autonomy | Each college owns its student, faculty and academic records. College administrators act in their own tenant. | Sibling colleges share a tenant. Autonomy depends on consistent unit-level scope and independent administration rules. | Can distinguish genuinely independent colleges from campuses or internal colleges. A mistaken classification has a wide effect. |
| Oversight and exams | Parent exam review, authorized submissions and cross-institution reports require explicit grants or approved aggregates. Raw academic access stays with the owner. | Parent workflows can stay within one tenant, but need explicit scope. Tenant membership alone cannot authorize parent review or visibility. | Both reporting and examination paths must be validated and tested. Operators must distinguish unit scope from cross-organization grants. |
| Affiliation and migration | Affiliation is independent of ownership. Disaffiliation can end access without moving operational records. Historical grants and audit remain traceable. | Splitting a college out can require classifying and moving records, relationships, files and assignments. | Supports variation at onboarding. Changing a configured ownership class is a controlled migration with reconciliation, audit and reintegration risks. |
| Operations and growth | More institution provisioning and grant governance, with clearer independent administration. | Fewer independent onboarding operations, potentially large tenant workloads and more complex scope inheritance. | Requires two privilege paths, reporting semantics and support playbooks. Highest validation and operational burden for launch. |

**Selected direction and review.** The [D-01 Product Owner decisions](P0-DECISION-RESPONSE-WORKSHEET.md#confirmed-product-owner-decisions) confirm independent tenant ownership, several possible effective-dated university affiliations and exactly one active Primary Administrative Parent. Ordinary internal units still follow D-12. The comparison above is historical. Establishment requires bilateral consent, and termination requires mandatory notice and governance with the relationship active until the approved effective date. Prioritize the [unresolved D-01 questions](P0-DECISION-RESPONSE-WORKSHEET.md#unresolved-product-owner-questions) and validate separate grant and ownership boundaries before formal approval.

**Proposed additions pending review.** The [eight proposed D-01 clarifications](P0-DECISION-RESPONSE-WORKSHEET.md#eight-proposed-d-01-clarifications) add governance, visibility, delegation, scope and cancellation rules. The current exactly-one Primary Administrative Parent direction remains in force. The [autonomous transition finding](P0-ARCHITECTURE-REVIEW-REPORT.md#autonomous-transition-and-the-existing-invariant) proposes a zero-primary outcome only when the final affiliation ends and autonomous classification is explicitly approved at the same instant. D-12 structural parentage and record ownership are unaffected. Review the [open D-01 parameters](P0-DECISION-RESPONSE-WORKSHEET.md#open-d-01-parameters) before finalizing the affected design.

## D-02 · Database isolation strategy

[Canonical decision](../05-decisions/README.md#d-02) · [ADR-004](../05-decisions/ADR-004-DATABASE-ISOLATION.md) · [Physical model comparison](../03-architecture/MULTI-TENANCY.md#52-decision-adg-2--database-isolation-strategy)

| Criterion | A · Shared database and schema | B · Shared database, per-organization schema | C · Database per organization |
| --- | --- | --- | --- |
| Isolation and foreign keys | Shared tables require enforced tenant context and tenant-aware constraints, including reviewed composite FKs. A scope defect can affect multiple organizations. | Schema namespaces can strengthen separation with correctly scoped routing and privileges. Same-organization relationships remain required. | Database routing and credentials can give the strongest physical isolation. Cross-database relations require separate, explicitly authorized coordination. |
| Queries, Prisma and RLS | One relational model and one main migration stream. Scoped queries, indexes and validated joins are mandatory. RLS compatibility remains subject to D-05. | Repeated schemas add routing and mapping complexity; verify Prisma and pool behavior against the candidate topology. Evaluate whether shared tables still need row isolation. | Database/client routing, migrations and access are per organization. Evaluate connection counts, pooled reuse, Prisma lifecycle and any RLS used inside each database. |
| Cost, performance and scale | Lowest initial duplication. Shared workloads require measurement, fair resource use and per-tenant query tuning. | Higher per-schema lifecycle cost and shared instance capacity. Many schemas add operational load and migration fan-out. | Highest provisioning, monitoring and connection overhead. Isolation and scaling can be tailored per tenant. |
| Backup, recovery and migration | A whole-database backup does not itself provide tenant-only restore. Review recovery processes and protect other tenants during restore. | Schema-level recovery may be feasible with validated dependencies. Repeated migrations and restores need coordination. | Independent restore and deployment are more natural, with significant operational tooling and recovery verification costs. |

**Recommendation:** Use A for the initial product, conditional on tenant-aware referential integrity, centralized repository enforcement, a measured workload test and an approved retention/recovery position. Record D-05 adoption or explicit deferral without weakening application authorization. Consider B or C if external obligations, independently verified recovery requirements or measured tenant workloads justify the cost. D-06 evaluates hosts, including Supabase as a candidate.

**Approval question for Architecture:** Approve A, or specify the evidence and constraints that favor B or C. Which ownership relationships must receive composite integrity constraints? What backup and recovery outcomes are required before production, and what triggers reconsideration of physical isolation?

## D-03 · Identity and organization membership

[Canonical decision](../05-decisions/README.md#d-03) · [ADR-005](../05-decisions/ADR-005-IDENTITY-AND-MEMBERSHIP.md) · [Auth draft](../03-architecture/AUTH-AND-AUTHORIZATION.md)

| Criterion | A · One organization per identity | B · Global identity with membership records and one enabled launch membership | C · Global identity with multiple enabled memberships and explicit switching |
| --- | --- | --- | --- |
| Identity and contact uniqueness | Institution-context login is straightforward. The same person may have duplicate accounts; recovery and contact changes must stay scoped. | Shared identity can prevent duplicate accounts if linking and identifier rules are verified. A contact alone gives no membership authority. | Same linking burden plus simultaneous membership and active-context selection. |
| Invitations and recovery | Invite into one institution. Recovery verifies account and institution without disclosing other identities. | Invitation links only after identity and intended membership are verified. Recovery restores identity and independently revalidates access. | Invitations and recovery must handle several memberships without automatically selecting or granting access to another organization. |
| Lifecycle, roles and sessions | Roles belong to the single institution. Future expansion requires identity and session model changes. | Roles are membership-scoped and context revalidates status. Other membership records may exist without usable access. No launch switch workflow is required. | Each protected request still binds to one organization. Switching needs fresh validation, state and cache invalidation, and recipient/device isolation. |
| Flexibility and cross-organization access | Employees or students associated with several institutions need separate accounts. | Preserves a path to expanded membership. Institutional grants still require D-07. | Supports visiting faculty and other approved relations at launch but creates more authorization, UI and test complexity. |

**Recommendation:** Choose B as a proposed launch policy if there is no confirmed need for concurrent usable memberships. Distinguish membership eligibility from active request context. The proposed launch allows one enabled membership; any future switch requires a validated context even when several become enabled. Decide whether login email is unique globally or verified within an institution, how phone is used as a contact or login identifier, and how duplicates or contact changes are handled. Do not treat shared or recycled contact information as sufficient proof for linking, recovery or membership activation.

Identity represents the person. Membership is their status-bearing relationship to an organization. A system role groups granted actions. A designation describes their local title; a responsibility describes an institutional duty. Access still depends on explicit scoped authorization.

**Approval question for Product and Architecture:** Does launch require more than one usable membership? Approve identifier uniqueness, verification, linking and recovery rules, activation and revocation, and any switching UX. If choosing C, identify the actual launch workflows and agree the isolation evidence needed before enabling them.

## D-12 · Organizational hierarchy configuration

[Canonical decision](../05-decisions/README.md#d-12) · [ADR-013](../05-decisions/ADR-013-DESIGNATION-AND-STRUCTURE.md) · [Hierarchy lifecycle](../03-architecture/DATA-MODEL.md#organizational-hierarchy-lifecycle)

| Criterion | A · Fixed hierarchy | B · Configurable typed hierarchy | C · Generalized organizational graph |
| --- | --- | --- | --- |
| Institutional fit | Simple for one sequence, but campuses, university Faculties or internal Schools, and institution-specific administrative forms create exceptions. | Supports optional Faculty, School, campus, department and administrative units, with local types where approved. Colleges and schools can use a shallow hierarchy. | Supports multiple structural parents and matrix relationships. Graph semantics and oversight can be difficult to explain and validate. |
| Constraints and scope | Uniform levels simplify validation but encourage applying one scope definition to unlike institutions. | Define allowed parent/child types, depth, roots and custom rules. Check self-parenting, cycles and cross-organization edges. Scope is explicit. | Requires defined edge types, cycle prevention and unambiguous precedence when branches disagree. Multiple parent paths increase authorization risk. |
| Change and history | Merges and nonstandard units can force schema or policy workarounds. | Supports reviewed moves, mergers, splits and deactivation. Preserve historical ownership and assignments with effective relationships and audit. | More flexible changes, with a higher burden for historical reconstruction and review of derived scopes. |

**Recommendation:** Choose B with a single structural parent per unit as a launch proposal, optional approved roots and local types, and explicitly modeled non-structural associations. Preserve history for campus transfers, merged departments and scope changes. Inspect existing teaching, designation, duty and access assignments before applying changes. An internal hierarchy never creates tenant ownership or grants parent access to child records. Institutional affiliations remain separate.

**Approval question for Product and Architecture:** Are any launch workflows impossible with one structural parent? Approve root and type rules, custom units, depth and parent limits, move/merge/split/deactivation, historical records and how previously granted scopes are reviewed, revoked or reassigned.
