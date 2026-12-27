# D-01 tabletop validation report

## 1. Executive summary

Seven D-01 Product Policy tabletop checks were evaluated using synthetic scenarios. **Six passed and one is blocked.** A-03 is blocked in the variant where an approved, binding termination cutoff cannot move, the college remains affiliated, and no eligible primary or case-specific authorization exists. The procedure for escalation is clear. It does not supply the missing disposition or permit the system to extend the affiliation, select a parent, create a gap or infer autonomy.

A tabletop Pass means the policy gives an internally consistent outcome for the stated scenario. It supplies no runtime, concurrency, database, security or recovery proof. All 22 runtime cases remain **Not Run**. Formal architecture approval remains pending, and implementation is not authorized.

## 2. Reviewed repository revision

I reviewed [Syncora PR #2](https://github.com/sheshanshu/syncora/pull/2) at [e19a7722b0b46c4b6e015dbc865b112312f30ce5](https://github.com/sheshanshu/syncora/commit/e19a7722b0b46c4b6e015dbc865b112312f30ce5), its verified published head on `docs/d01-policy-refinements` into `main`. The PR was open and unmerged at inspection.

The criteria are the seven A-suite rows in the [published validation plan](https://github.com/sheshanshu/syncora/blob/e19a7722b0b46c4b6e015dbc865b112312f30ce5/docs/07-architecture-approval/D01-VALIDATION-TEST-PLAN.md#5-test-suites-ae). The [worksheet](P0-DECISION-RESPONSE-WORKSHEET.md#product-owner-approval-of-the-eight-d-01-directions), [approved operating parameters](P0-DECISION-RESPONSE-WORKSHEET.md#approved-d-01-operating-parameters) and [five approved details](P0-DECISION-RESPONSE-WORKSHEET.md#five-approved-d-01-policy-details) control product policy. The [D-01 brief](P0-DECISION-BRIEFS.md#d-01--affiliated-college-ownership), [dependency map](DECISION-DEPENDENCY-MAP.md#proposed-d-01-clarification-dependencies), [architecture review](P0-ARCHITECTURE-REVIEW-REPORT.md#validation-for-the-approved-d-01-recommendations) and [formal approval record](FORMAL-APPROVAL-RECORD.md#decision-outcomes) describe related boundaries, evidence and status. No formal sign-off is implied by this report.

## 3. Methodology

I inspected the pinned criteria and walked each stated variant through its triggering events, allowable decisions and expected final state. Each scenario is independent. `C`, `U1`, `U2`, and the role labels, case references, approvals and dates below are synthetic. In each affiliation scenario, C owns its own records under synthetic `organization_id=C`. The custody of data, global identity, memberships, D-12 structural edges and history are independent of the primary designation.

Calendar-day examples use UTC solely to make the synthetic date arithmetic reproducible. Dispute clocks use relative business-day markers because the approved business-day calendar and its version are open. These examples do not select a production time zone, clock, cutoff precision or calendar. Synthetic approvals are fixture inputs, not actual authorizations. Pass means the specified policy scenario is internally consistent. Fail means it contradicts a confirmed direction. Blocked means a required policy decision is missing. Not Run denotes an unevaluated case.

## 4. Individual tabletop results

### A-01 · Approved primary-parent handoff

**Policy and preconditions.** The plan's P09 and D-01/D-12 apply. C remains affiliated with U1 and U2. U1 is current primary. Synthetic decision `H-01` explicitly approves eligible U2 as successor on 2031-07-01 at 12:00 UTC. Both affiliations remain active across the handoff. [Approved D-01 directions](P0-DECISION-RESPONSE-WORKSHEET.md#product-owner-approval-of-the-eight-d-01-directions)

**Expected outcome.** Exactly one eligible primary throughout. Close U1's assignment and start U2's at one effective instant. Preserve affiliations, ownership, global identity, memberships, structure and history.

| Event | Tabletop evidence and actual outcome |
| --- | --- |
| Before cutoff | Synthetic baseline has U1 as the only active primary and both affiliations active. H-01 is recorded and has no early effect. |
| At cutoff | The paper timeline ends U1's assignment and starts U2's at 12:00 UTC. U2 is the one eligible active primary. |
| After cutoff | Both affiliations and C's identity, record ownership, memberships and D-12 structure remain unchanged. U1's former assignment remains dated history. |

**Result: Pass.** The authorized handoff meets the one-primary rule. No new Product Owner clarification is needed for this fixture. Architecture and the Database Architect must validate overlap protection, cardinality and atomic same-instant visibility. Security must confirm the designation change grants no access. H-01 and the three-row timeline are the tabletop evidence.

### A-02 · Final affiliation termination and approved autonomy

**Policy and preconditions.** P09 and the second approved policy detail apply. U1 is C's only affiliation and its current primary. Synthetic decision `AUT-02` records the final end date, verified college administration, continuity of academic and operational work, grant and pending-work review, and explicit Product Owner approval. The approved effective instant is 2031-07-01 at 12:00 UTC. [Autonomous-readiness checklist](P0-DECISION-RESPONSE-WORKSHEET.md#five-approved-d-01-policy-details)

**Expected outcome.** The final affiliation, final primary assignment and institutional classification changes take effect together. Zero active primary assignments is permitted only in the approved autonomous outcome.

| Event | Tabletop evidence and actual outcome |
| --- | --- |
| Before cutoff | C is an affiliated college, U1 is its single eligible primary, and AUT-02 is recorded for a future instant. |
| At cutoff | **12:00 UTC** ends the final affiliation. **12:00 UTC** closes U1's primary assignment. **12:00 UTC** starts approved autonomous institutional classification. C has zero active primary assignments once that single change takes effect. |
| After cutoff | C retains its organization, `organization_id`, ownership, records, global identity, memberships and D-12 structure. The former affiliation and primary assignment remain historical. No membership or grant is created by the classification change. |

**Result: Pass.** All three policy events share the same effective instant. No additional general Product Owner decision is needed. Each real transition still requires its own explicit approval and checklist evidence. Architecture and the Database Architect must verify dated representation, coherent committed visibility and recovery. Security must verify separate grant cutoff and unchanged membership authority. This timeline does not prove transaction atomicity.

### A-03 · Still affiliated without an eligible primary

**Policy and preconditions.** P09 and approved policy detail 1 apply. U1's termination is set for 2031-07-01 at 12:00 UTC. C remains affiliated with U2, which is ineligible to be primary in this fixture. On 2031-06-24 the absence of a successor is known and escalated. The main variant `NS-03` has a binding cutoff that cannot move and no case-specific approval. [No-eligible-primary rule](P0-DECISION-RESPONSE-WORKSHEET.md#five-approved-d-01-policy-details)

**Expected outcome.** Escalate before cutoff. Prefer an approved successor. A revised date needs explicit authorization through permitted bilateral governance. Any gap needs separate case approval with an accountable owner, expiry and exit criteria. The system must infer none of these outcomes.

| Event or variant | Tabletop evidence and actual outcome |
| --- | --- |
| Early escalation | The 2031-06-24 synthetic escalation is timely for the walkthrough. A successor check finds none. |
| NS-03 with no authorization | At the binding cutoff the exactly-one rule still applies because U2 remains affiliated. The procedure supplies no authorized successor, extension, gap or autonomy. The timeline stops at that unresolved disposition. It does not postpone U1's valid cutoff. |
| Separate authorized revised-date variant `NS-03-R` | Assume a revised date is permitted and expressly authorized by both institutions through the applicable governance process before cutoff. Only in this fixture does the recorded effective date move to 2031-07-08 at 12:00 UTC. A referral alone would not move it. |
| Separate authorized gap variant `NS-03-G` | A distinct synthetic approval explicitly permits a bounded gap at the binding cutoff. It names the fictional C governance owner, expires 2031-07-08 at 12:00 UTC, and ends earlier on an approved eligible successor handoff. This fixture illustrates the approval boundary. It creates no standing exception and does not resolve NS-03. |

**Result: Blocked.** Both authorized variants are consistent within their express permissions. The binding-cutoff variant lacks the case decision needed to reconcile the valid termination and the exactly-one rule. A specific Product Owner disposition or a separately authorized bounded exception is needed before applying policy to that case. Architecture must specify how to surface and enforce the unresolved state without fabricating a lifecycle state or altering a valid cutoff. Security must ensure the open case conveys no additional access. The three synthetic disposition records and timeline are the evidence.

### A-04 · Notice periods and verified delivery

**Policy and preconditions.** P01–P02 and approved policy detail 3 apply. Ordinary notice `N-04-O` and handover notice `N-04-H` are drafted 2031-03-28 and verified delivered 2031-04-01 at 09:00 UTC. N-04-H records a materially disrupted active examination, its fictional academic operations owner and expected completion on 2031-05-25. [Approved operating parameters](P0-DECISION-RESPONSE-WORKSHEET.md#approved-d-01-operating-parameters) · [Qualifying handovers](P0-DECISION-RESPONSE-WORKSHEET.md#five-approved-d-01-policy-details)

**Expected outcome.** Ordinary minimum is 30 calendar days and qualifying handover minimum is 60, both from verified delivery. Shorter notice is unavailable at launch.

| Event | Tabletop evidence and actual outcome |
| --- | --- |
| Draft and delivery | The draft date starts no clock. Verified delivery on April 1 starts both fixture clocks. A copy without verified delivery has no established start. |
| Minimum reached | Ordinary fixture reaches 30 calendar days on May 1 at 09:00 UTC. Handover fixture reaches 60 on May 31 at 09:00 UTC. Neither elapsed period alone terminates the affiliation. |
| Shortened variant | A proposed 20-calendar-day notice is rejected under launch policy. The documented material handover remains in the 60-day class. |

**Result: Pass.** The synthetic date arithmetic and activity record support the expected classification. No Product Owner clarification is needed for these examples. Operations and Architecture still need authoritative delivery evidence and a time-zone convention. Security should confirm urgent grant restrictions cannot substitute for notice.

### A-05 · Dispute escalation, alternate and extension

**Policy and preconditions.** P03–P07 and approved policy detail 4 apply. Fictional authorities `ARB-P` and `ARB-A` and both institutions' representatives are validly appointed for this fixture. Use relative business-day markers rather than assume a production calendar. [Approved dispute clocks](P0-DECISION-RESPONSE-WORKSHEET.md#approved-d-01-operating-parameters) · [Bilateral extension rule](P0-DECISION-RESPONSE-WORKSHEET.md#five-approved-d-01-policy-details)

**Expected outcome.** Start each clock only from its approved trigger. Require bilateral approval with the reason and revised deadline recorded before expiry. Use alternate and bilateral fallback without automatic termination.

| Event or variant | Tabletop evidence and actual outcome |
| --- | --- |
| Notice and dispute | Verified delivery starts the 10-business-day response period. A recorded dispute during it starts the separate five-business-day referral period. In the no-response variant, referral starts at response expiry instead. |
| Primary decision | ARB-P accepts referral. The primary decision period is 15 business days from acceptance. A separately modeled extension recorded by both institutions before expiry takes effect with the recorded reason and revised deadline. A unilateral or late extension has no effect. |
| Alternate and fallback | Without a valid extension, a missed primary decision deadline triggers alternate referral. ARB-A has five business days to accept and 15 after acceptance to decide. Alternate recusal, unavailability or timeout returns the case to the authorized bilateral representatives. No clock changes the affiliation to terminated. |

**Result: Pass for the recorded triggers and relative-time variants.** The clock decision table and synthetic approval/timeout records give the expected outcomes. The approved periods need no new decision. The baseline does not set a primary **acceptance** deadline or specify what starts fallback if the primary never accepts. That variant has no determinate policy outcome and is recorded under gaps. Product Owner and governance reviewers should clarify it before operating that path. Architecture and Operations need a calendar, version, time zone and referral evidence. Security should verify authority and audit controls.

### A-06 · Cancellation versus activation

**Policy and preconditions.** P10 and the approved cancellation parameters apply. Both fictional institutions approved the agreement. A verified representative withdraws its own institution's consent. The planned activation is 2031-08-01 at 12:00 UTC. The table specifies whether activation was pending or already effective in each variant. It does not assume how a system reaches that state. [Approved cancellation direction](P0-DECISION-RESPONSE-WORKSHEET.md#product-owner-approval-of-the-eight-d-01-directions) · [Verified receipt rule](P0-DECISION-RESPONSE-WORKSHEET.md#approved-d-01-operating-parameters)

**Expected outcome.** Earlier verified cancellation and an effective-time tie while activation is pending prevent activation. Once activation has taken effect, normal termination applies. Notify both institutions, retain the original decisions, and obtain fresh bilateral consent on resubmission.

| Variant | Tabletop evidence and actual outcome |
| --- | --- |
| Earlier receipt | Verified cancellation at 11:59 UTC, with activation pending. Activation is prevented and prior approvals remain in history. |
| Pending tie | Verified cancellation is effective at 12:00 UTC, equal to the planned activation instant. The fixture states activation is still pending. Cancellation takes precedence. |
| After activation | The fixture records activation already effective at 12:00 UTC. Cancellation is received at 12:01 UTC. The request routes to ordinary termination and does not retroactively cancel activation. |
| Resubmission | In the canceled variants, the paper audit records notice to both parties and requires new consent from both. Earlier approvals are historical evidence. |

**Result: Pass for the specified policy states.** The fixture separates effective times from observed pending/effective status. Identical timestamps do not establish which transaction commits first. No new Product Owner decision is needed for these branches. A delayed report of an earlier verified receipt after activation is already recorded needs an explicit reconciliation procedure. Architecture and Security must define the authoritative receipt and ordering evidence and return any unresolved business consequence to Product. No concurrency, retry or notification behavior was executed.

### A-07 · Historical visibility versus retention

**Policy and preconditions.** P08 and approved policy detail 5 apply. A synthetic affiliation terminates on 2031-07-01 at 12:00 UTC. The catalogue names a non-identifying report already given to U1 for an authorized reporting audience, and notice and decision evidence for a separate governance audience. C remains original owner. The fixture keeps both items under an independent owner retention schedule. An unlisted document and an individual-record request are negative controls. [Catalogue policy](P0-DECISION-RESPONSE-WORKSHEET.md#five-approved-d-01-policy-details) · [Approved visibility period](P0-DECISION-RESPONSE-WORKSHEET.md#approved-d-01-operating-parameters)

**Expected outcome.** Approved audiences have purpose-bound catalogue visibility for 90 calendar days. Unlisted and unauthorized access is unavailable. Export is disabled by default. The owner separately retains the records, and individual records require fresh scoped, purpose-bound, read-only authorization.

| Event | Tabletop evidence and actual outcome |
| --- | --- |
| Day 89, September 28 at 12:00 UTC | The reporting audience can view its listed report. The governance audience can view its listed evidence. Cross-purpose access, unlisted material and an unapproved export are denied. |
| Day 91, September 30 at 12:00 UTC | Catalogue visibility has expired for both audiences. C still owns and retains the records per its separate schedule. Visibility expiry does not cause deletion or change applicable holds. |
| Individual-record request | Catalogue or former affiliation supplies no authority. A fresh, explicitly authorized, scoped, purpose-bound, read-only compliance decision would be required. |

**Result: Pass for the before/after windows.** The catalogue fixture, access matrix and separate retention entry distinguish visibility, ownership, retention and exceptional compliance. No new policy direction is needed for these results. Catalogue owners still need to specify individual items and audiences, and the original owner sets retention by record class. Architecture and Security need to validate the exact expiry boundary, audit and deny rules, with Operations confirming retention and holds. The fixture avoids deciding boundary precision at the exact instant of expiry.

## 5. Consolidated policy gaps

| Gap | Impact and owner |
| --- | --- |
| Binding cutoff, still affiliated, no eligible successor and no specific authorization | Blocks NS-03. A system behavior that leaves the college affiliated without a primary, extends the effective date or invents an interim parent would contradict confirmed policy. Product Owner must decide the actual case. |
| Primary referral never accepted | The decision clock starts at acceptance and the alternate has an acceptance window. No primary acceptance deadline or non-acceptance fallback trigger is stated. Product Owner and governance reviewers should set the procedure. It does not reopen the approved response, referral or decision durations. |
| Earlier verified receipt is discovered after activation is recorded | The stated before/tie/after scenarios are consistent. A later-discovered earlier receipt leaves reconciliation, notification ownership and treatment of irreversible effects unspecified. Architecture and Security must define what counts as verified receipt and the durable ordering contract. Product decides any business outcome that the approved rule and ordering evidence do not settle. |
| Case owners and evidence are instance-specific | The policy names authority categories. Each case needs actual verified appointments or, for a gap, a named accountable owner, expiry and exit criteria. Catalogue audiences and owner retention schedules also need actual assignments. |
| Source wording needs alignment | C-01 describes grant-mediated access as non-crossing, and the relational sketch overstates what ownership keys guarantee. Treat both as open sign-off findings. The dependency map still labels the autonomous exception a proposal. The approved worksheet and aligned brief state the product direction, with formal architecture approval pending. [Recorded source findings](P0-ARCHITECTURE-REVIEW-REPORT.md#5-known-contradictions) · [Dependency map](DECISION-DEPENDENCY-MAP.md#proposed-d-01-clarification-dependencies) |

## 6. Product Owner decisions still required

1. **Resolve an actual binding-cutoff no-successor case before cutoff.** Record a specific disposition, with separate bounded approval for any gap. The walkthrough does not authorize one.
2. **Define the primary referral non-acceptance path.** Confirm who starts the fallback and when, including the evidence of receipt or non-acceptance needed.
3. **Approve real autonomous transitions individually** against the existing checklist. This is a case authorization, not a change to the autonomous policy.

The approved notice, dispute, retention-visibility and delegation durations remain unchanged. If the technical ordering design leaves a delayed-receipt case with an unresolved business outcome, return that question to Product rather than infer an exception.

## 7. Architecture and Security review requirements

- **Architecture and Database Architecture** should review dated classification and primary assignment enforcement, the same-instant transition boundary, preservation of ownership and D-12 invariants, and behavior under rollback and recovery.
- **Architecture and Operations** should confirm verified delivery and receipt evidence, effective-time precision and calendar versioning, referral and alternate fallback, and audit evidence for extensions.
- **Architecture and Security** should review current consent at activation, ordering of activation and cancellation, stale authorization at grant disclosure or effect, historical catalogue access and ownership boundaries, and handling of completed or already-disclosed work.
- **Security, Infrastructure and Operations** should determine what recovery evidence makes restored or queued work safe to release and confirm that catalogue expiry does not alter retention, holds or backup policy. Formal reviewers still need a reconciled baseline and an attributable decision record.

## 8. Runtime validation dependencies

The [validation plan](D01-VALIDATION-TEST-PLAN.md#8-open-decisions-and-blocked-tests) retains all **22 B–E cases as Not Run**. They require an authorized runnable candidate and synthetic environment, dated classification and transaction rules, a clock/calendar contract, D-19 request and effect checks, queue/cache and revocation behavior, and defined recovery evidence. D-05 proof remains separate if RLS adoption is pursued. Nothing in this report exercises the database, application, queue, cache or recovery stack.

## 9. Overall readiness

The six passing policy scenarios are reviewable evidence of internal consistency within their stated fixtures. A-03 needs explicit disposition of the binding-cutoff case. The primary non-acceptance and delayed-receipt questions must be tracked to the relevant owners. Canonical wording, architecture decisions, runtime evidence and attributable sign-offs remain outstanding. Record later outcomes against the exact reviewed revision in the [formal approval record](FORMAL-APPROVAL-RECORD.md). **Formal architecture approval remains pending and implementation is not authorized.**

## 10. Post-execution reconciliation

The original validation-plan audit was based on PR #2 at `2724344228865b470c9a90af5ea43a63dfc2f84e`. The seven policy checks were executed against the published plan at `e19a7722b0b46c4b6e015dbc865b112312f30ce5`. The current verified PR head for this adoption update is `e19a7722b0b46c4b6e015dbc865b112312f30ce5`. Local HEAD still matches it, and the local tabletop evidence and adoption edits remain unpublished. The original six Pass and one Blocked outcomes above are preserved.

| Issue | Subsequent disposition |
| --- | --- |
| A-03 blocked fixture | The [adopted A-03 and A-05 decisions](P0-DECISION-RESPONSE-WORKSHEET.md#adopted-a-03-and-a-05-decisions) now authorize a case-specific bounded process. NS-03 still lacks its own pre-cutoff approval and verified operating evidence. Historical result remains Blocked. The proposed exits and lock need Product Owner clarification and Architecture, Security, Database and Operations review. |
| A-05 primary non-acceptance | The adoption supplies a five-business-day primary acceptance clock and automatic alternate referral on decline, recusal or timeout. Historical A-05 Pass covered only the earlier relative-clock variants. Dispatch versus delivery, stalled escalation and termination behavior still require Product Owner and Architecture/Operations review. The five-business-day reappointment proposal is unapproved. |
| A-06 delayed observation of cancellation | Still requires Architecture and Security reconciliation of authoritative effective time versus committed state, with Operations input on downstream work. If the agreed contract leaves a business outcome unresolved, return it to Product. |
| C-01 and ownership-key wording | Unresolved architecture and security findings. Database reviews the boundary between referential integrity and query scope. |
| Q15 and Q17 | References verified in the [clarification register](P0-DECISION-RESPONSE-WORKSHEET.md#a-03-and-a-05-clarification-register). Q15 supplies the retention/export boundary. Q17 supplies audit policy context. Lock access and audit integrity mechanisms still need review. |

The [added validation criteria](D01-VALIDATION-TEST-PLAN.md#criteria-added-after-tabletop-execution) are unexecuted. No tabletop was re-run, no runtime case passed and no formal approval was granted.
