# P1 validation acceptance criteria

**Proposed acceptance criteria only.** All tracks are **unexecuted**. This document supplies no test results and authorizes no implementation, proof of concept, service provisioning or external data use. Use the [existing validation plan](P1-TECHNICAL-VALIDATION-PLAN.md) as scenario provenance and the [resolution plan](P1-DECISION-RESOLUTION-PLAN.md) for owners and gates.

## Shared controls for any future run

Record the exact reviewed revision and disposable environment, tool/runtime versions, topology, migration hash and synthetic fixture definitions. Pin the intended production-candidate versions when known; do not infer PostgreSQL, Prisma, NestJS, Next.js, Redis, pooler, storage or provider versions from prior examples. Record environment conditions, warm-up, test count, concurrency schedule and the approved evidence thresholds before running. Record role, organization and membership scope as synthetic IDs. Never retain tokens, raw private records or production credentials. Reviewers must approve candidate thresholds before evidence can count for approval.

**Non-negotiable criteria:** Each protected operation validates its context. Deny missing, invalid, stale or unauthorized context. Separately validate Prisma application isolation with RLS off or absent. Composite foreign keys enforce integrity and do not authorize queries. Enabled memberships remain separately revocable. Affiliation, titles and duties confer no permission. Platform support requires distinct authority. Check worker execution, cache access, in-flight effects and downloads against current policy. One observed cross-tenant access, unauthorized state change, illicit content disclosure or unexplained privileged fallback fails that candidate regardless of performance. Product supplied lifecycle and visibility policy, while exact review criteria still require sign-off. Review the [recorded directions](P1-DECISION-RESPONSE-WORKSHEET.md) before any separately authorized run.

**Common evidence format:** Case ID, decision and scenario; fixture, version and configuration fingerprint; intended actor/context; expected and observed response and database/job effects; timestamps and safe correlation; disposition with reviewer and unresolved limitations. Mark evidence **Not run**, **Failed**, **Passed with reviewed conditions**, or **Passed** only after review. Passing a scenario does not approve an architecture decision.

## V-01 · Prisma ownership and repository isolation

**Product direction acceptance cases.** Test independent university/college resources, approved aggregate-only parent projections without individual rows, and the narrow authorized read-only compliance path without permission to write, delete or broaden scope. A foreign relation constraint does not prove query isolation. Run the application baseline without RLS.

**Decisions and objective.** D-19, using D-02 and D-15. Demonstrate scoped data access independently of RLS, and show that ownership, relational integrity and authorization are separately enforced.

**Threat/failure.** A missing repository scope, unconstrained nested write, wrong batch or privileged path exposes or changes another organization’s records.

**Environment and required configuration.** Disposable PostgreSQL and synthetic university U plus colleges A/B with overlapping local IDs, roles, units and resource references. RLS off or absent for this baseline. Record PostgreSQL/Prisma/Node versions, schema/migration fingerprint, app role and separate migration role, adapter/transaction mode, and reviewed repository and raw-operation entry points. A separate explicit grant fixture covers authorized A-to-B access where relevant.

| Case | Required result |
| --- | --- |
| Allowed same-tenant CRUD; nested relationships; joins and scoped lists, counts and exports | Allowed actions return or modify only in-scope records. Foreign values are absent from results and derived metadata. |
| Foreign associations, writes and mixed-tenant batches | Tenant-aware constraints reject inconsistent stored references. Repository checks reject unapproved lookups and mutations even for individually valid rows. Bulk rules preserve the approved atomicity and error contract. |
| Missing/mismatched context, stale grant, jobs and raw exceptions | No tenant operation succeeds without validated authority. Exceptions stay inside reviewed scope; job execution independently revalidates. |
| Transaction, migration and backfill | Commit/rollback respects ownership; migrations do not introduce cross-organization references or bypass protected runtime roles. |

**Evidence and reviewers.** Retain query-shape coverage, permitted and denied outcomes, result/row-effect summaries, scoped transaction traces and constraint checks. Architecture and Security review; Infrastructure confirms role and environment fidelity.

**Pass/fail.** Every in-scope access path in the approved inventory is exercised or explicitly excluded with owner and reason. Zero unauthorized results, mutations or unscoped fallback. Any unexplained gap fails. **Candidate quantitative floor for review:** 100% of admitted path classes covered, including negative tests. Repetition is not a substitute for path coverage.

**Dependencies and blocking.** D-02 ownership and expected D-15 behavior precede the proof. Evolving choices in D-19 must be reevaluated on the exact candidate path. D-19 remains a protected-access gate even if RLS is deferred.

## V-02 · Multiple membership sessions and context switching

**Product direction acceptance cases.** Exercise concurrently bound tabs and devices for independent, explicitly chosen institutions. Show authorized invitations, institution-configured identifier verification against appropriate records, authorized manual exceptions and verified recovery. Deny unverified restoration or implicit contact matching. On scoped suspension, deny new unauthorized work immediately and invalidate affected sessions/caches across devices; unrelated memberships remain available. Timing numbers below remain candidate measurement proposals, not Product guarantees.

**Decisions and objective.** D-03 as selected direction, D-04, D-15, D-17 and D-19. Verify explicit selection and one validated context per protected operation with multiple concurrently enabled memberships.

**Threat/failure.** Global identity or shared tabs cause a request to change institutions, a revoked membership still works, or the user loses unrelated valid memberships.

**Environment and required configuration.** Candidate browser, Next.js/SSR, NestJS, provider/session and cache versions; origin/cookie or credential configuration; proxy forwarding, idle/absolute expiry and renewal; two devices plus multiple tabs with U/A/B memberships and distinct scopes; controllable request timing and test clock. Use synthetic users. Record how committed changes, context selectors, permission/version checks and invalidation are observed.

| Case | Required result |
| --- | --- |
| Verified invitation, reactivation, explicit context entry and switch | Validate identity and target membership. Never link on contact equality or retarget an already dispatched request silently. |
| Simultaneous A/B requests, SSR/browser switch, delayed responses, renew and expiry | Operations use the context they were issued under, subject to authorization. Stale results do not populate the wrong organization view or cache. |
| Suspend or revoke A; change role or delegation; single-device/global logout | Deny affected access according to approved boundaries. Other valid memberships stay usable unless an explicitly authorized global event applies. |
| Recovery/failure, stale context, pending jobs and cached state | Safe response and audit, no private disclosure, revalidation before affected work, and no stale cache across authority changes. Verify CSRF behavior if browser credentials are ambient. |

**Evidence and reviewers.** Timestamp context establishment, invalidation, decision and response. Retain synthetic credential-free traces, outcome matrix by membership/device, revoke propagation metrics and user-visible state screenshots where useful. Architecture and Security review; Product confirms concurrency and recovery experience.

**Pass/fail.** Zero wrong-context actions, post-cutoff unauthorized actions or invalidation of unrelated memberships. **Candidate for reviewer approval:** run at least 100 controlled switch/revoke/renew interleavings across the reviewed configurations; propose p99 ≤ 2 seconds and max ≤ 5 seconds for cache and client invalidation observation in the candidate reference environment. Those numbers provide a measurable propagation check, not a grace period for unauthorized access. Authoritative checks deny new unauthorized operations after the approved revocation boundary. Reviewers define the boundary and rules for in-flight commits before running.

**Dependencies and blocking.** Q4/Q5/Q7/Q14, candidate D-04 and D-15 contract, D-17 cutoff and D-19 invalidation. Blocks protected browser/SSR integration and validates authority before using sessions in production.

## V-03 · Scoped authorization and authority boundaries

**Product direction acceptance cases.** Check concurrently effective-dated titles and duties with independent unit scope and optional end date, audited assignment closure and successor creation. No title-only authorization. Deny delegation beyond grantor authority or allowed scope, missing start/expiry, expired/revoked delegation and re-delegation by default. Exercise explicitly configured departmental/HOD and escalated approval by an Institution Admin, as authorized. Student exclusion, Faculty self-service and no self-approval remain in force; no default new role.

**Decisions and objective.** D-07, D-11, D-13, D-14 and D-19, using D-01/D-03/D-12 as selected inputs. Verify approved roles, resource scope, delegated authority and affiliation behavior without implicit permissions.

**Threat/failure.** Organizational association, title, duty, parent unit or platform role confers standing access; stale or excessive grants bypass authorized scope.

**Environment and required configuration.** Synthetic college/university and independent actor fixtures, including eligible Faculty, Student, Institution Admin and Super Admin, typed hierarchy with one structural parent, separate title/duty assignments, leave approvals and grant expiry. Pin candidate policy artifact/version, route/data-access configuration, role fixture and audit sink. No unapproved role becomes a default in the fixtures.

| Case | Required result |
| --- | --- |
| Approved role/action/self/unit cases and denial matrix | Allowed operations match the approved policy. Student leave, self-approval and unmatched resource scope are denied. |
| Multiple title/duty assignments and unit move | A title or duty alone changes no access. Historical relationships remain; old/new scope transitions require authorized changes. |
| Delegate, re-delegate, issue institutional grant, expiry or revocation | Only approved authority can act within named resource, action, time and actor constraints. Unsupported sub-delegation and overly broad access are denied. |
| Affiliate parent, sibling, support actor and dual-authority account | Association gives no access; platform/institution contexts stay separate. Grant and support paths have separate authorization and audited outcomes. |

**Evidence and reviewers.** Approved role/action fixtures, allow/deny traces, transition and grant timelines, audit linkage and exception grammar. Product confirms the approved workflow; Security and Architecture verify enforcement.

**Pass/fail.** All approved representative allow paths pass; zero title-based, cross-organization or unapproved delegated actions. Expiry/revocation measured against Q14 criteria. Any unreviewed exception or missing mandatory audit event fails.

**Dependencies and blocking.** Q1–Q3, Q8/Q9/Q14, D-07/D-11/D-13/D-14 and D-19. Blocks enabling affected delegation, grants, staff leave actions and organizational-scope paths.

## V-04 · PostgreSQL RLS, connection pooling and hosting compatibility

**Product direction acceptance cases.** Evaluate the managed MVP candidate against approved role, pool and security assumptions without selecting a vendor. Keep RLS testing and acceptance separate from required D-19 isolation. Check performance under measured workload and document HA/DR evidence for later phases; do not assume topology, PITR support or recovery targets.

**Decisions and objective.** D-05, D-06 and D-19. Determine whether database row protection is supportable in the selected shared-schema model on a candidate host/pool, after V-01 demonstrates application isolation alone.

**Threat/failure.** Owner/runtime role bypass, reused connection context or maintenance tasks crossing tenant boundaries; unsuitable backup/role capabilities or an exposed alternate database interface.

**Environment and required configuration.** Disposable candidate managed or self-managed PostgreSQL. Record server/vendor build, Prisma and adapter versions, pooler version/mode/size, connection resets, transaction lifetime, schema/row policy revision, runtime role grants, migration/maintenance roles, background-worker path and candidate network exposure. Exercise the actual candidate role and pool combination, not only an unpooled local run. A separately isolated RLS-off V-01 run is required.

| Case | Required result |
| --- | --- |
| Own-tenant permitted reads, joins, writes, updates and deletes | PostgreSQL policy and approved application scope agree for the intended runtime role. |
| Foreign reads/updates/deletes, missing context, pooled reuse and rollback | No unauthorized rows/effects, no inherited context; release/reset and retry behavior preserves isolation. |
| Concurrent jobs, runtime versus migration roles, approved platform operations | No standing runtime bypass. Workers carry explicit validated context. Maintenance privilege and exceptional operations are separately approved and observable. |
| Candidate alternate access and workload overhead | No alternate tenant-data path bypasses the approved backend authority. Measured overhead fits agreed targets or the candidate is rejected/deferred. |

**Evidence and reviewers.** Versioned connection/role configuration with secrets removed, policy coverage, transaction and pool reuse evidence, per-path results and before/after latency. Infrastructure verifies deployment fidelity; Security and Architecture assess policy coverage and residual risk.

**Pass/fail.** Zero foreign results/effects or stale context in the exact candidate role/pool setup. **Candidate for reviewer approval:** repeat reuse/rollback testing for at least 100 interleaved transactions across two institutions and compare p95 scoped query latency against the no-RLS baseline, with a proposed review trigger at more than 20% overhead under representative load. The overhead trigger is a sizing discussion, not permission to lower isolation requirements. A failing candidate cannot be called adopted; document safe deferral or retest.

**Dependencies and blocking.** Q11/Q12/Q13, D-02/D-06/D-19 and ADR-006. D-05 stays Proof of Concept Required before adoption. Candidate compatibility evidence must inform host/production review. D-19 remains mandatory under any RLS outcome.

## V-05 · REST authorization, resource concealment and support auditing

**Product direction acceptance cases.** For ordinary routes, match absent/foreign or out-of-authorized-scope resources to safe 404; visible forbidden actions return 403; authorized requests succeed. Test separately granted compliance reads only. Routine platform support stays metadata/health/controlled logs. Exceptional records require genuine case, purpose, authorized institutional approval, named scope, expiry/revocation and audit of every access/action. Separate tenant audit views from platform security audit. Reject ordinary audit modification/deletion and platform backdoor access. Exact mappings, audit detail, aggregate thresholds and emergency procedure require review.

**Decisions and objective.** D-07, D-14, D-15 and D-19. Demonstrate that route/context classes, ordinary grants, exceptional support and audit preserve the same security boundary.

**Threat/failure.** Error code, body, counts, filters, batch results or exports disclose foreign records; a platform role receives standing access or a support grant survives its permitted scope.

**Environment and required configuration.** Synthetic U/A/B, candidate API and web/SSR contract versions, selected test credential mode, public/tenant/platform and explicit grant/support paths as proposed. Record OpenAPI/route policy revision, test case consent/approval, expiry clock, rate/response policy, audit sink and relevant provider interface versions. Include an identity with separately authorized institutional and platform contexts.

| Case | Required result |
| --- | --- |
| Missing/invalid authentication; authenticated visible denial; absent and concealed foreign records | Draft 401, safe 403 and equivalent concealed 404 as applicable. Stale binding never reaches protected content. No unauthorized metadata, totals or identifying status/header/body differences. |
| List/bulk/async exports and download or retrieval after scope changes | Scope before filtering, counting or pagination. Unauthorized items do not appear; approved status/retry behavior preserves scope without disclosing another tenant. |
| Named grant, support actor, expired/revoked approval or incident closure | Correct purpose, organization, action, record and duration required. Institutional and platform support grants stay separate. No standing raw support access. |
| Audit and aggregate disclosure | Required allow/deny/use/revoke outcomes with safe actor and context identifiers; no sensitive payload dump, unauthorized drill-down or unsafe small-group disclosure. |

**Evidence and reviewers.** Paired sanitized response/status/header structures, scoped aggregate examples, normalized timing observations, case/grant timeline and correlated audit. Security reviews disclosure and least privilege; Architecture verifies contract; Product confirms approved actions and aggregate policy.

**Pass/fail.** Zero disallowed resource disclosures or stale support/grant use, and every mandatory scenario audit event has its expected fields. **Candidate comparison for review:** for paired concealed/missing cases, normalize agreed non-semantic correlation metadata and compare observable response shape/status; use repeated timing samples under comparable conditions, with reviewed tolerances rather than a promise of constant response time.

**Dependencies and blocking.** Q1/Q6/Q8/Q9/Q10/Q14/Q17, D-04, D-07, D-14, D-15 and D-19. Blocks the affected API, grant/support and reporting integration.

## V-06 · Suspension, revocation, asynchronous processing and recovery

**Product direction acceptance cases.** Test immediate denial of new unauthorized work after suspension/revocation, invalidation of affected contexts, preservation of valid unrelated memberships, revocable delegations, authorized reassignment and gated reactivation after identity/status/permission review. In-flight commits, queues, retries, files and cutoff evidence remain unapproved. Test a bounded termination export window with an authorized representative, preserved relationships and request/completion audit. Test authorized read-only archive, legal-hold and unexpired-retention denial of purge, and, once separately approved, evidence of cryptographic erasure and backup expiry/restore restrictions under the approved key-management design. Keep minimal purge evidence without retaining deleted content. Neither row deletion nor a full-system restore proves these requirements. General tenant restore remains deferred.

**Decisions and objective.** D-17, D-06, D-19 and affected D-07/D-14, plus D-08/D-09/D-10 where used. Verify lifecycle controls in flight and after restart or recovery while preserving ownership and independent membership access.

**Threat/failure.** Suspension leaves old cache entries, file links or scheduled jobs usable, retries repeat an unauthorized effect, or restore resurrects obsolete access or crosses ownership boundaries.

**Environment and required configuration.** Isolated synthetic restore target and candidate database, job/cache adapter or test stub, file/provider stubs and test clocks. Record runtime/pool/role versions, snapshot or backup configuration, queue/retry/idempotency/version policy, cache expiry, file-link lifetime, audit retention and cutoffs for suspension and in-flight commits. Never connect a restore exercise to real tenants or delivery providers.

| Case | Required result |
| --- | --- |
| Suspend membership or tenant; revoke grant while work is queued/in flight | Reject new unauthorized operations. Apply approved behavior for started transactions, committed events, exports and downloads. Retain unrelated enabled memberships. |
| Hold/fail/replay work, restart workers and rotate authorization cache | Replay only approved eligible actions under fresh context; deduplicate and reconcile. No leaked link, stale permission or automatic reactivation at restart. |
| End affiliation and offboard or reactivate an organization | Preserve record ownership and historical provenance. Check grant and job eligibility rather than migrating ownership or assigning access automatically. |
| Restore candidate platform backup to isolated target | Verify tenant ownership, integrity and audit; reconcile grants, sessions, pending effects and current authorization before environment release. Tenant-only restore remains separately deferred. |

**Evidence and reviewers.** Transition and retry trace, link/cache invalidation timing, evidence of separated membership outcomes, backup/restore rehearsal, reconciliation log and measured recovery time/data loss. Operations/Business Continuity and Infrastructure review recovery; Security/Architecture review access and audit; Product confirms service objectives.

**Pass/fail.** Zero unauthorized new operations and no stale or duplicate protected side effect against the approved in-flight contract. Recovery must meet formally approved scope, recovery time and recovery point. **Illustrative planning targets requiring Product, Infrastructure and Operations approval:** platform RTO ≤ 4 hours and RPO ≤ 15 minutes if the launch service needs those bounds and the candidate host can demonstrate them. These targets make a rehearsal measurable, confer no production guarantee and imply no tenant-specific restore. Replace with agreed service objectives before testing.

**Dependencies and blocking.** Q11/Q14–Q17 and approved lifecycle authority, storage/worker behavior and recovery target. Blocks lifecycle automation and production recovery promises for the affected paths. D-08/D-09/D-10 apply only where those integrations are used.
