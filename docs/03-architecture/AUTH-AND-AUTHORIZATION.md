# Syncora authentication and authorization

**Draft for architecture review.** Defines backend access boundaries for the Next.js web app and NestJS API. [Scope](../01-product/SCOPE-AND-BOUNDARIES.md) and the [permission matrix](../01-product/ROLE-PERMISSION-MATRIX.md) own product grants.

## Identity, membership and lifecycle

Authentication establishes the global user identity. Authorization evaluates whether the verified principal may perform a specific action on a resource. An organization membership links the identity to an organization and carries status. Role assignments, permissions, scope and delegations are evaluated for that membership. The conceptual separation applies regardless of the launch cardinality and persistence choices in D-03. Login identifier uniqueness, identity linking and any switch workflow require approval.

A proposed lifecycle distinguishes invited, active, suspended and revoked memberships. Onboarding and invitation issuance follow the approved platform and institution authority. Invitations, if used, are scoped, single-use, expiring and audited. Revocation or suspension disables affected access without relying on natural session expiry. Changes in an organization do not confer access elsewhere. Platform identity and institutional context are separately authorized.

## Designations, responsibilities and grants

The confirmed roles are Student, Faculty, Institution Admin and Super Admin. An institution can configure academic, leadership, administrative and support titles. Assign titles and additional responsibilities independently from roles and permissions, at the organization membership boundary. An Institution Admin can manage assignments in their institution. The design should permit concurrent titles where policy allows. A designation is an institution-defined title. A responsibility is an operational duty, such as Examination Coordinator. Their assignments have separate histories and may be active in different units or periods. Their [conceptual lifecycle](DATA-MODEL.md#designation-and-responsibility-assignment-lifecycle) is pending D-11. Titles and responsibilities have no automatic authorization effect. See [designation ADR](../05-decisions/ADR-013-DESIGNATION-AND-STRUCTURE.md).

Permissions express actions. Scope bounds those actions to self, assigned resources, a unit, an institution, or an explicitly authorized relationship. Resource ownership, teaching or mentor assignments, and workflow state matter independently of role. Delegation is an explicit, recorded, scoped grant with revocation and approved sub-delegation rules. No delegation permits approving one's own request.

Affiliation and membership elsewhere confer no access. For an approved cross-organization operation, check the current receiving actor, the owning organization, action, resource, grant validity, and both sides’ policy. Platform support access is a time-boxed, approved and audited exception with no standing institutional content grant. Super Admin manages platform settings, institution accounts and their lifecycle, and Institution Admin accounts. Tenant operations belong to the applicable institution role. See [multi-tenancy](MULTI-TENANCY.md) and [grant ADR](../05-decisions/ADR-008-CROSS-ORGANIZATION-AUTHORIZATION.md).

## Backend authorization sequence

Use this sequence for protected NestJS operations. Public entry points follow their explicitly documented contract.

1. Authenticate the principal.
2. Validate the current session or credential, including expiry and revocation.
3. Resolve the active organization from the authoritative binding for a tenant operation. Resolve platform context separately.
4. Validate membership, organization status and assignment state, or the approved platform authority for a platform operation.
5. Confirm the route permits that context and distinguishes ordinary tenant, platform and explicitly granted operations.
6. Resolve resource ownership through the permitted data-access boundary. For a grant route, establish the candidate target from reviewed grant metadata and constrain any lookup to that boundary. Load no target content before permission and grant checks pass.
7. Evaluate the required resource action against approved roles and permissions.
8. Evaluate organizational and delegated scope, ownership or assignment, and domain state. Check grantor authority and any restrictions that apply.
9. For cross-organization operations, validate a current explicit grant against the actor, issuing and receiving organizations, purpose, resource, action and effective scope. Platform support has its own D-14 approval path.
10. Execute only the authorized operation under the validated access context. Missing, invalid, expired or mismatched context fails closed.
11. Record required audit events and return only the authorized response. Follow the [API concealment rules](API-CONVENTIONS.md#authentication-tenancy-and-cross-organization-access).

NestJS guards establish identity and context and check route eligibility. Services apply resource and workflow policy. Repositories enforce organizational constraints on reads, writes, exports and async operations. The web app reflects access in navigation and clears scoped state when context changes. Server enforcement applies equally to browser and server-rendered calls.

## Sessions, revocation and security

**Proposed, D-04:** Evaluate same-origin browser requests with secure, HttpOnly cookies carrying an opaque server-managed session reference. Compare with centrally validated token-based sessions and a managed identity provider. Provider, transport, exact proxy path, CSRF controls, lifetimes, rotation and renewal remain pending. Supabase Auth requires its own approval. The local prototype demonstrates invitation, revocable sessions and refresh behavior. Its bearer flow and validity periods are implementation evidence only.

Before approving the session contract, establish logout, concurrent renewal, replay handling where relevant, context invalidation and safe credential storage. Keep session material out of URLs, logs and shared caches. Rate limit sensitive operations and use safe, non-enumerating responses. Log required security events with actor, organization or platform scope, action, outcome and correlation ID. Include role/designation changes, approval decisions, delegation, attempted and permitted cross-organization access, and session revocations where required. Restrict audit access to authorized scope.

## Open decisions and verification

| Implementation path | Prerequisites and approval boundary |
| --- | --- |
| Authentication and session | [D-03](../05-decisions/README.md#d-03) and [D-04](../05-decisions/README.md#d-04) govern identity, membership, provider, session binding, context validation, revocation and CSRF. Confirm the forwarding contract with D-15 before browser integration. |
| Protected resource authorization | Confirm the role/action matrix and resource model. D-12 governs hierarchy-backed scope, D-19 governs repository enforcement and cache invalidation, and D-07 gates cross-organization grants. Delegation is explicitly scoped and audited. |
| Designation and responsibility | D-11 governs assignment multiplicity, effective periods, lifecycle and UI. D-12 governs unit links. Neither decision is a universal login or session prerequisite. See the [assignment model](DATA-MODEL.md#designation-and-responsibility-assignment-lifecycle). |
| Platform support and aggregates | D-14 gates support approval, time-limited scoped access, audit and aggregate disclosure. D-07 governs separate institutional grants and D-17 supplies lifecycle constraints. |

Verify same-tenant allowed actions, cross-tenant denials, expired/revoked sessions, membership and organization suspension, grant expiry, concurrent invitation activation, and scope on exports and jobs. Test that assigning or removing titles has no automatic access effect. The local milestone and shared-workflow tests are examples. This repository contains no approved auth implementation.

Related [API conventions](API-CONVENTIONS.md), [data model](DATA-MODEL.md), and [decision register](../05-decisions/README.md).
