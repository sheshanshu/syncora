# Syncora data model

**Draft logical model.** Entity names describe responsibilities. They do not define an approved Prisma schema. The [scope](../01-product/SCOPE-AND-BOUNDARIES.md) and [permission matrix](../01-product/ROLE-PERMISSION-MATRIX.md) govern which capabilities and access relationships are allowed.

## Ownership and relationships

| Entity family | Ownership and relationships |
| --- | --- |
| Organization and organizational units | Organization is the proposed tenant root. Tenant-owned units use `organization_id` and a configurable hierarchy. Represent affiliations explicitly. Decide whether affiliated colleges are independent tenants or units before fixing the schema. Affiliation alone conveys no access. |
| Identity, membership and role assignments | Identity represents a person or account. The proposed membership model associates identities with an organization and holds scoped assignments. Physical separation and launch membership cardinality remain open. System role, permission, organizational scope, designation and delegated authority are distinct. Use tenant-owned records for institution-specific titles and duties. |
| Invitation and session | Bind invitations to their intended account or membership and institution where applicable. Bind sessions to the authenticated identity and authoritative context. Keep activation, expiry and revocation state separate from profile data. Keep platform scope explicit. |
| Audit | Record actor, relevant organization or platform scope, action, resource reference, timestamp and correlation reference for required events. Keep audit access scoped, including for files and reports. |
| Academic structure and delivery | Institution-owned academic sessions, units, programs, classes or sections and subjects. Enrollment and teaching assignments link people to academic scope. Timetable and Calendar derive visibility from their source records and approved assignments. |
| Academic workflows | Attendance, assignments and submissions, exams and results reference the owning organization and the relevant academic context. Student ownership and Faculty assignment are separate relationships. Enforce authorization and publication state before returning results. |
| Operational domains | Preserve ownership within the confirmed Events, Tasks, Notices, People, Reports, Library, Fees, Transport, Hostel, Mentor Connect and Leave Management boundaries. Domain records and their attachments stay tenant-scoped. Analytics and exports inherit source-resource permissions. |
| Approval and notification | The generic approval record references the source domain and tracks routing and decisions. The source domain owns its authoritative status and business effects. Notification intent and recipient delivery are separate concepts, scoped by organization and validated audience. Current-version messaging uses the Notification Engine. |

## Integrity and lifecycle

Use `organization_id` consistently for tenant-owned rows and associations, including joins, jobs and reporting projections where applicable. Require referenced tenant-owned records to match the same organization. Prefer tenant-aware foreign keys on high-risk paths and review any exceptions. Cross-organization access is evaluated through authorized grants and scoped relationships rather than through ownership changes or nullable tenant identifiers. Platform-owned and shared reference records need explicit classification.

Record domain transitions transactionally where a change also updates approvals, audit or delivery intent. Leave Management owns leave types, policies, requests and balances. Timetable owns affected lecture changes. Keep operational notices to students free of employee leave details. Attendance marking and correction share the approved fixed T through end-of-T+2 window. Confirm the cutoff timezone mechanics separately. Keep institutional fee records within their approved domain. The model excludes SaaS subscriptions, plan fields and payment-gateway integration.

## Prototype evidence and design gates

The local `prisma/schema.prisma` and migrations show a small implemented slice: `Institution`, `Account`, `Invitation`, `Session`, `AuditEvent`, approvals, event audiences and participants, private attachments, and notification jobs and delivery records. They demonstrate scoped foreign keys and deduplication constraints. The prototype's `institutionId` and single-institution account shape are historical implementation choices. Use `organization_id` in the target design and decide the identity/membership shape independently. The two prototype migrations are evidence for review, not the new repo's migration history.

Before drafting Prisma models, resolve affiliation ownership, launch membership behavior, identity uniqueness, physical tenant isolation, and tenant lifecycle and retention policy with the relevant owners. Leave unconfirmed role representation and access decisions to product review. Use [schema conventions](SCHEMA-CONVENTIONS.md) to translate the approved logical model into physical tables.
