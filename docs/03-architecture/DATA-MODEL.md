# Syncora conceptual data model

**Draft for architecture review.** Entity names identify responsibilities and ownership. Physical shape, multiplicity and implementation are subject to approval. Follow [scope](../01-product/SCOPE-AND-BOUNDARIES.md) and the [permission matrix](../01-product/ROLE-PERMISSION-MATRIX.md).

## Platform, organizations and structures

| Concept | Ownership and relationships |
| --- | --- |
| Platform | Global operating boundary. Owns platform configuration, provisioning records, platform roles and appropriate audit metadata. Platform access has a distinct authorization path. |
| Organization / institution | Ownership root for tenant data. An institution is an educational organization. College ownership is pending D-01. Independent organizations have separate ownership; internal college units remain within the parent tenant if that model is approved. |
| Organizational unit | Tenant-owned, configurable unit with optional parent. Campus is an optional location/unit and department is an internal academic unit. Programs/courses, classes and subjects are academic concepts, not ownership roots. |
| Organization relationship / affiliation | Separately governed relationship between organizations. Parent university and affiliated college are relationship participants, not a universal hierarchy. The relationship carries no authorization. |
| Shared reference data | Global non-sensitive data available according to reference-data policy. Tenant-specific configuration is owned by its organization. |

Internal hierarchy describes relationships between units within a tenant. Ownership uses `organization_id`. Authorization derives from assigned scope or an explicit grant. Illustrative structures include University → Faculty → Department, University → School → Department, College → Department, and Institution → Campus → Department. None is required globally. D-12 covers unit types, allowed parent/child relations, validation and reorganization rules. See [multi-tenancy](MULTI-TENANCY.md).

### Ownership categories

Use the four classifications in [multi-tenancy](MULTI-TENANCY.md#61-classification). Organization registration and provisioning are platform-owned. The Organization record anchors the boundary referenced by tenant-owned academic and operational rows. Organization memberships, affiliations, grants, delegations and title/duty assignments are relationship-owned. Their authoritative endpoints, managing authority and lifecycle must be recorded. Global reference data covers non-sensitive common values such as time-zone names. Credentials and institutional records are excluded. Global identity is platform-governed and access-restricted. Unit and self scope qualify ownership or visibility within those categories.

### Organizational hierarchy lifecycle

D-12 evaluates a configurable typed tree, a directed acyclic graph if multiple parents are justified, and a fixed hierarchy as an alternative. A typed hierarchy is recommended. Decide allowed parent-child types, institution-specific types, roots and parentless units, depth and parent cardinality. Examples include Faculties, Schools, Divisions, Campuses, Departments, Programs where modeled as units, and Administrative Units with sub-units. Academic Programs can also exist as domain records linked to units. None mandates a fixed hierarchy.

Require same-organization parent relationships. Reject self-parenting, cycles, invalid type pairs and moves below a descendant. For proposed creation, move, merge, split, deactivation or reactivation, validate the resulting relationships and effective dates before applying the change.

A department transfer, campus change or faculty restructure preserves historical academic ownership and effective assignments. Record predecessor/successor units and effective relationship changes where relevant. For mergers, splits and deactivation, explicitly review current faculty, designation and responsibility assignments, delegated permissions and affected scopes. Retire or reassign only through approved actions, preserve effective history, and invalidate changed authorization caches under D-19. Parent organization or unit links never automatically inherit access to child records. A change crossing tenant ownership requires a separately approved process.

## Identity, role and authorization concepts

| Concept | Purpose, ownership and access |
| --- | --- |
| Global user identity | Global account principal. It can be associated with memberships. Access to institution records requires independent membership or grant evaluation. Uniqueness and activation remain pending. |
| Organization membership | Organization relationship with identity and status. Holds institution context, role and designation assignments. Launch cardinality and switching are pending D-03. |
| System role and permission | An approved role groups action permissions. A role-permission assignment is access policy. A membership role assignment binds a currently approved role to member and organizational scope. Platform role assignments use platform authorization. |
| Organizational scope and delegated authority | Scope describes where an action applies. Delegation is explicit and bounded by action, scope, time and grantor authority. Revocation is separate from role/title changes. |
| Designation and designation assignment | Institution-owned configurable titles and their assignments to memberships. Academic, leadership, administrative and support examples appear in the matrix. Responsibilities are independently recorded. Permit concurrent assignments where approved, and preserve auditable assignment history. Neither record grants a role or permission. |
| Responsibility and responsibility assignment | An institution-defined operational duty, such as an Examination or Timetable Coordinator. Its assignment is a separate relationship with membership and optional unit. It grants no authority on its own. |
| Cross-organization grant | Relationship-owned record governing a specific resource, operation, issuing organization, recipient, scope, approver and validity. Record revocation, expiration and use. Grant policy is pending D-07. |
| Invitation, session and audit | Invitations bind intended account/membership and context. Sessions identify authenticated principal and validated context. Audit records classify platform or organization scope and record actor, action and permitted resource metadata. |

```mermaid
erDiagram
    GLOBAL_IDENTITY ||--o{ MEMBERSHIP : may_hold
    ORGANIZATION ||--o{ MEMBERSHIP : validates
    ORGANIZATION ||--o{ ORGANIZATIONAL_UNIT : owns
    ORGANIZATION ||--o{ DESIGNATION : defines
    MEMBERSHIP ||--o{ DESIGNATION_ASSIGNMENT : carries
    DESIGNATION ||--o{ DESIGNATION_ASSIGNMENT : describes
    MEMBERSHIP ||--o{ MEMBERSHIP_ROLE_ASSIGNMENT : receives
    SYSTEM_ROLE ||--o{ MEMBERSHIP_ROLE_ASSIGNMENT : identifies
    SYSTEM_ROLE ||--o{ ROLE_PERMISSION_ASSIGNMENT : includes
    PERMISSION ||--o{ ROLE_PERMISSION_ASSIGNMENT : authorizes
    ORGANIZATION ||--o{ RESPONSIBILITY : defines
    MEMBERSHIP ||--o{ RESPONSIBILITY_ASSIGNMENT : carries
    RESPONSIBILITY ||--o{ RESPONSIBILITY_ASSIGNMENT : describes
    ORGANIZATION ||--o{ AFFILIATION : participates
    ORGANIZATION ||--o{ CROSS_ORGANIZATION_GRANT : issues
```

The diagram shows selected conceptual relationships. Grant recipient and actor constraints are described in the grant contract. It does not approve multiple memberships at launch or determine whether a particular college is independent.

### Designation and responsibility assignment lifecycle

The conceptual model can represent concurrent designations and duties, optional unit bindings, distinct effective periods, and historical assignments. A Faculty member may hold Professor and HOD as organizational labels and coordinate examinations as a duty. Any review action and department scope come from a separately approved access assignment. D-11 governs multiple active assignments, UI, and when approval is required. D-12 governs the unit associations.

A proposed record may be approved when required, then active in its effective period. It may be suspended, expire or be revoked. Reactivation, reassignment and approval rules remain pending. Retain auditable history of who assigned, approved, ended or changed an assignment. None of these transitions grants or expands tenant, cross-organization, role, permission or administrative access. If policy uses an assignment as an eligibility input, the authorization or delegation remains explicit and independently revocable.

See the [grant contract](MULTI-TENANCY.md#15-cross-tenant-access-and-affiliation) and [ADR-013](../05-decisions/ADR-013-DESIGNATION-AND-STRUCTURE.md).

## Confirmed capabilities and data ownership

| Domain | Ownership and important links |
| --- | --- |
| Institution Management and Super Admin Portal | Platform-owned lifecycle, configuration and authorized aggregate projections. No standing view of individual institutional records. |
| Registration, User Management, Organization Management and Settings | Platform-owned institution onboarding and platform settings. Tenant-owned account invitations, institutional memberships and policies. Personal settings follow self or membership scope. |
| Profile, People and Dashboard | Authorized projections of identity, membership, directory and domain records. Distinct dashboards do not replicate ownership. |
| Authentication, Role and Permission Management | Supporting capabilities described above. |
| Academic Structure and Timetable | Tenant-owned departments, programs/courses, classes, subjects, academic sessions, enrollment, teaching assignments, room allocations and schedules. |
| Calendar, Events, Tasks and Notices | Tenant-owned scheduling, event and audience records, tasks and notices, within approved role boundaries. Calendar also reads authorized projections of other domains. Student Tasks remains pending. |
| Attendance, Assignments, Exams and Results | Tenant-owned records reference the academic context. Assignment submissions belong to the student within institution scope; Faculty grading follows assignment scope. Preserve fixed T through end of T+2 for Faculty attendance marking and correction. Results access requires publication and the approved ownership scope. |
| Library, Fees, Transport and Hostel | Tenant-owned catalog and circulation, institutional fee records and adjustments, routes and assignments, room allocations and applications. Preserve per-domain student access and staff boundaries. Commercial subscriptions and plan fields are excluded. |
| Mentor Connect | Tenant-scoped, explicitly assigned mentor relationships and authorized communications through the Notification Engine. |
| Approvals and Leave Management | Approval owns routing and decision metadata. Leave owns requests, balances, types, policies and history. Students are excluded. Timetable owns lecture changes and Calendar displays their outcomes. |
| Notifications and Messages | Tenant-scoped event intent, authorized recipients and delivery state, with explicit classification for approved platform notifications. Current messaging remains within the engine. |
| Reports and Help & Support | Reporting uses authorized source projections and approved platform aggregates. Help & Support starts within approved static scope; a ticket workflow is pending. |

## Integrity and review

Require matching organizational ownership in tenant relationships, including joins, files and job references. Apply data access constraints before search, pagination and aggregation. Transactional changes keep domain state, approval effects, audit and notification intent consistent where required. Preserve sensitive leave details separately from student schedule notices.

The local prototype’s account, institution, event, approval and notification records are useful examples of scoped integrity and deduplication. Its migrations describe that prototype. This draft establishes no migration history for the new repository. Resolve D-01, D-02, D-03, D-12 and entity classification before the affected ownership, identity and hierarchy schema. D-11 gates physical modeling for designation and responsibility assignments. See [schema conventions](SCHEMA-CONVENTIONS.md) and the [decision register](../05-decisions/README.md).
