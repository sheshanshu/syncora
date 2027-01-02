# Implementation readiness

## Review applicability and implementation-gate register

**Reviewed 2027-01-01.** Product Owner approval for the exact foundation-only revisions and the readiness-register structure is recorded below. Formal Architecture sign-off, a scoped Security disposition, overall formal baseline approval and separate implementation authorization are pending. The [formal approval record](FORMAL-APPROVAL-RECORD.md) remains the place to record the other formal outcomes.

### Baseline and revision identity

Repository [sheshanshu/syncora](https://github.com/sheshanshu/syncora). Post-merge review verified `main` at `d3901aea1df54dccc66e7c6e07414bef274832bc`. Both PRs are closed as merged. Their historical common base is `7c4b438e1f317bcc05e1ec2a038e28ebc0473bc3`. See the [post-merge evidence and worktree inventory](DEVELOPMENT-START-HANDOFF.md#current-candidate-and-evidence).

| Item | Head and evidence | Review state |
| --- | --- | --- |
| [PR #3 · Disposable validation harness](https://github.com/sheshanshu/syncora/pull/3) | Merge `5d0e73dfb09783d7ceb23c890f418f04a5c4edb9` incorporates PR head `4ea1ea8df2f75168bf25cfd88ee7c34cbf4e3dd7` from `validation/disposable-harness`. | The 166-case local evidence and engineering comment review retain tested implementation `0d612053620dccfc3192326f59c80862a8e5db9f`. RA-01–RA-04 retain applicability reference `00050e3aa1c3cac21cbc904804a54d51c12864fe`. |
| [PR #4 · Application foundation](https://github.com/sheshanshu/syncora/pull/4) | Merge and verified `main` head `d3901aea1df54dccc66e7c6e07414bef274832bc` incorporates `foundation/application-shell` at `50f97c5d4052253302246650a0d09b7f7052bad0`. | [Foundation CI](https://github.com/sheshanshu/syncora/actions/runs/53281744984) passed on the exact merged SHA. The earlier advisory comment and approved product scope retain their original revision. |
| Earlier human review candidate | PR #3 at `81455fca2d323ccb6cfdff43d850c9302b167ea0`. [Sign-off packet](https://github.com/sheshanshu/syncora/pull/3#issuecomment-8251081759) | Historical dispositions remain on record. RA-01–RA-04 below describe their separate applicability to the verified revision set. |

Record new human decisions against the [current approval snapshot](FORMAL-APPROVAL-RECORD.md#current-approval-snapshot). Earlier candidate references below retain their historical meaning.

### Engineering evidence

**PR #3.** The [11-file Windows correction](https://github.com/sheshanshu/syncora/commit/0d612053620dccfc3192326f59c80862a8e5db9f) fixes startup when either default host port is reserved or occupied. The Compose mappings and host-side readers use the same documented shell overrides. The shared resolver checks decimal port ranges and rejects a duplicate port. The defaults remain loopback-only at 55432 and 55434. The native portable target retains its separate port. The migration launcher, Prisma datasource, runtime clients and pooling probe use the selected ports. Database marker, database name, role checks, RLS policies and recovery network isolation retain their previous behavior. Use shell exports consistently across Compose, migration and test commands. Run teardown after interruptions.

[Fixture README and commands](https://github.com/sheshanshu/syncora/blob/0d612053620dccfc3192326f59c80862a8e5db9f/validation/tenant-isolation-harness/README.md) · [Historical 165-case evidence](https://github.com/sheshanshu/syncora/blob/90c1e2b40dadfe2b57d46bc5cb5c4cd275a84cb6/validation/tenant-isolation-harness/README.md#execution-evidence) · [166-case revision-pinned review](https://github.com/sheshanshu/syncora/pull/3#pullrequestreview-6582549064)

| Track | Passed | What the assertions support | Limits and release evidence |
| --- | ---: | --- | --- |
| V-01 · Tenant isolation | 37 | Tenant-qualified reads and mutations, overlapping fixture identifiers, scoped relation and batch outcomes, and refusal of missing or untrusted context. | Each production repository and elevated path still needs D-19 evidence. |
| V-02 · Membership context | 19 | Synthetic global identity, explicit selection and active server-validated membership. Independent organization scope and request context remain isolated. | Browser and SSR sessions, switching, and session renewal need D-03, D-04 and D-15 design and evidence. |
| V-03 · Scoped authorization | 55 | Resource scope, role versus designation, dated delegation, bounded grant issuance and hierarchy moves. | Persisted policy, concurrency, audited grant lifecycle and product authority need review before affected functionality. |
| V-04 · RLS and pooling | 20 | 12 direct RLS tests, seven PgBouncer probes and one port-selection regression. Transaction-local binding, unbound denial and no residual context during backend reuse. | Representative host, roles and pooling load, plus a separate RLS adoption decision under D-05/D-06. |
| V-05 · REST, support and audit | 20 | Normalized missing and foreign responses, scoped output, restricted support, audit outcomes and batch integrity. | The fixture timing probe has no approved equivalence threshold. Review representative timing, privileged access and audit durability before exposing affected paths. |
| V-06 · Lifecycle and recovery | 15 | Old links, cache bindings and jobs stay invalid after membership or tenant reactivation. Cutoff ordering, durable receipt on concurrent retries and quarantined restore/reconciliation ran on synthetic records. | Production retention, external-delivery reconciliation and operational restore objectives remain open. |

**166 passed, zero failed, zero skipped across seven suites** in the 2027-01-01 Windows rerun. The isolated review checkout used Node 24.19.0, pnpm 11.25.0, Docker Compose with PostgreSQL 17.9 and PgBouncer 1.25.2, and loopback host ports 15432 and 15434. The commands were `pnpm db:up`, `pnpm test --json --outputFile=.results/implementation-gate-review.json`, and `pnpm db:down` from the harness. The database confirmed four completed migrations. Teardown left zero project containers, networks and listeners. The 22 separately identified [D-01 runtime tests](D01-VALIDATION-TEST-PLAN.md) remain Not Run and are outside the harness result. The D-01 classification, authority, consent ordering, clock, and recovery questions gate the affected features.

**PR #4.** The root pnpm workspace includes the application and shared packages. Next.js and NestJS consume framework-independent TypeScript contracts. The harness has its own workspace and lockfile. The App Router renders health on the server with a bounded, no-store request and redirect rejection. Loading and unavailable states have text labels, with semantic headings and a polite live region. Responsive styles were inspected. Full browser accessibility conformance has no recorded test result. The API offers public liveness and dependency-free readiness, binds loopback by default, enables security headers, leaves cross-origin access disabled, and sanitizes public errors. The localhost preview has no session, protected route, tenant persistence or deployment capability.

The smoke case starts built services, observes readiness, stops the API, verifies HTTP 200 with the unavailable state on the same web process, and verifies recovery after API restart. Its separate cases cover confirmed binding collisions, invalid configuration, bounded retry and cleanup after assertion failures. Earlier Linux startup or HTTP deadlines remain a P2 monitored reliability concern. Fresh Windows verification and smoke passed on this revision, as did the hosted Linux run. The CI workflow uses a frozen pnpm install, pinned actions and toolchain, read-only contents permission, checkout without persisted credentials, and a job timeout. The evidence supports eligible code review for the declared scope. [Smoke source](https://github.com/sheshanshu/syncora/blob/50f97c5d4052253302246650a0d09b7f7052bad0/scripts/foundation-smoke.test.mjs) · [CI workflow](https://github.com/sheshanshu/syncora/blob/50f97c5d4052253302246650a0d09b7f7052bad0/.github/workflows/ci.yml)

### Review perspectives

An additional Windows `pnpm smoke` run on 2027-01-01 used the already-built, clean PR #4 review checkout at the verified head. All eight cases passed, with zero failures and zero skips. The same preview served reachable, HTTP 200 unavailable, and recovered states, and both ports closed.

| Role | Assessment and decision relevance |
| --- | --- |
| Engineering management | Run role applicability and owner assignment in parallel with protected-slice design. Neither C-01 nor D19-OWN is a direct dependency of the public shell. Keep scope expansion out of the foundation authorization. |
| Principal engineering | The published package dependency direction and independent harness workspaces are sound. Treat repeat smoke deadline failures as engineering evidence to diagnose and retain explicit cleanup for interrupted Compose runs. |
| Application architecture | Keep D-01 affiliation, D-12 structure, D-03 membership and D-07 grants separate. Record the acting organization and resource owner independently. Name the authority and reviewer for each deferred design. |
| Backend | The API readiness endpoint reflects the dependency-free shell. For a protected operation, authenticate, resolve identity, validate selected active membership, then enforce the permission and resource scope before any data access. |
| Frontend | The public server-rendered health panel handles API loss without exposing configuration. Protected UX needs signed-out, no-membership and context-change states, keyboard and screen-reader checks, and server-verified scope changes. |
| Database | Separate referential integrity, application query isolation and optional RLS. The fixture pool proof does not release production queries, migrations, roles or pooling. |
| Application Security | Keep public routes and CI credential controls in the baseline disposition. Commission independent review before affected high-risk implementation, with separate reviewable session, tenant, grant and revocation boundaries. |
| DevOps and CI/CD | Check exact-head results, frozen toolchains and actual resource teardown. PR #3 has local Compose evidence. Production hosting, provisioning and recovery need review of their actual operating targets. |
| Quality and test automation | Bind evidence to each SHA and distinguish local assertions, hosted checks, tabletop results and pending runtime cases. Exercise first protected-slice negative controls and allowed outcomes, then capture traces and teardown evidence. |

### Review applicability

For RA-01–RA-04, the reviewer is **Sheshanshu Kumar (@sheshanshu)** and the confirmation date is **2027-01-01**. The reviewer authored and contributed to both PRs and holds the Product Owner and the previously recorded Database, Infrastructure, and Operations roles for this scope. These are separate scoped self-reviews. Independence is **none**. The evidence supports applicability of prior limited dispositions. Production readiness, tenant persistence, production database design, cross-organization access, Architecture and Security decisions, and external-review requirements remain outside these confirmations.

The reviewed revision set is PR #3 `00050e3aa1c3cac21cbc904804a54d51c12864fe` and PR #4 `50f97c5d4052253302246650a0d09b7f7052bad0`, targeting `main` at `7c4b438e1f317bcc05e1ec2a038e28ebc0473bc3`. The prior scoped Database, Infrastructure and Operations dispositions apply historically to `81455fca2d323ccb6cfdff43d850c9302b167ea0`. The approved harness and its local evidence remain at `0d612053620dccfc3192326f59c80862a8e5db9f`. Both subsequent commits, `d244a5684ac3ad5d1b06bfdbe5b3bedf8a592a5f` and `00050e3aa1c3cac21cbc904804a54d51c12864fe`, change only `docs/07-architecture-approval/IMPLEMENTATION-READINESS.md`. The combined diff changes no application or harness code, fixture migrations, database roles or permissions, Compose services or bindings, or security behavior.

Published records are in the [PR #3 conversation](https://github.com/sheshanshu/syncora/pull/3#issuecomment-8279132088) and [PR #4 conversation](https://github.com/sheshanshu/syncora/pull/4#issuecomment-8279132605). The [formal approval record](FORMAL-APPROVAL-RECORD.md#scoped-revision-applicability-confirmations) tracks the applicability outcomes alongside the pending approvals.

| Decision | Reviewer and historical outcome | Current applicability assessment | Evidence and required confirmation |
| --- | --- | --- | --- |
| RA-01 · Product Owner | PO-FDN-01 approves the exact harness and foundation revisions below and the reviewed register structure at `d244a5684ac3ad5d1b06bfdbe5b3bedf8a592a5f`. [Historical sign-off](https://github.com/sheshanshu/syncora/pull/3#issuecomment-8251225686) | **APPROVED — revision applicability confirmed** for the verified set. | The two documentation commits preserve the approved harness scope and evidence. Review of the newer register content remains separate. PR #4 still matches its approved SHA. All foundation exclusions and the separate approval and authorization gates apply. |
| RA-02 · Database | Scoped fixture migration and role separation. [Prior scoped dispositions](https://github.com/sheshanshu/syncora/pull/3#issuecomment-8254373697) | **Confirmed applicable with conditions** for PR #3 and PR #4’s non-production boundary. | The [port patch](https://github.com/sheshanshu/syncora/commit/0d612053620dccfc3192326f59c80862a8e5db9f) uses consistent port selection for Compose, Prisma, migrations, fixture clients and the PgBouncer probe. Validation rejects invalid or duplicate Compose ports. Loopback, fixture identity and role checks, four disposable migrations and network-disabled recovery are preserved. Tenant schema, D19-OWN and production roles or pooling remain deferred. Prove D-19 independently of RLS and review RLS adoption separately. PR #4 has no tenant persistence. |
| RA-03 · Infrastructure | Local Compose evidence and the public foundation boundary. [Prior scoped dispositions](https://github.com/sheshanshu/syncora/pull/3#issuecomment-8254373697) | **Confirmed applicable with conditions** for both revisions. | The [harness run](https://github.com/sheshanshu/syncora/pull/3#pullrequestreview-6582549064) used loopback alternate ports, passed 166 cases, applied four fixture migrations, and verified teardown. The README gives cleanup steps after interrupted startup. Harness evidence is local. [Foundation CI](https://github.com/sheshanshu/syncora/actions/runs/53118982256) passed on the exact PR #4 SHA, with pinned actions, frozen install, read-only checkout permissions, no persisted checkout credentials, bounded verification and smoke tests. Workspaces remain independent. Defer production hosting, provisioning, representative pooling and performance, deployment and recovery. |
| RA-04 · Operations / Business Continuity | No production deployment or service commitment for the public foundation scope. [Prior scoped dispositions](https://github.com/sheshanshu/syncora/pull/3#issuecomment-8254373697) | **Confirmed applicable unchanged** for both revisions. Formal Operations approval remains outside this foundation-only scope. | PR #3 has disposable data, quarantined recovery and documented cleanup. PR #4 has a local public preview, health API, smoke tests and verification CI. Defer production retention and purge, recovery objectives and restore, external-effect reconciliation, service levels, disaster recovery, monitoring and incident response. |
| RA-05 · Architecture | Advisory technical review. Qualified human reviewer **UNASSIGNED — explicit assignment required**. | **Pending qualified reviewer and signed disposition.** | Use the separate [Architecture evidence and decision record](FORMAL-APPROVAL-RECORD.md#ra-05-architecture-reviewer-request-and-decision-record). |
| RA-06 · Security | Advisory technical review. Qualified human reviewer **UNASSIGNED — explicit assignment required**. | **Pending qualified reviewer and signed disposition.** | Use the separate [Security evidence and decision record](FORMAL-APPROVAL-RECORD.md#ra-06-application-security-reviewer-request-and-decision-record). |

### Impact assessment through the current draft revision

**Post-merge superseding snapshot.** The heading and earlier references are retained for existing links and evidence history. The harness path diff from `0d61205` to merged `main` is empty. The application packages, root workspace, lockfile and workflow match the public foundation head. The main CI run verifies the combined tree. No prior human disposition or test revision changed. Use the verified merged candidate for new signatures.

The two commits through `00050e3aa1c3cac21cbc904804a54d51c12864fe` affect only this register. Commit `84bdc5ae77e16e1f6ff9dc23a6dc1848b01ade19` publishes RA-01–RA-04 in this register and the formal approval record. The delta preserves their scope, evidence and technical assumptions. The engineering assessment supports carrying forward the existing limitations in the reviewer packet. The human dispositions retain their recorded revision and authority. PR #4 remains at its approved SHA with passing hosted CI. The 166 harness cases remain evidence from `0d612053620dccfc3192326f59c80862a8e5db9f`, with zero failed or skipped across seven suites and four fixture migrations. GitHub reports no hosted harness check for that implementation SHA.

The subsequent commits publish the unsigned reviewer packet at `dc0eae62da4bc17c8c81b9467999a44b09acc828`, record Sheshanshu Kumar’s foundation decision authority and conditional intent at `d991ce6bb53cc7268ac227c78a36f002b75a391b`, and add the decision review packet and personal worksheet through `c5f3e2c0b3f2f3b12ddbba595c563fe3f64fc8b9`. Review of the patches found no implementation, evidence or prior disposition change. The later documents add decision preparation and leave RA-05, RA-06, gate ownership, the [FB-FDN-01 outcome](FORMAL-APPROVAL-RECORD.md#foundation-only-baseline-decision-packet) and implementation authorization pending.

### Finding register

All entries updated 2027-01-01. Unless stated otherwise, accountable and technical owners are each **UNASSIGNED — explicit assignment required**. The named roles describe the required responsibility and decision authority. Assigning those roles to people is a separate action.

| Finding and origin | Severity, status and affected revision | Evidence, owner and reviewer requirements | Release and implementation impact |
| --- | --- | --- | --- |
| C-01 · Grant wording. [Published source, §26.3 and §15.1](../03-architecture/MULTI-TENANCY.md#263-cross-document-issues-and-review-dependencies) and [P0 review](P0-ARCHITECTURE-REVIEW-REPORT.md#c-01--cross-organization-grant-wording). | P1 design risk, **Open** at PR #3 SHA above. Documentation inconsistency with no demonstrated production incident. Separate from the D-01 runtime test named C-01. | Accountable role Architecture, technical role D-07 grant design. Product Owner confirms existing policy intent where language affects permissions. Architecture owns canonical source correction and Security reviews. Independent review required before real cross-org access or grant implementation. | Correct the source under reviewer approval. Approve distinct acting organization and record owner, no affiliation-based access, approved aggregate disclosure and scoped audited read-only compliance authority. Verify the permitted path plus denial without a current grant, expiry/cutoff, wrong action/scope, disclosure limits and audited owner identity. Holds grant-backed and dependent parent-report paths. |
| D19-OWN · Ownership-key/query-isolation. [P0 review, §13.1 finding](P0-ARCHITECTURE-REVIEW-REPORT.md#section-131--ownership-keys-and-query-isolation). | P1 design risk, **Open** at PR #3 SHA above. The existing readiness package labels the combined wording risk Critical for affected protected design. | Accountable role Architecture, technical role Database. Database and Architecture validate the schema/query contract, Security validates isolation, and independent review applies to real cross-tenant or privileged access. | Correct the relational overclaim. Use canonical `organization_id`, document owner-bearing tables and constraints, and inventory data access. Prove D-19 without RLS before approving affected tenant persistence, repositories, reports, nested and bulk queries, mutations, raw queries, backfills, workers, and exports. Evaluate RLS separately. |
| HAR-01 · Windows startup | P2 engineering defect, **Resolved** at PR #3 SHA above. | Port reservation caused bind failure before migrations on the earlier checkout. [Correction](https://github.com/sheshanshu/syncora/commit/0d612053620dccfc3192326f59c80862a8e5db9f) and complete Compose evidence. Infrastructure reviewer. Independent review is unnecessary for this isolated fixture change. | Regression checks defaults and invalid input. Successful alternate-port migration, full test and cleanup run. Holds no current foundation capability. |
| HAR-02 · Representative evidence | P2 evidence gap, **Deferred** at PR #3 SHA above. | Fixture timing, role/pool measurements and quarantined recovery cover synthetic workloads. Technical roles Database and Operations. Security, Infrastructure, Database and Operations review as applicable. Independent review required for affected high-risk functions. | Require representative concealment workloads and approved thresholds, production host/role/pool proof if adopting RLS, and recovery plus external delivery reconciliation against approved objectives. Holds corresponding production capabilities. |
| FDN-01 · Smoke timing | P2 reliability concern, **Open, monitored** at PR #4 SHA above. | Earlier Linux attempts reached startup or HTTP deadlines. Clean fresh and hosted runs passed. Technical role CI, Infrastructure reviewer. Routine review is sufficient for the public shell. | Keep first failure diagnostics visible. A reproducible exact-head failure blocks the affected code review until resolved. Current evidence supports eligible review within scope. |
| D01-RT · Lifecycle checks | P1 evidence gap for affected lifecycle, **Open** at PR #3 SHA above. | 22 runtime cases Not Run. Product Owner decides remaining policy authority, Architecture owns design, Database and Security review ordering and effect boundaries. Independent review applies to security-critical lifecycle or revocation. | Approve representation, effective-time and commit-order rules, authority and cancellation handling. Execute the affected cases against an approved candidate before enabling the corresponding workflows. |

#### C-01 resolution plan

The root cause is wording that calls an operation against an independently owned college resource “grant-mediated, not tenant-crossing.” The actor's validated university membership and the record's college owner are different organizations. The grant governs the eligible action. It does not transfer ownership, change the acting context or make the call a same-tenant operation. Incorrect implementation could route the action through ordinary tenant authorization or omit the actual owner from audit. Affected consumers include affiliation-based dashboards, disclosure projections, compliance access and audited grant issuance/revocation.

Review aligned wording across Multi-Tenancy, D-01/D-07 and the existing permission references. Apply the approved aggregate-only baseline and narrowly authorized read-only compliance path. Record explicit current grant authority for the requested action, resource, purpose and window, the ownership result, and attributable audit. Validate allowed aggregate and compliance behavior and fail-closed outcomes at disclosure, expiry, cutoff and revocation. Public shell work and first-party organization selection without grant-backed data do not depend on this wording correction directly. Baseline approval must document this gate and its accountable owner, or resolve it before unconditional approval.

#### Ownership-key and query-isolation resolution plan

The original finding concerns a claim that a composite foreign key “makes a missing join unable to leak.” A same-owner foreign key validates stored references. It cannot constrain the results of an unconstrained query. The source names the relational sketch as the affected example. There is no approved production schema or repository inventory from which to identify exact production files.

Record a reviewed entity and query-path inventory for every path in the proposed slice. Classify tenant-owned, global and explicitly cross-organization data. Demonstrate same-owner reference integrity with tenant-aware keys where required. Separately prove that every permitted path binds validated owner and acting scope under D-19, including joins, nested reads, aggregates, list counts, writes, batch operations and raw or elevated paths. Use overlapping synthetic local identifiers, allowed controls, denied wrong-owner access and no unintended mutations. Review migration/backfill privileges and procedures. For RLS adoption, separately evidence transaction-local context, role boundaries and reuse on the selected pool and host. Require a reviewed query contract before implementing affected protected repositories and tenant schema. Require actual isolation evidence before releasing those paths.

### Deferred gate ownership and release

On **2027-01-02**, Sheshanshu Kumar explicitly accepted **Product Owner coordination** for the three gates below. The acceptance covers coordinating policy clarifications, obtaining qualified nominees and tracking required evidence. Architecture accountability and technical ownership remain unassigned. Each named owner must accept the role before conditional formal baseline approval. All three gates can remain open for a narrowly scoped baseline only after that accountable ownership, the bounded deferral and the release criteria are recorded. The public shell, public health API, shared contracts and workspace tooling have no direct dependency on these deferred capabilities.

| Gate | Product Owner coordination |
| --- | --- |
| C-01 | **Accepted by Sheshanshu Kumar** on 2027-01-02. Coordinate grant-policy clarification and nominations. |
| D19-OWN | **Accepted by Sheshanshu Kumar** on 2027-01-02. Coordinate ownership-policy clarification and nominations for query-isolation work. |
| D-01 runtime | **Accepted by Sheshanshu Kumar** on 2027-01-02. Coordinate lifecycle policy questions and nominations for validation. All 22 cases remain Not Run. |

| Gate | Accountable and technical owner | Required reviews | Affected work and release criterion |
| --- | --- | --- | --- |
| C-01 | Accountable Architecture owner **UNASSIGNED**. D-07 grant-design owner **UNASSIGNED**. | Architecture and Security, Product Owner for disclosure policy, and independent review before real cross-organization access or grants. | Blocks grant-backed access and the affected parent reports. Approve aligned wording and a distinct grant path that preserves actor membership and college ownership, separates aggregates from records, and verifies allowed and denied disclosure, scope, expiry, revocation and audit. |
| D19-OWN | Accountable Architecture owner **UNASSIGNED**. Technical Database owner **UNASSIGNED**. | Architecture, Database and Security, with independent review when privileged or real cross-tenant access is triggered. | Blocks affected tenant persistence and protected data paths. Approve the ownership and query inventories and demonstrate referential integrity and application scope separately on authorized and wrong-tenant reads, writes, joins, aggregates, bulk and raw access, workers, backfills and exports. Run D-19 with RLS off, then evaluate optional RLS separately. |
| D-01 runtime | Accountable lifecycle Architecture owner **UNASSIGNED**. Technical validation owner **UNASSIGNED**. | Product Owner for applicable policy, then Architecture, Database, Security or Operations as identified by each case. Independent review when a high-risk gate applies. | Blocks only the affected capabilities below. Approve the dependency contracts, run the relevant synthetic cases against the candidate, and obtain attributable acceptance of the recorded evidence before enabling that capability. |

Each qualified nominee can return one statement per seat. Supply name, date, evidence of relevant competence, relationship, overlap, scope and exact snapshot. All six responses are outstanding. Holding multiple seats requires eligibility and explicit acceptance for each, with independent review preserved wherever triggered.

| Seat | Acceptance statement to return in the nominee’s own name |
| --- | --- |
| C-01 · Architecture accountable | I accept ownership of reconciling grant authority, independent ownership and disclosure policy. I will obtain the required decisions and hold grant-backed access and affected parent reporting until reviewed evidence meets the release criteria. |
| C-01 · Grant-design technical | I accept responsibility for the D-07 grant contract and evidence for distinct acting scope and record owner, authorized versus concealed disclosure, expiry, revocation and audit. |
| D19-OWN · Architecture accountable | I accept ownership of the canonical ownership contract, query-path coverage and cross-review. I will hold in-scope tenant persistence and access until required isolation evidence is accepted, with a separate RLS decision. |
| D19-OWN · Database technical | I accept responsibility for owner-bearing schema and composite constraints, application predicate inventory, RLS-disabled isolation proof and separate optional RLS evidence using the ordinary application role. |
| D-01 · Lifecycle Architecture accountable | I accept ownership of lifecycle decision dependencies, case-to-capability coverage and review of unresolved cutoff and transition rules. I will hold the affected capability until its release cases are accepted. |
| D-01 · Validation technical | I accept responsibility for the 22-case runtime evidence plan, including synthetic fixtures, deterministic clocks where applicable, transaction ordering and negative cases. I will report actual results against an exact candidate and preserve cases as Not Run until executed. |

#### D-01 runtime release map

All 22 cases are **Not Run**. The [D-01 test plan](D01-VALIDATION-TEST-PLAN.md#43-dependency-key) defines RT (candidate runtime), AUTH (authority controls), CLASS (classification), TX (transaction design), CLOCK (effective-time rules), QUEUE (async/cache), and REC (recovery). The original case criteria and reviewer roles govern. For every row, the named accountable and technical owners remain unassigned as above. Release requires the relevant policy and mechanism decisions, a passing recorded run with the listed evidence, and the applicable reviewer disposition.

| Case | Capability and precondition | Expected result and evidence at release |
| --- | --- | --- |
| B-01 | Tenant route visibility. RT/AUTH and concealment contract, with overlapping IDs and active membership. | Own record only, no foreign disclosure or mutation. Record requests, membership, ownership and scoped results. |
| B-02 | Explicit compliance grant. RT/AUTH and approved D-07 read-only path. | Only the expressly granted read succeeds, with stable actor and owner. Record grant, context, ownership and audit. |
| B-03 | Disclosure cutoff. RT/AUTH/CLOCK and permission recheck at disclosure. | Stale grant denied at cutoff and separately approved control remains scoped. Record effective time, disclosure and grant verdict. |
| B-04 | Pending write. RT/AUTH/TX/CLOCK and approved write boundary. | Stale authority produces no committed change. Record authorization and commit order, before/after state and audit. |
| B-05 | Historical visibility. RT/AUTH/CLOCK and approved audience catalogue and retention policy. | Only authorized views in the visibility window, with owner retention and holds preserved. Record catalogue, boundary and retention evidence. |
| B-06 | Tenant query isolation. RT/AUTH/TX and overlapping-ID controls. | D-19 independent of RLS for reads, writes, joins and exports. Record authorized/denied output, commits and export manifests. |
| C-01 | Autonomous transition. RT/CLASS/TX/CLOCK and approved autonomy. | Final affiliation, primary closure and autonomy at one effective instant. Record snapshot history, atomicity and commit order. |
| C-02 | Ordinary handoff. RT/CLASS/TX and authorized eligible successor. | Exactly one primary across the boundary and during replay. Record dated intervals, history and commits. |
| C-03 | No eligible successor. RT/CLASS/TX with case authority when needed. | Deny invalid successor and use approved escalation. Record eligibility, case status and preserved history. |
| C-04 | Competing handoffs. RT/CLASS/TX and overlap protection. | One coherent result with exactly one eligible primary. Record contention, committed order and constraint evidence. |
| C-05 | Handoff failure and retry. RT/CLASS/TX and opened synthetic transition. | Rollback leaves prior state intact and retry creates at most one logical outcome. Record snapshots, correlation and commit. |
| C-06 | Cancellation versus activation. RT/TX/CLOCK/AUTH and valid consent variants. | Earlier cancellation and pending tie prevent activation. Completed activation uses termination. Record verified receipt and committed order. |
| C-07 | Duplicate or stale consent. RT/TX/CLOCK/AUTH and duplicate delivery fixtures. | One logical outcome and stale consent denied. Record attempt and approval history and notification decisions. |
| C-08 | Transaction failure before activation or cancellation. RT/TX/CLOCK/AUTH. | No partial change and retry rechecks consent. Record rollback, current consent and order. |
| D-01 | Verified notice. RT/CLOCK/TX and approved calendar. | Delivery starts the approved period and retries cannot cause early cutoff. Record delivery, clock and scheduler events. |
| D-02 | Adjudication and fallback. RT/CLOCK/TX and approved review actors. | Only valid extensions affect deadlines, and fallback preserves affiliation until a valid cutoff. Record approvals, referrals and outcomes. |
| D-03 | Deferred job after cutoff. RT/AUTH/QUEUE/CLOCK and a stale and independent control. | No stale delivery or mutation. Record actor context, authorization and durable effects. |
| D-04 | Retry and reconciliation. RT/AUTH/QUEUE/TX and approved external-effect policy. | Current authority rechecked and no duplicate committed effect. Record job attempts, policy and reconciliation. |
| D-05 | Cache invalidation delay. RT/AUTH/QUEUE/CLOCK and cached pre-cutoff response. | Stale cache can never disclose the old result. Record invalidation chronology, authorization and output. |
| E-01 | Recover effective-time transition. RT/REC/CLASS/TX/CLOCK and authorized synthetic restore. | Dated state and ownership preserved and stale authority stays closed. Record restore point, commits, state and release authorization. |
| E-02 | Restart around activation/cancellation. RT/REC/TX/CLOCK and approved notification design. | Committed outcome survives and uncommitted work rechecks consent. Record resumption, notification, consent and audit. |
| E-03 | Restore after expiry or hold. RT/REC/AUTH/QUEUE and approved retention and recovery objectives. | Expired access stays closed, owner retention holds and work revalidates. Record measured recovery, authorization, holds and release evidence. |

### Implementation gates by capability

**Now:** review, document, assign owners, obtain decisions, and design synthetic acceptance criteria. No additional implementation is authorized. Foundation activities with no tenant or grant dependency still require current-revision formal baseline sign-off and separate explicit authorization. For protected work, finish its design and required independent review before authorizing implementation, then verify runtime evidence before exposure.

| Capability | Direct blockers and boundary | Evidence and gate-release authority |
| --- | --- | --- |
| Routine frontend foundation | Conditionally within foundation scope. C-01 and D19-OWN have no direct dependency for the public shell. | Architecture and Security scoped outcomes, baseline authority, then separate implementation authorization. |
| Routine backend foundation | Same overall gate for isolated NestJS tooling and health. | Public route inventory, sanitized errors and CI. Architecture, Security, then baseline and implementation authorities. |
| Public non-sensitive API | Conditionally within existing public health scope. Any route outside the approved boundary needs scope review. | Public contract and no tenant dependencies. Architecture, Security and scope owner. |
| Authentication and identity resolution | Blocked by D-03/D-04, separate scope and ER-02. C-01 is independent. | Approve provider/identity linking, trusted boundary and failure handling. Architecture, Security and qualified independent auth reviewer. |
| Session management | Blocked by D-04/D-15 and ER-02. | Approve server/browser session contract and renewal, expiry and invalidation evidence. Architecture, Security and independent auth reviewer. |
| Organization selection | Design can proceed. Functional binding is protected and depends on D-03/D-04/D-15/D-19 and ER-02. Hold tenant-backed selection on applicable D19-OWN paths. | Prove explicit selection, trusted server-side active membership checks, unrelated membership continuity, and parallel context behavior. Architecture, Security and Database where persisted. |
| Organization membership persistence | Blocked by D-01/D-02/D-03, D19-OWN and applicable lifecycle controls. ER-01, ER-02 or ER-08 applies when their trigger is activated. | Identity/ownership mapping, scoped keys and query proof, status-transition and revocation rules. Database, Architecture and Security. |
| Tenant-context propagation | Blocked by D-03/D-04/D-15/D-19 and ER-02. D19-OWN applies wherever context reaches data access. ER-01 governs actual cross-tenant access. | Prove context from current active membership through request, SSR, transaction and async boundaries. Architecture and Security. |
| Organization-scoped database access | Blocked by D19-OWN and D-02/D-19. ER-01 for real cross-tenant access, ER-04 for privileged access, ER-06 for sensitive data. | Key and query proof with RLS disabled, approved role separation, additional D-05/D-06 proof for RLS if adopted. Database, Architecture and Security. |
| Production authorization | Blocked by D-04/D-15/D-19 and applicable role/resource decisions, D19-OWN for data access and ER-02. | Deny-by-default permissions and scoped allowed/denied cases, with designation and delegated authority separate. Architecture, Security, relevant policy owner and independent reviewer. |
| Cross-organization grants and affected parent reports | Blocked by C-01, D19-OWN, D-01/D-07 and relevant D-14/D-17 rules. ER-01 and ER-03. | Approved disclosure/authority paths, stable owner and acting context, grant expiry/cutoff and audit evidence. Product Owner, Architecture, Database, Security and independent reviewer. |
| Privileged database access | Blocked by D19-OWN, reviewed host/roles and ER-04. | Elevated-role inventory, bounded and auditable access, approved migration/backfill and recovery boundaries. Database, Infrastructure, Security and independent reviewer. |
| Sensitive institutional data | Blocked by protected access and retention decisions, D19-OWN, ER-06 and other applicable triggers. | Classification, access and disclosure evidence, retention and oversight. Product Owner, Security and the qualified independent reviewer. |
| Lifecycle and revocation | Blocked by D01-RT as applicable, D-17/D-19 and ER-08. Grant cutoff additionally depends on C-01/D-07. | Evidence on authority at disclosure and commit boundaries, reactivation, in-flight effects and reconciliation. Architecture, Database, Security, Operations and independent reviewer. |
| Production deployment and recovery | Outside foundation scope. Blocked by HAR-02, D-06/D-17 and ER-07. ER-05 applies if production keys are introduced. | Approved hosting, operating roles, recovery targets and representative restore/reconciliation. Infrastructure, Operations, Database, Security and independent reviewer. |

### Independent external-review gates

Each trigger below is outside the current public foundation scope. The status of each is **Pending when triggered**. Reviewer identities are **UNASSIGNED — explicit assignment required**. For each affected capability require a qualified external human reviewer independent of the work and its self-approval, with an attributable decision against the named revision, scope, evidence and conditions. The author, a second capacity of the same person, and an advisory assistant review do not satisfy independence.

| Trigger | What activates it | Reviewer qualifications and evidence required to release |
| --- | --- | --- |
| ER-01 · Real cross-tenant access | Real reads, effects or deliberately shared projections across organizations. | Independent multi-tenant Security/Database expertise. Reviewed owner/scope model, wrong-owner and disclosure evidence, plus query and role boundaries. |
| ER-02 · Authentication and production authorization | Sign-in, sessions, protected context and production policies. | Independent application Security expertise in identity, sessions and resource authorization. Review the proposed trust/session/authorization design and required fail-closed acceptance evidence. |
| ER-03 · Cross-organization grants | Grant issuance, acting on grants, cross-organization compliance and revocation. | Independent Security reviewer with policy and grant expertise. Approve the grant and audit boundary, allowed disclosure and expiry/cutoff evidence requirements. |
| ER-04 · Privileged database access | Elevated migrations, backfills, operations or paths able to bypass ordinary controls. | Independent PostgreSQL and access-control expertise. Role/operation inventory, segregation, approved execution and reviewable audit/check results. |
| ER-05 · Production cryptographic key management | Production signing or encryption key lifecycle. | Independent Security/key-management expertise. Review ownership, access, rotation, revocation and recovery policy, provider controls and rehearsal criteria. |
| ER-06 · Sensitive institutional data | Real sensitive data ingestion, storage, processing or disclosure. | Independent data-security and relevant privacy expertise. Review data classification, processing and access boundaries, retention and protection evidence. |
| ER-07 · Production deployment and recovery | Production deployment, backup/restore or operational service commitments. | Independent Infrastructure/Operations reviewer with disaster-recovery expertise. Review isolated rehearsal, approved objectives and reconciliation and release criteria. |
| ER-08 · Security-critical lifecycle and revocation | Suspension, reactivation, revocation or other changes affecting current access. | Independent Security reviewer with lifecycle and async-system expertise. Review cutoff ordering, old authority invalidation, retries, reconciliation and audit evidence. |
| Additional applicability | Applicable obligations, insufficiently substantiated competence or a material concern outside contributor competence. | Assign expertise appropriate to the obligation or concern. Record applicability, limits, reviewed evidence and signed disposition before releasing the affected work. |

### Decision and approval status

#### Formal Product Owner Approval — Foundation-Only Baseline

| Field | Recorded decision |
| --- | --- |
| Decision ID | PO-FDN-01 |
| Decision type | Formal Product Owner approval |
| Status | **APPROVED** |
| Approver and role | Sheshanshu Kumar, Product Owner |
| Decision date | 2027-01-01 |
| Scope | Foundation-only baseline and canonical implementation-readiness structure |
| Approved PR #3 revision | [`0d612053620dccfc3192326f59c80862a8e5db9f`](https://github.com/sheshanshu/syncora/commit/0d612053620dccfc3192326f59c80862a8e5db9f) |
| Approved PR #4 revision | [`50f97c5d4052253302246650a0d09b7f7052bad0`](https://github.com/sheshanshu/syncora/commit/50f97c5d4052253302246650a0d09b7f7052bad0) |
| Approved register structure | [Reviewed version of this register](https://github.com/sheshanshu/syncora/blob/d244a5684ac3ad5d1b06bfdbe5b3bedf8a592a5f/docs/07-architecture-approval/IMPLEMENTATION-READINESS.md), identified by register-only commit `d244a5684ac3ad5d1b06bfdbe5b3bedf8a592a5f` |
| Target and base | `main` at `7c4b438e1f317bcc05e1ec2a038e28ebc0473bc3` |
| Product Owner PR decision records | [PR #3 conversation comment](https://github.com/sheshanshu/syncora/pull/3#issuecomment-8278921202) · [PR #4 conversation comment](https://github.com/sheshanshu/syncora/pull/4#issuecomment-8278921753) |

- **PR #3.** Approved the disposable V-01 through V-06 validation-harness scope. The approved harness revision records 166 passes, zero failures and zero skips across seven suites, four fixture migrations, consistent Windows alternate-port configuration across Compose, Prisma, migrations and PgBouncer, and verified cleanup. This evidence is limited to disposable fixtures. The 22 separate D-01 runtime cases remain Not Run.
- **PR #4.** Approved the public, non-production Next.js and NestJS shells, framework-independent TypeScript contracts, pnpm workspace, developer tooling and setup documentation, foundation verification, API outage-and-recovery smoke tests, and GitHub Actions CI.
- **Readiness register.** Approved the structure for review applicability, findings, ownership, evidence, required reviewers, implementation gates, independent review, formal decisions, and separate implementation authorization.

The historical Product Owner disposition at `81455fca2d323ccb6cfdff43d850c9302b167ea0` remains in the [decision history](https://github.com/sheshanshu/syncora/pull/3#issuecomment-8251225686). PO-FDN-01 retains its exact approved revisions. RA-01 confirms that PR #3 at `00050e3aa1c3cac21cbc904804a54d51c12864fe` is consistent with the approved foundation-only scope, subject to separate review of updated register content. The approval of the register structure remains tied to `d244a5684ac3ad5d1b06bfdbe5b3bedf8a592a5f`.

**Excluded implementation.** Authentication, account persistence, sessions, protected routes, organization membership persistence, organization selection, tenant-context propagation, production authorization, cross-organization grants, privileged database access, sensitive institutional data handling, institutional business modules, AI functionality, production integrations, deployment and recovery all remain subject to their own gates. Non-sensitive design and planning can continue within the existing boundaries.

#### Decision summary

| Authority | Recorded state and revision | Outstanding record |
| --- | --- | --- |
| Product Owner foundation-only decision | **APPROVED**, PO-FDN-01. | Any protected scope requires its own decision. |
| Product Owner · PR #3 | **APPROVED** at `0d612053620dccfc3192326f59c80862a8e5db9f`. RA-01 confirms scope applicability at `00050e3aa1c3cac21cbc904804a54d51c12864fe`. | Review updated register content separately. |
| Product Owner · PR #4 | **APPROVED** at live head `50f97c5d4052253302246650a0d09b7f7052bad0`. | Separate Architecture, Security and implementation decisions remain. |
| Product Owner · Register structure | **APPROVED** for the reviewed structure in `d244a5684ac3ad5d1b06bfdbe5b3bedf8a592a5f`. | Finding ownership, evidence and reviewer decisions remain subject to the register’s gates. |
| Database | RA-02 **confirmed applicable with conditions**. | Tenant schema, query isolation, RLS, production roles and pooling stay deferred. |
| Infrastructure | RA-03 **confirmed applicable with conditions**. | Production hosting, provisioning, pooling, deployment and recovery stay deferred. |
| Operations | RA-04 **confirmed applicable unchanged**. Formal Operations approval remains outside this foundation scope. | Production service and recovery decisions require their own review. |
| Architecture | Advisory evidence only on current heads. Formal outcome pending. | Appoint a qualified human reviewer and record a dated exact-revision decision with deferred gate owners. |
| Security | Advisory evidence only on reviewed heads. Scoped decision pending. | Appoint a qualified human reviewer and record a dated exact-revision disposition separate from Architecture. |
| C-01 | **Open.** | Assign owners and reconcile cross-organization grant language and disclosure boundaries. |
| Ownership-key/query-isolation | **Open.** | Assign owners and prove D-19 independently of RLS for affected tenant data paths. |
| D-01 runtime | **22 Not Run.** | Execute the applicable cases before releasing their affected capabilities. |
| Independent external review | No completed independent human review is evidenced for either current head. | Record independent decisions for applicable ER gates before affected implementation. |
| Formal baseline approval | **Pending.** Sheshanshu Kumar accepted the foundation-only decision role under FB-FDN-01. | Obtain qualified RA-05 and RA-06 dispositions, confirm accountable and technical owners and release conditions, and obtain the final human outcome. C-01 and D19-OWN remain open. |
| Implementation authorization | Pending and not granted for either current head. | Assign the authorizing authority and obtain a separate, explicit, dated scope authorization after formal baseline approval. |
| GitHub code-review approval | Both PRs have engineering comment reviews. The PR #3 comment review references the tested harness revision. Both PRs are authored by the authenticated account. | Eligible reviewer approval where required. PR #3 has no hosted check result. PR #4 has passing exact-head Linux CI. |

### Next engineering milestone

Use the [foundation decision review packet](FOUNDATION-DECISION-REVIEW-PACKET.md) and [personal technical review worksheet](PERSONAL-TECHNICAL-REVIEW-WORKSHEET.md) to assess qualifications and record explicit gate-owner acceptances. Use the [development handoff](DEVELOPMENT-START-HANDOFF.md) for D19-OWN verification, the decision sequence and the proposed first protected milestone.

1. Use the exact revision set and RA-01–RA-04 confirmations above. Sheshanshu Kumar has accepted the foundation-only decision role. Assign qualified Architecture and Security reviewers and obtain accepted accountable and technical owners for C-01, D19-OWN and D-01. Confirm the separate implementation authorizer when ready for that decision.
2. Record the scoped Architecture and Security decisions, the exact revision set, and deferred work boundaries. Complete formal baseline approval and obtain separate explicit foundation authorization before any further implementation. Preserve the draft PR review restrictions.
3. In parallel, design a first protected slice with sign-in and explicit organization selection. Seek a specific Product Owner scope decision. Specify D-03 identity and current membership, D-04 session, D-15 browser/API behavior and D-19 request-to-data isolation. Keep grant-backed reporting and affiliation lifecycle outside this slice unless separately approved.
4. Take the design and synthetic acceptance cases through applicable ER-02 and any additional triggered independent reviews. Validate user-visible signed-out and no-membership states, explicit selection, inactive membership handling, unrelated membership continuity and parallel context. Require the applicable tenant schema/query design gates before persistence, and passing exact-revision required tests before feature exposure. Obtain separate authorization for this protected slice.

**Approval preparation.** The repository is ready to enter architecture review. Implementation requires explicit baseline approval and the applicable decisions below. This document authorizes no changes.

## A · Can proceed after architecture baseline approval

| Activity | Prerequisites and safe limit |
| --- | --- |
| Repository organization and development tooling | Preserve the existing pnpm monorepo and module boundaries. Tooling proposals must avoid assuming tenant schemas, provider configuration or approved deployment. |
| Next.js and NestJS application foundations | An approved baseline and public, non-sensitive shells only. No login, protected pages, persistence, tenant context or production integration. |
| Shared TypeScript contracts and utilities | Framework-independent mechanics and synthetic examples. Production auth/tenant DTOs, route shapes and cross-domain contracts wait for their owning decisions. |
| Logging and error-handling conventions | Safe non-sensitive correlation and error handling. Tenant audit policy, mandatory events and production response shape depend on scope and applicable D-14, D-15 or D-17. |
| API documentation foundation | OpenAPI metadata, conventions and synthetic examples. Production route contracts, auth scheme and pagination wait for D-04 and D-15. |

## B · Blocked by P0 decisions

| Activity | Prerequisites |
| --- | --- |
| Organization ownership and affiliation schema | D-01 and D-12 classify tenant roots, internal entities and affiliation relationships. D-07 is needed only for grant-backed operations. |
| Tenant-aware schema, keys and constraints | D-01, D-02 and approved per-entity ownership/constraint exceptions. D-05/D-06 apply where the design relies on row policy or candidate-host capabilities. |
| Global identity and membership schema | D-03 with approved ownership context from D-01. Establish identifiers, linking, status and cardinality. |
| Unit hierarchy and inherited-scope rules | D-12 and D-01, with approved permission scope. Resolve D-11 before designation/duty assignment storage and D-19 before protected access. |

Before the affected affiliation and classification design can proceed, resolve the [autonomous transition finding](P0-ARCHITECTURE-REVIEW-REPORT.md#autonomous-transition-and-the-existing-invariant) and obtain an explicit decision on the last-eligible-affiliation case. Review eligibility, mandate and notice policy, consent/cancellation ordering, and the proposed historical visibility controls. See the [open D-01 parameters](P0-DECISION-RESPONSE-WORKSHEET.md#open-d-01-parameters). Evidence and formal architecture approval remain outstanding.

## C · Blocked by specific P1 decisions

| Activity | Prerequisites |
| --- | --- |
| Authentication and session management | D-03 and D-04. Confirm D-15 browser forwarding and error handling before protected integration. |
| Protected routes | D-04, D-15, D-19 and the applicable role, resource and hierarchy rules. D-13 for unresolved employee or specialized actions. |
| RLS policies | D-05 proof and adoption, candidate hosting/role compatibility under D-06, D-19 context and transaction agreement. |
| Prisma tenant enforcement and authorization caches | D-02, D-04, D-19 and D-17 where suspension affects access. Include D-05 only if RLS is being evaluated or adopted. |
| Cross-organization operations | D-01, D-07, approved resource actions and validated authorization contract. |
| Platform support, affected aggregate reports, lifecycle | D-14 for support and aggregate access. D-17 for retention, suspension, offboarding and related recovery. |

## D · Feature-specific future work

| Activity | Prerequisites |
| --- | --- |
| External notifications and Redis queues | D-09 for providers and channels; D-08 for Redis implementation. Approve D-17 behavior on suspension and retry. Keep current notification scope and near-real-time trigger requirements. |
| Files and attachments | D-10 plus approved resource authorization, tenant ownership and retention. |
| Tenant-level export/restore | Explicit approval to reopen deferred work under D-17/MT-D11 and validated authorization, storage and recovery. This does not defer ordinary approved report capabilities. |
| Messaging moderation and retention | D-18, approved notification scope and D-14 if platform support is involved. |
| Module-level questions | Resolve the relevant D-16 rule or apply the existing confirmed interim boundary. |

## Readiness evidence

- Product and architecture sign-off identifies the reviewed baseline, actionable outcomes, conditions and owners.
- Tenant ownership, identity binding, hierarchy and approved permission paths are traceable to canonical decisions.
- Before releasing protected paths, require evidence for fail-closed access, wrong-tenant resource concealment, nested/bulk queries, revocation, concurrent context, grant expiry and audit. RLS proof is separate and required for adoption only.
- Operations reviews retention, restore, provider failure and tenant suspension before those production capabilities are enabled.

Use the [formal approval record](FORMAL-APPROVAL-RECORD.md) and [risk register](ARCHITECTURE-RISK-REGISTER.md) to capture conditions.

<a id="technical-validation-readiness"></a>

## Historical technical validation readiness

The following inventory and estimates record the earlier PR #2 preparation. Use the revision-pinned register above for current PR evidence and gate status.

### Verified repository inventory

This inventory covers [PR #2 at e19a772](https://github.com/sheshanshu/syncora/commit/e19a7722b0b46c4b6e015dbc865b112312f30ce5) and the inspected local tree. The published and local Git heads matched. The unpublished local changes were Markdown. The root `package.json` declares a private pnpm workspace, and `pnpm-workspace.yaml` lists `apps/*` and `packages/*`. The manifest has no build or test scripts.

| Component | Evidence and actual state |
| --- | --- |
| Next.js web, NestJS API, shared TypeScript | `apps/web/README.md`, `apps/api/README.md` and `packages/shared/README.md` are placeholders. No runnable apps, package manifests or shared implementation were found in those directories. |
| Prisma, PostgreSQL and migrations | Draft [data model](../03-architecture/DATA-MODEL.md) and [schema conventions](../03-architecture/SCHEMA-CONVENTIONS.md). No Prisma schema, client setup, database connection implementation or migrations were found. |
| Identity, memberships and authorization | [Authorization design](../03-architecture/AUTH-AND-AUTHORIZATION.md) describes the proposed sequence. No authentication, membership, guard, tenant-aware repository or scoped export implementation was found. References to a prior prototype are documentation only for this repository inventory. |
| Redis, background jobs and caching | Design references in [multi-tenancy](../03-architecture/MULTI-TENANCY.md). No runtime integration, worker, queue or cache implementation was found. |
| Docker, Nginx, CI and automated tests | `infrastructure/docker/README.md`, `infrastructure/nginx/README.md` and `.github/workflows/README.md` are placeholders. No Dockerfiles, Compose files, Nginx config, workflow YAML or tests were found. |

### Practical validation sequence

**Ready now:** inspect the approved inputs, review the actual code inventory and prepare synthetic acceptance cases from the [validation plan](D01-VALIDATION-TEST-PLAN.md). This repository has no runtime tests to execute today. The tabletop evidence remains six Pass and one Blocked. An isolated disposable candidate is the next proposed work and needs explicit authorization to build. Production feature implementation remains unauthorized.

The labels below follow this task's priorities. In the [canonical P1 technical plan](P1-TECHNICAL-VALIDATION-PLAN.md), **V-04 still means RLS/pooling/hosting** and **V-05 still means REST visibility/support/audit**. Affiliation and adjudication are readiness workstreams, not renamed canonical tracks. D-05 RLS proof stays separate from mandatory D-19 application isolation. Estimates are rough incremental engineering effort after the necessary design inputs and authorization are available. They exclude hosting provisioning and formal reviewer time.

| Priority and scope | Smallest proposed proof, reuse and missing pieces | Synthetic scenarios and expected results | Acceptance evidence and rough effort |
| --- | --- | --- | --- |
| **1 · V-01 tenant isolation** | Reuse workspace layout, ownership conventions and V-01 criteria. Add a disposable PostgreSQL/Prisma fixture and a scoped repository harness with representative parent and child records. Database, schema, repositories, test runner and worker/cache adapters are missing. | Verify canonical `organization_id`, tenant-aware references, and permitted reads, updates and deletes. With overlapping local IDs, verify other-tenant operations have no disclosure or mutation, joins and nested results stay scoped, and job/cache context remains tenant-bound. Check application isolation without relying on RLS. | Fixture and candidate revision, integrity outcomes, repository results, committed state, scoped job/cache evidence. **2–4 engineer-days**, excluding real worker/cache integration in priority 6. |
| **2 · V-02 identity and membership context** | Reuse the V-01 fixture and explicit-context criteria. Add synthetic identity/membership and session binding, and a small browser or client scenario when the candidate supports it. No auth, web app or membership persistence can be reused. | One identity has multiple independently scoped memberships. Explicit institution switching changes only the selected context. Parallel tabs keep separate bindings. Revoking one membership leaves unrelated access intact. | Session/context traces, membership status and isolated outcomes across tabs and revocation. **2–4 days** after the tenant fixture. D-04/D-15 production contract remains separate. |
| **3 · V-03 authorization** | Reuse validated context and the role-permission matrix. Add a representative NestJS policy fixture or test adapter with synthetic roles, effective-dated titles and scoped delegations. No guards or approval implementation exist. | Distinguish system roles from HOD, Dean, Director and duties. Verify effective assignment and delegation bounds, prohibited leave self-approval, scoped Institution Admin action and absence of standing Super Admin institutional-content access. | Permission decisions, delegation lifecycle and attributable audit with matching allowed controls. **2–3 days**. Keep unresolved specialized-role rules outside acceptance. |
| **4 · Affiliation lifecycle, task V-04** | Reuse date and tenant fixtures and the D-01 cases. Add effective-dated affiliation/classification transitions with shared effective instants and separate grants. Full exception lifecycle waits for relevant A-03 authority and expiry clarifications. | Exercise bilateral establishment, an ordinary same-instant handoff, final-affiliation autonomy, and a still-affiliated case with no eligible primary. Test a specifically authorized exception against valid program affiliation, intake/report bounds, expiry and non-renewal. Verify unchanged ownership and no automatic grants. | Consent, classification and primary assignment timelines, committed order, negative and rollback outcomes, and demonstrated case guards. **2–4 days** for approved paths and **1–3 additional days** for exception handling after policy resolution. |
| **5 · Adjudication lifecycle, task V-05** | Reuse affiliation fixture and test criteria. Add a controllable clock, calendar and minimal referral state/event fixture with synthetic notification records. There is no scheduler or notification implementation. | Verify response/escalation, primary dispatch-to-acceptance, decision and decline/timeout, one logical alternate referral, alternate acceptance/decision, and bilateral fallback. Compare delivery evidence separately. Treat proposed reappointment and stall states as pending. | Trigger and deadline traces, decision/referral history, duplicate/retry outcomes, and proof a missed deadline does not terminate affiliation. **1–3 days** for adopted behavior after clock conventions. |
| **6 · V-06 revocation and recovery** | Reuse tenant and membership fixtures. Add a disposable worker, Redis/cache integration as appropriate, scoped job/approval cases and isolated PostgreSQL recovery. Runtime integration and operating targets are absent. | Suspend one membership and revoke a grant, verify stale sessions/cache and queued retry are rejected at the relevant effect boundaries, reassign pending approvals with history, and recover from an interrupted transition. Keep already completed work attributable and original retention independent. | Revocation and cache traces, queued and committed outcomes, scoped audit, restore/reconciliation record and measured results against approved targets. **3–5 days** once the preceding slices and operational targets are available. |

All six proofs can be **designed as isolated validation work**, subject to explicit authorization and approved inputs. Current work can include reviewer walkthroughs of adopted policy, static contract review and candidate planning. Do not treat these activities as executed technical evidence. Prefer automated normal-path functional and isolation assertions with synthetic data once a candidate exists.

### Architecture and Security review package

The sources below show intended architecture and documented gaps. Finding severities are proposed design-risk ratings. No runtime defect or attack was demonstrated, and no reviewer outcome has been recorded.

| Finding | Severity and verification | Evidence and affected components | Risk and recommended review action | Responsible reviewer and status |
| --- | --- | --- | --- | --- |
| AR-01 · No runnable system boundary | High · verified repository state | Inventory above and [system architecture](../03-architecture/SYSTEM-ARCHITECTURE.md). Next.js → NestJS → Prisma/PostgreSQL, with optional reviewed queue/cache paths, are documentation-level boundaries. | A stale architectural assumption could be carried into the first protected path. Review the deployment and API trust boundaries on a small candidate before building production features. | Solution Architect + Infrastructure · Architecture Review Pending. |
| AR-02 · Affiliation, primary-parent and classification transition | High · verified policy/authority gap | [A-03 and clarifications](P0-DECISION-RESPONSE-WORKSHEET.md#adopted-a-03-and-a-05-decisions), [D-12 model](../03-architecture/DATA-MODEL.md#organizational-hierarchy-lifecycle). Affects schema, lifecycle, program scope and primary assignments. | A case could leave wrong cardinality or change coverage outside authority. Agree a dated representation, atomic endpoint/assignment rules, case authority, cohort behavior and reconciliation. Keep structural hierarchy and owner independent. | Architecture + Database Architect + Product Owner · Clarification Required. |
| AR-03 · Transaction and async delivery | High · design evidence missing | [Validation plan](D01-VALIDATION-TEST-PLAN.md#criteria-added-after-tabletop-execution) and [job design](../03-architecture/MULTI-TENANCY.md#17-background-jobs-and-notifications). Affects consent, adjudication, delayed receipt, Redis, clocks and retries. | Duplicate logical effects or conflicting transition order. Agree effective-time versus committed-order semantics, failure boundaries, idempotency and audited reconciliation. | Architecture + Database Architect + Operations · Architecture Review Pending. |
| AR-04 · Recovery and dependency selection | High · design evidence missing | [Schema lifecycle](../03-architecture/SCHEMA-CONVENTIONS.md#lifecycle-retention-and-postgresql), [deployment overview](../06-deployment/README.md). Affects backups, host/pool, isolation, archive and restore. | Restore may reintroduce stale authority or lose audit or membership history. Rehearse isolated recovery with approved reconciliation and release criteria. | Infrastructure + Operations + Database Architect · Technical Validation Not Run. |
| SR-01 · Cross-tenant query and grant language | Critical · verified documentation conflicts | [C-01 and query-isolation findings](P0-ARCHITECTURE-REVIEW-REPORT.md#5-known-contradictions). Affects repositories, reporting and cross-organization grant paths. | A grant might be treated as same-tenant or owners' keys mistaken for query scoping. Reconcile C-01, preserve owner and acting context, verify D-19 independently of RLS and separately authorize every cross-organization path. | Security + Architecture + Database Architect · Security Review Pending. |
| SR-02 · Session binding and context isolation | Critical · untested design risk | [Sessions and authorization](../03-architecture/AUTH-AND-AUTHORIZATION.md#sessions-revocation-and-security). Affects Next.js SSR, browser tabs, NestJS guards, membership and caches. | Bound context could become stale or be confused across sessions, including session fixation risk. Review renewal and context re-establishment, independent tabs, membership revocation and invalidation. | Security + Architecture · Technical Validation Not Run. |
| SR-03 · Approval authority, delegation and platform support | High · authority gaps verified, implementation untested | [Permission matrix](../01-product/ROLE-PERMISSION-MATRIX.md), A03-C01/C02 and A05-C02 in the [clarification register](P0-DECISION-RESPONSE-WORKSHEET.md#a-03-and-a-05-clarification-register). Affects College Institution Admin, governing officials, authorized delegates, leave approvals and Super Admin support. | Titles, delegation or platform role could create unintended authority. Map explicit scope, approval provenance, no self-approval and time-boxed support, then validate narrowly permitted cases. | Product Owner + Security + Architecture · Clarification Required. |
| SR-04 · Audit integrity and jurisdiction | High · design evidence missing | [Q17](P1-DECISION-RESOLUTION-PLAN.md#q17) and [Multi-Tenancy audit](../03-architecture/MULTI-TENANCY.md#21-audit-logging). Affects referrals, approvals, notifications and scoped audit access. | Unattributable or mutable authority history and overbroad audit access. Define actor/scope, audit viewers and protected history, then verify integrity and recovery with authorized reviewers. | Security + Operations · Security Review Pending. |
| SR-05 · Cutoff, jobs and cache isolation | Critical · untested design risk | [Architecture validation criteria](P0-ARCHITECTURE-REVIEW-REPORT.md#validation-for-the-approved-d-01-recommendations). Affects grants, workers, repositories and cached responses. | Old access could outlive a cutoff. Verify current authority at disclosure, protected effects, retries and queued execution and capture cache and reconciliation evidence. | Security + Operations + Architecture · Technical Validation Not Run. |
| SR-06 · Governance reporting, retention and export | High · policy boundary verified, enforcement untested | [A-03 policy and open lock](P0-DECISION-RESPONSE-WORKSHEET.md#adopted-a-03-and-a-05-decisions), [Q15](P1-DECISION-RESOLUTION-PLAN.md#q15). Affects roll-ups, historical view, exports, archival, legal holds and backups. | A held roll-up or expired audience could retain visibility, or an unapproved lock could affect owner records. Verify scoped reporting/export and separate retention. Resolve lock access and recovery before enabling it. | Security + Operations + Product Owner · Clarification Required. |

### Transition gates

| Gate | Status | Evidence and remaining work |
| --- | --- | --- |
| G1 · Product Owner decisions recorded | Recorded locally | Worksheet holds A-03/A-05 product adoption and identified proposals. Local updates have not been published. |
| G2 · A-03 clarifications resolved | Pending | Authority, post-cutoff revision, re-onboarding, lock behavior and case authorization. Q15 source checked. |
| G3 · A-05 clarifications resolved | Pending | Dispatch/delivery choice, alternate escalation authority, termination-pending semantics and proposed reappointment window. Q17 source checked. |
| G4 · D-01 evidence and revision history reconciled | Reconciled locally | Original audit at `2724344`, tabletop at `e19a772`, latest PR and local HEAD at `e19a772` with unpublished Markdown edits. Historical outcomes unchanged. |
| G5 · C-01 and ownership/isolation wording reconciled | Pending | Canonical Architecture/Security/Database review and authoritative corrections. |
| G6 · Architecture review completed | Pending | Effective-dated model, transaction and lifecycle decisions, deployment boundaries and evidence. |
| G7 · Security review completed | Pending | Scope, tenant isolation, sessions, audit and lifecycle controls. |
| G8 · Database and Operations review completed | Pending | Constraint, clock, worker role and restore evidence and operating targets. |
| G9 · Required runtime validation completed | Not Run | No runnable candidate or runtime evidence. |
| G10 · Formal Architecture approval | Pending | Record attributable outcomes, baseline, evidence and conditions in the [formal approval record](FORMAL-APPROVAL-RECORD.md). |
| G11 · Implementation authorization | Not Granted | Separate approval remains required. |

**Shortest safe path to a working MVP.** Close only the case authority, cutoff and evidence questions that affect the first protected slice. Request separate authorization for a disposable PostgreSQL/Prisma and NestJS validation candidate. Run the first automated isolation and multi-membership checks on synthetic fixtures, then add scoped authorization and D-01 effective-time/revocation scenarios. Obtain the Architecture, Security, Database and Operations sign-offs against that evidence, with unresolved exception/lock workflows disabled. After formal approval and separate implementation authorization, carry the verified boundaries into one end-to-end Next.js and NestJS MVP workflow, with CI checks, then expand within the already approved scope.
