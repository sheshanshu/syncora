# Syncora P0 architecture decision workshop

**P0 PRODUCT OWNER DIRECTIONS RECORDED — PENDING FORMAL ARCHITECTURE APPROVAL — NOT AUTHORIZED FOR IMPLEMENTATION.**

**Approval preparation.** The Product Owner selected all four directions. The selection notes and updated scenarios below are the current workshop record. The alternatives and earlier recommendations are retained as historical analysis. The [consolidation report](P0-DECISION-CONSOLIDATION-REPORT.md) records the architecture review and future source corrections. The [canonical register](../05-decisions/README.md#open-decision-register), [P0 briefs](P0-DECISION-BRIEFS.md), [product scope](../01-product/SCOPE-AND-BOUNDARIES.md) and [permission matrix](../01-product/ROLE-PERMISSION-MATRIX.md) are unchanged.

## A. Executive summary

The four directions work together: independently owned university and college tenants remain separate within one shared PostgreSQL database and schema. A global person may hold multiple enabled memberships, while each protected institutional operation requires one validated context. Each tenant configures its own typed internal hierarchy with one structural parent per non-root unit. Review dependent proofs and contracts before formal approval.

**Suggested 90-minute formal review:** Confirm the four selections and applicable institution examples. Spend 20 minutes each on ownership and identity, 15 each on hierarchy and database isolation, and use the remaining 20 minutes to review evidence, conditions and implementation gates. Record future sign-off in the [formal approval record](FORMAL-APPROVAL-RECORD.md).

## B. Decision-by-decision analysis

### D-01 · Affiliated college ownership

**PRODUCT OWNER DIRECTION: SELECTED — PENDING FORMAL ARCHITECTURE APPROVAL**

**Selected direction:** Option 2 — Independent Tenant Ownership with Parent-Child Organizational Association.

A university and each independently managed affiliated college own records, memberships and operations in separate tenants. The parent-child association is a separate inter-organization relationship. It confers no ownership, sibling access or parent access. Ending an affiliation leaves ownership intact unless an approved migration changes it.

**Approval owner, unresolved conditions and evidence:** Product Owner + Architecture. Confirm independent ownership and approved parent examination/aggregate use cases; D-07 governs scoped grants, D-14 platform support and aggregate disclosure, and D-17 cross-lifecycle effects. Validate independently owned records, denial of sibling and unauthorized parent access, grant expiry/revocation and affiliation changes.

The following comparison preserves the pre-selection analysis.

[Canonical decision](../05-decisions/README.md#d-01) · [ADR-003](../05-decisions/ADR-003-ORGANIZATION-OWNERSHIP.md) · [Tenant model](../03-architecture/MULTI-TENANCY.md#51-decision-adg-1--affiliated-college-ownership)

**Problem.** One university may exercise academic oversight of several colleges without owning their student or faculty records. Another may operate an internal college as part of the same institution. A tenant boundary must follow approved ownership rather than a label such as “college,” shared branding, or examination authority.

**Existing recommendation under challenge.** Give independently managed affiliated colleges their own tenant. Use internal organizational units for the university's own campuses and departments. Represent affiliation separately. This assumes independent colleges can be provisioned and administered separately, that they remain responsible for their records, and that parent oversight can be stated as narrowly scoped operations.

| Option | Where it works | Trade-off and migration exposure |
| --- | --- | --- |
| **A. Independent tenants for independently owned colleges** | Colleges manage their own users, academic records and administration; the university needs specified examination or reporting actions. | Limits sibling exposure, but requires separate onboarding and D-07 grants for external actions. A parent-operated college with a single approved owner does not justify an independent tenant by name alone. |
| **B. Colleges as internal university units** | The university is the accountable operator and record owner; the college is administered within it. | A shared tenant makes cross-unit workflows simpler but puts more weight on unit scope and prevents tenant isolation from separating siblings. Extracting an autonomous college later needs ownership, identity, file, access and historical data reconciliation. |
| **C. Explicitly support both affiliated ownership modes** | Launch includes verified, materially different ownership classes that cannot be represented by ordinary internal units plus independent institutions. | Adds two administration, reporting and test pathways. Changing the class after onboarding is a governed migration, not a setting toggle. Review this option only if launch evidence warrants it. |

**Distinctions.** Ownership defines who holds the operational record. Hierarchy positions units under a single tenant. Affiliation links institutions. Oversight is a business purpose. A cross-organization grant expresses a specific approved action against a bounded resource and recipient; it leaves ownership intact.

Under A, a parent actor's access to college-owned examination submissions, student-level verification, result review, permitted corrections, record-level exports or institution-owned report inputs requires an explicit grant **if that operation is approved at all**. Specify the receiving actor, institution, resource set, action, expiry, revocation and audit. A university-owned exam record can be accessed under ordinary university scope; reading the college submissions it references is a separate authorization step. Approved aggregates require disclosure rules and do not confer access to input rows. Under B, parent actions need explicit unit scope even when they stay inside one tenant.

**Minimum approval evidence.** A representative ownership and admin roster for independent and parent-operated cases, responsibility for retention and corrections, a worked parent examination workflow, and an autonomy/disaffiliation example. Identify which launch actions rely on D-07. D-02, D-03 and D-12 consume the resulting boundary. Product and Architecture approve ownership and name any exceptions; they do not approve grant details by approving ownership alone.

### D-02 · Database isolation strategy

**PRODUCT OWNER DIRECTION: SELECTED — PENDING FORMAL ARCHITECTURE APPROVAL**

**Selected direction:** Option A — Shared PostgreSQL Database and Shared Schema.

All organizations use one PostgreSQL database and a shared application schema. Tenant-owned records carry canonical `organization_id`. Appropriate tenant-aware composite references enforce same-organization integrity independently from repository filtering and authorization. Missing or invalid context fails closed.

**Approval owner, unresolved conditions and evidence:** Architecture with Operations and Product input. Confirm isolation controls, representative workload and recovery targets. D-19 governs repository and cache enforcement, D-05 RLS evaluation, D-06 hosting/pool compatibility, and D-17 lifecycle and recovery. Require evidence for joins, batches, writes, concurrent transactions, jobs, caches, reports, backups and restores.

The following comparison preserves the pre-selection analysis.

[Canonical decision](../05-decisions/README.md#d-02) · [ADR-004](../05-decisions/ADR-004-DATABASE-ISOLATION.md) · [Schema conventions](../03-architecture/SCHEMA-CONVENTIONS.md)

**Problem.** Choose how PostgreSQL physically isolates data while preserving independently enforced permissions, tenant consistency, and recoverability at expected load. The database model does not pick a hosting provider; evaluate provider, pool and role capabilities under D-06.

**Existing recommendation under challenge.** Use one shared database and schema. It assumes the team can consistently cover every access path with tenant-aware repositories and composite integrity, isolate operational workloads, and meet recovery obligations without promising tenant-specific restore at launch.

| Option | Advantages | Risks and transition cost |
| --- | --- | --- |
| **A. Shared database, shared schema** | One Prisma model and migration stream. Tenant-scoped relational constraints and indexing are straightforward to reason about once ownership is explicit. | Shared blast radius and noisy neighbors. A missed repository scope can leak data. A database backup alone cannot restore a single college. Moving one tenant later requires a verified, complete graph of rows, references, files and jobs. |
| **B. Shared database, separate schemas** | Schema namespaces can limit some classes of shared-table mistakes if routing and roles are correct. | Same instance and pool can remain shared. Repeated migrations, cross-schema reporting and Prisma routing need proof. Moving an existing tenant involves data plus application/migration changes. |
| **C. Separate database per organization** | Separate provisioning, connection boundaries, restore and tenant scaling can meet stronger isolation or recovery needs. | Higher routing, connection, migration and monitoring burden. Cross-organization reports and authorized operations span separate stores. Reconciling tenant models and event history requires additional process. |

**Control obligations under A.** A validated session or job context selects `organization_id`. Tenant-owned child references should enforce same-organization targets through reviewed composite keys. That prevents inconsistent relationships; it does not constrain arbitrary reads. Prisma needs a scoped repository contract for reads, writes, joins, counts, nested resources, transaction boundaries and reviewed exceptional queries. A missing context fails closed. Jobs revalidate tenant, actor or recipient as applicable, and resource at execution. Cache partitioning includes tenant and needed authorization dimensions, with invalidation on revocation and scope changes. Record-level cross-organization reporting needs authorized scope. Safe aggregate disclosure belongs to D-14 and cannot expose underlying records.

**Evidence before choosing A.** Confirm ownership classifications, compatible constraint patterns, representative tenant volume and skew, expected growth, acceptable recovery time and data-loss tolerance, and whether required tenant recovery would force B or C. Architecture must record how D-05 is evaluated or deferred; the approval of A does not approve RLS.

**Minimum evidence before production.** Demonstrate same-tenant reads and writes and rejected cross-tenant relationships against a representative Prisma application role. Exercise scoped joins, batch paths, exports, jobs, cache isolation, revoked grants and suspended tenants. Verify pooled concurrency and transaction rollback with the intended host/role configuration; if RLS is adopted, separately pass [ADR-006](../05-decisions/ADR-006-POSTGRESQL-RLS.md) for the candidate deployment. Measure representative and skewed tenant workloads, query plans, latency and queue contention against approved targets. Verify backup restoration in an isolated environment and check ownership, files and reconciliation without exposing other tenants. Keep tenant-level export or restore deferred unless explicitly approved under D-17 and MT-D11. D-05, D-06, D-17 and D-19 govern the associated evidence and operations.

### D-03 · Identity and organization membership

**PRODUCT OWNER DIRECTION: SELECTED — PENDING FORMAL ARCHITECTURE APPROVAL**

**Selected direction:** Option C — Global Identity with Multiple Enabled Organization Memberships.

One global identity per person under an approved linking policy, with independently administered memberships that may be enabled simultaneously. Explicit entry or switching establishes a fresh validated context. Each protected institutional operation uses one membership and organization. Suspending one membership invalidates its access while preserving other valid memberships.

**Approval owner, unresolved conditions and evidence:** Product Owner + Architecture. Resolve email/phone verification, login uniqueness, duplicate linking and recovery, per-tab/device/concurrent session behavior, and revocation propagation under D-04, D-15, D-17 and D-19. Validate three memberships with distinct authority, switching, stale caches, scoped jobs and notifications, and suspension of only one membership.

The following comparison preserves the pre-selection analysis.

[Canonical decision](../05-decisions/README.md#d-03) · [ADR-005](../05-decisions/ADR-005-IDENTITY-AND-MEMBERSHIP.md) · [Identity and lifecycle](../03-architecture/AUTH-AND-AUTHORIZATION.md#identity-membership-and-lifecycle)

**Problem.** A person's identity, eligibility to act in institutions, and active organization context are different. A global identity is the account principal. Membership is its status-bearing relationship with an organization. System role groups approved actions, permission authorizes an action, and scope limits the resources. Designation is the local title; responsibility is an assigned duty. Neither grants permissions. A validated session or request context identifies the single organization and membership under which an ordinary protected operation runs.

| Option | Launch behavior | Future cost and security effect |
| --- | --- | --- |
| **A. One organization per identity** | Simple institution-specific enrollment. The same person in another institution may need a separate account. | Later global linking affects recovery, institutional records, identity uniqueness, audit and role assignments. Existing duplicates cannot be merged on email alone. |
| **B. Global identity and separate memberships, one enabled membership at launch** | Keep pending and historical relationships, but enable access through only one membership at a time. No general-purpose organization switch. | Lower launch context complexity. The limitation is unnecessary if concurrent visiting-faculty work is mandatory. Plan migration to C as a policy **and** client/session/job/cache change, even when membership cardinality is already represented. |
| **C. Global identity, multiple enabled memberships with explicit selection** | Each protected request still uses one validated context. A person can perform approved work in multiple institutions through explicitly selected bindings. | Handles confirmed simultaneous duties. Requires switch/selection rules, step-by-step isolation evidence, clear UX, scope-safe cache changes and decisions about simultaneous sessions and notifications. |

**Historical recommendation, superseded by the Product Owner selection.** The workshop previously favored B if launch did not require simultaneous usable memberships. The Product Owner selected C. The historical comparison still illustrates the additional session, client, job, cache and audit controls required. The option label “Visiting Faculty” describes a local appointment and creates no new system role.

**Minimum approval evidence.** Launch role/institution roster, explicit cases for simultaneous duties, worked invitation, contact change, recovery and transfer flows, and synthetic examples of the desired suspension and revocation outcome. Approve the identifier and verification policy, including email versus phone use and handling of shared or recycled contacts. Confirm what users and admins may see when an invitation matches an existing account. D-04 and D-15 depend on the active context and session choice, D-11 on membership-scoped assignments, and D-07 on authorized actor binding. Product and Architecture approve launch eligibility and identity behavior together.

### D-12 · Organizational hierarchy

**PRODUCT OWNER DIRECTION: SELECTED — PENDING FORMAL ARCHITECTURE APPROVAL**

**Selected direction:** Option B — Configurable Typed Hierarchy with One Structural Parent.

Each non-root unit has exactly one structural parent in its organization. Optional and custom approved types are supported. Cross-cutting links are separate non-structural associations with no automatic permissions. Reorganization preserves effective history and reviews affected assignments, responsibilities, delegations and access.

**Approval owner, unresolved conditions and evidence:** Product Owner + Architecture. Approve allowed roots, custom unit type and parent/child validation, retained history, and move/merge/split/deactivation policies. D-11 governs assignment details and D-19 scope invalidation. Validate cycles, cross-tenant links, reorganization audit and scoped access before and after change.

The following comparison preserves the pre-selection analysis.

[Canonical decision](../05-decisions/README.md#d-12) · [ADR-013](../05-decisions/ADR-013-DESIGNATION-AND-STRUCTURE.md) · [Hierarchy lifecycle](../03-architecture/DATA-MODEL.md#organizational-hierarchy-lifecycle)

**Problem.** Represent actual institutional structures without choosing a universal depth or letting organizational position imply permission. A structural parent organizes a unit within one tenant. An affiliation links independently owned organizations. A service, academic, location or reporting association can connect entities without changing structural parent or ownership.

| Option | Fit and security | Reorganization and future cost |
| --- | --- | --- |
| **A. Fixed hierarchy** | Straightforward for institutions sharing the same sequence. Real exceptions can encourage fake units and ambiguous permission scope. | Structural changes often require conversions or special-case policy, making historical scope hard to explain. |
| **B. Configurable typed hierarchy, one structural parent** | Supports optional levels and approved institution-defined unit types. A single path simplifies history, cycle checks and scope interpretation. Represent cross-cutting relationships as named associations. | A unit split, merge or move still needs effective dates, scope review, and retention of historical references. If genuine dual structural ownership drives launch permissions, named associations may be insufficient. |
| **C. Generalized organizational graph** | Supports several structural parents, with explicit edge semantics, cycle prevention and conflict rules. Shared reachability alone cannot grant access. | More complex moves, branch-specific scope, audit reconstruction and tests. A graph retrofit needs approved edge semantics and migrated historical assignments. |

**Existing recommendation under challenge.** Use B if each unit can name one accountability parent and express its other links as associations. Decide roots, allowed types and parent/child pairs, optional levels, depth limits, custom types, and how a unit can be moved, merged, split, deactivated or reactivated. Reject cycles, self-parenting, cross-tenant parentage and moves below descendants. Parent scope includes child-unit resources only when a reviewed permission explicitly says so. A reorganization must preserve tenant ownership and historical links and trigger review of teaching, designation, duty, delegation and access assignments. Reject an unchecked permission expansion and invalidate superseded scope under D-19.

**Minimum approval evidence.** Representative university, college and school diagrams with multiple campuses or service associations where relevant; one possible multiple-parent counterexample; and worked move, merger and split examples showing dated academic links and access before and after. Product and Architecture approve the proposed structure, root/type validation and authorization effects. D-11 assignment units, D-19 scope invalidation and hierarchy-backed permission design depend on the result.

## C. Real-world institutional scenarios

### Ownership and oversight

| Scenario | Workshop result under the proposed model |
| --- | --- |
| Independently managed affiliated college | A separate tenant owns student, faculty and academic records. A college admin acts under explicit college membership and scope. The affiliation gives the university no access. |
| College fully administered by its parent | Confirm the actual record owner. An ordinary university-owned internal unit follows D-12. The selected D-01 direction covers independently managed affiliated colleges; borderline ownership requires review before provisioning. |
| Several affiliated colleges | Keep each independent college separate and evaluate authorized actions per college. One college's grant never authorizes access to another, and aggregate counts must follow disclosure controls. |
| University with its own campuses and departments | One university tenant can contain many units. Internal unit scope supports administration without multiplying tenants for campuses. |
| College becomes autonomous | If it already owns its records, update the affiliation/lifecycle relationship without moving those records. Revoke or expire obsolete access. If formerly university-owned, a change of ownership requires a separately approved and verified migration. |
| Independent college ends affiliation | End or revoke grants that depend on the relationship, invalidate active access and job context, and preserve history and evidence of authorized prior actions. |
| Parent reviews examinations | Read only approved submissions or summaries for named colleges through a bounded D-07 grant. Publishing, correction, export, non-exam content, and underlying aggregate rows require separate approved authority. |

### People and membership

| Scenario | Expected behavior under selected D-03 Option C |
| --- | --- |
| Student in one college | One enabled membership, tenant-scoped student access, and one validated request context. |
| Faculty at two institutions | Both memberships may remain enabled. Explicit selection establishes separate request context and each institution's permissions apply only in its own context. |
| Visiting professor | A duty may exist without access. An explicitly approved Faculty membership can be enabled alongside a home membership, with separately scoped permissions. |
| Faculty transfers institution | Establish the new membership only after approval and revoke or end the old active binding under the chosen policy. Keep historic assignments with the former institution. No role or data transfers with the person. |
| Employee holds several titles | Record designation and responsibility assignments independently where allowed by D-11. Titles do not change scope, eligibility or role. |
| Email changes | Verify the change and maintain continuity of the stable identity. Check conflicts and update recovery safely. Do not grant membership based on matching new contact information. |
| Separate invitations create duplicates | Route to verified identity linking or documented manual resolution. Preserve historical provenance and independently validate every membership; do not auto-merge based solely on shared email or phone. |
| Membership is suspended | Stop protected activity for that membership and recheck jobs, caches and downloads. The identity and other valid enabled memberships remain usable. |
| Membership is revoked | Invalidate credentials and access bound to that membership. Preserve other valid memberships and audited history under the approved retention policy. |

### Hierarchy examples and change cases

| Scenario | Workshop result under a typed hierarchy |
| --- | --- |
| University | One branch can model University → Campus → Faculty → Department; another University → School → Academic Unit. Administrative Units can attach where permitted. Faculties, Schools and campuses are optional types. |
| College | College → Department and Administrative Unit are valid illustrative branches. Program can be modeled as an academic domain record associated with a department or as a permitted unit type where policy needs it. |
| School | School → Academic Section, Department and Administrative Unit can fit a shallower model without placeholder university levels. |
| Multiple campuses and shared services | A department can have one accountability parent plus location, service and program relationships where appropriate. Each link has explicit semantics and confers no automatic scope. |
| Department transfers to another Faculty | Preserve the old effective relationship and dated academic history. Explicitly end, retain or reassign approvals and inherited scope; verify old Faculty access no longer applies where revoked. |
| Department merges, splits or is deactivated | Record predecessor/successor and effective dates. Preserve historical assignments and file/audit links. Review active faculty, titles, duties, delegations and resource scope before transferring authority. |

## D. Cross-decision impact and source issues

| Stress case | Result and redesign trigger |
| --- | --- |
| Independent college becomes a university-managed unit | D-01 A handles a change of affiliation, not a transfer of ownership. A tenant-to-unit conversion needs separately authorized data mapping under D-02, identity and membership reconciliation under D-03, and unit scope review under D-12. Revoke obsolete grants, preserve audit provenance, and verify both old and new scope before any cutover. |
| Faculty needs two institutions at once | Selected D-03 C permits simultaneous enabled memberships. Validate each explicitly chosen context and enforce membership-specific actions; a role never transfers automatically. |
| Department moves between Faculties | D-12 B can represent the move within one tenant. D-02 ownership remains unchanged. Existing permission paths require effective dates, explicit review and cache invalidation. A cross-tenant move is an ownership case, not a hierarchy edit. |
| University examines independent colleges' submissions | D-01 A keeps submissions under the appropriate owner. Approve D-07 access for the actor, resource, action and timeframe. D-02 must support scoped paths without turning generic reporting into cross-tenant row access. |
| User switches active organization | Selected D-03 C requires fresh validated binding. D-04 and D-15 define its session and API contract; D-19 prevents stale authorization and cached data from crossing contexts. |
| College becomes autonomous | If independent already, update affiliations and grant lifecycle. If it becomes a new owner, coordinate D-01 ownership, D-02 migration, D-03 memberships and D-12 reference history before authorizing independent operations. |

### Documentation conflicts and review cautions

These observations are recorded here for review. The underlying documents are unchanged.

1. **Independent ownership and parent access wording.** The tenancy draft's C-01 row says parent scope under independent tenants is “grant-mediated, not tenant-crossing.” Its C-02 row, grant contract and the permission matrix instead require an explicit grant for actions across organizations. A grant authorizes a bounded cross-organization action without moving ownership. Ask D-01 and D-07 owners to reconcile C-01 when confirming the launch policy. [Conflict rows](../03-architecture/MULTI-TENANCY.md#263-cross-document-issues-and-review-dependencies) · [Grant contract](../03-architecture/MULTI-TENANCY.md#151-proposed-affiliation-grant-contract) · [Permission scope](../01-product/ROLE-PERMISSION-MATRIX.md#6-scope-model)
2. **Foreign-key guarantees.** The tenancy sketch says carrying ownership on child rows “makes a missing join unable to leak.” Composite constraints reject incompatible stored references, while the repository and authorization contract still govern query and projection access. Require D-19 coverage evidence and review this wording during D-02 approval. [Relational sketch](../03-architecture/MULTI-TENANCY.md#13-database-multi-tenancy-implementation-assuming-adg-2-option-a-is-approved) · [Repository enforcement](../03-architecture/MULTI-TENANCY.md#134-repository-level-enforcement-d-19-proposed-mechanism)
3. **Future multi-membership cost.** The tenancy options describe relaxing the single-active rule as avoiding a migration after an identity/membership split. That can hold for the core relationship but still needs decisions and verification for identifier reconciliation, credential switching, jobs, device/recipient context and cache semantics. Clarify the rollout cost and approve B versus C explicitly. [Membership alternatives](../03-architecture/MULTI-TENANCY.md#53-decision-adg-3--multi-institution-user-membership-in-the-initial-release) · [Package brief](P0-DECISION-BRIEFS.md#d-03--identity-and-organization-membership)

## E. Product owner questions

Keep the historical options as comparison material. Treat the Product Owner selections as recorded direction and answer only the remaining approval and operating questions.

| # | Question and why it matters | Options and consequences | Recommendation for review | Decisions affected |
| --- | --- | --- | --- | --- |
| 1 | **Who owns student, faculty and academic records in each launch college?** Ownership defines isolation and admin accountability. | Independent college ownership gives a hard tenant boundary; university ownership requires internal-unit scope; both launch classes add classification and migration governance. | Use independent tenants for independently owned colleges. Require evidence for a second affiliated ownership class. | D-01, D-02, D-03, D-12 |
| 2 | **What must a parent university do with examination and reporting data?** Oversight does not imply content access. | Approved summaries limit disclosure; scoped verification opens specified records; write/export paths add data and lifecycle responsibilities. Deferral leaves those workflows unavailable. | Start with the minimum confirmed actions and use explicit grant review for individual records or changes. | D-01, D-07, D-14, D-15 |
| 3 | **How should affiliation ending or college autonomy affect records?** The answer separates relationship termination from data transfer. | Retain current ownership and end grants for disaffiliation; approved ownership change requires migration, audit and verified scope reconciliation. | Treat affiliation ending as relationship-only unless ownership separately changes. | D-01, D-02, D-03, D-12, D-17 |
| 4 | **Must launch support tenant-specific recovery or stronger physical isolation?** This changes storage cost and blast radius. | Shared schema simplifies operations with shared recovery; separate schemas increase lifecycle overhead; separate databases make independent restore easier but increase routing and cost. | Use shared schema if approved recovery and isolation targets can be met; escalate a requirement for independent recovery before selecting the model. | D-02, D-05, D-06, D-17, D-19 |
| 5 | **What load and recovery targets must production meet?** Evidence needs measurable acceptance limits. | Approve representative and peak tenant workloads and recovery tolerance; without them, performance and restoration cannot be accepted against launch objectives. | Supply representative small/large tenant profiles, peak academic traffic and explicit recovery time/data-loss tolerance for Architecture and Operations. | D-02, D-06, D-17, D-19 |
| 6 | **Which launch cases exercise concurrent enabled memberships?** This determines what evidence is needed for the selected policy. | Historical options A and B required separate accounts or one enabled membership. Selected C supports simultaneous eligibility with explicit context selection. | Validate concurrent faculty work, three enabled memberships, and isolated suspension. Agree whether separate tabs/devices may maintain distinct contexts under D-04. | D-01, D-03, D-04, D-15 |
| 7 | **What identifies an account when email or phone changes or is shared?** An unsafe link could grant access to someone else. | Globally unique verified login simplifies lookup but may conflict with shared or recycled contacts; organization-context login permits local identifiers but complicates cross-institution linking and recovery. | Use a stable identity. Approve verified login fields and recovery separately. Never infer membership or account linking from contact equality alone. | D-03, D-04 |
| 8 | **Who may accept, suspend, revoke or reactivate a membership?** These choices determine when authority ends, including during transfers. | Confirm current institution-scoped authority; add separately approved roles or escalation only if required. Reassigning a person without closing old context can preserve stale access. | Preserve institution scope, require verified transfer and reactivation, and record reliable invalidation and history. | D-03, D-04, D-13, D-17, D-19 |
| 9 | **Does any unit need two structural parents at launch?** A second parent changes scope semantics. | Fixed levels constrain varied institutions; one typed parent plus associations covers many matrix relationships; multiple parents require explicit path and precedence rules. | Use one structural parent unless a confirmed permission or accountability workflow cannot be modeled with typed associations. | D-12, D-11, D-19 |
| 10 | **Which unit types and reorganization actions are required, and who keeps access afterward?** Changes can affect protected historical records. | Centrally fixed types simplify validation; configurable typed units with constraints preserve flexibility. Moves/splits can preserve historical scope and review current grants, or require an explicit migration when ownership changes. | Allow approved optional/custom types. Retain effective history and explicitly review and invalidate all affected access before the new scope becomes effective. | D-12, D-01, D-11, D-17, D-19 |

## F. Product Owner selected decision set and summary table

| Decision | Selected option and status | Critical assumptions | Unresolved questions | Approval owner | Implementation impact |
| --- | --- | --- | --- | --- | --- |
| D-01 | Option 2 · Independent tenants with parent-child association. **PRODUCT OWNER DIRECTION: SELECTED — PENDING FORMAL ARCHITECTURE APPROVAL** | Ownership and authority remain independent of affiliation | Q1–Q3. Confirm boundary cases and explicit parent grants. | Product + Architecture | Tenant roots and parent access design |
| D-02 | Option A · Shared PostgreSQL database and schema. **PRODUCT OWNER DIRECTION: SELECTED — PENDING FORMAL ARCHITECTURE APPROVAL** | Scoped access, integrity and recovery can be verified | Q4–Q5. Approve evidence and recovery targets separately. | Architecture with Operations and Product input | Physical tenant schema, constraint and recovery baseline |
| D-03 | Option C · Global identity with multiple enabled memberships. **PRODUCT OWNER DIRECTION: SELECTED — PENDING FORMAL ARCHITECTURE APPROVAL** | A session or request can stay bound to one validated context | Q6–Q8. Confirm identity linking, concurrent session behavior and revocation. | Product + Architecture | Identity/membership model and session eligibility |
| D-12 | Option B · Configurable typed hierarchy with one structural parent. **PRODUCT OWNER DIRECTION: SELECTED — PENDING FORMAL ARCHITECTURE APPROVAL** | Additional unit relationships can be non-structural | Q9–Q10. Confirm unit types, roots, move/merge/split and history rules. | Product + Architecture | Hierarchy-backed scopes, effective assignments and related schema |

## G. Implementation blockers

- **D-01** gates ownership and affiliation relationships. Parent record operations also need D-07 and ordinary resource authorization.
- **D-02** gates physical schema, tenant-aware constraints and migrations. D-19 gates protected data access. Provider-dependent work needs D-06; RLS requires D-05 evidence and its own adoption decision.
- **D-03** gates identity/membership schema, invitations, linking and eligibility. Protected session and API work also needs D-04 and D-15.
- **D-12** gates hierarchy schema, unit-backed permissions and reorganization behavior. Titles and duties have their own D-11 review gate, and scope propagation needs D-19.

No approval here authorizes protected implementation. See the existing [implementation readiness](IMPLEMENTATION-READINESS.md) and [dependency map](DECISION-DEPENDENCY-MAP.md).

## H. Approval checklist

- [ ] Product and Architecture identify the reviewed baseline, confirm the four recorded selections and record the conditions, evidence and formal outcomes.
- [ ] Product confirms ownership, autonomy/disaffiliation, parent examination use and unanswered grant questions. Separate the D-07 approval path.
- [ ] Architecture records the physical isolation trade-off, integrity and recovery expectations, and which validation is required before production. D-05 records proof before adoption or explicit deferral; D-06 is separate.
- [ ] Product and Architecture confirm the selected multiple-enabled policy and settle verified linking, transfer, revocation, organization selection and switching, and concurrent session/device behavior.
- [ ] Product and Architecture review structural examples, optional/custom units, parent constraints, historical records, and explicit scope changes during reorganization.
- [ ] Assign owners to the source discrepancies above and record any approval condition that depends on their resolution.
- [ ] Capture Product and Architecture sign-off and implementation blockers in the [formal approval record](FORMAL-APPROVAL-RECORD.md). Leave any unresolved decision pending.

**P0 PRODUCT OWNER DIRECTIONS RECORDED — PENDING FORMAL ARCHITECTURE APPROVAL — NOT AUTHORIZED FOR IMPLEMENTATION.**
