# Syncora authentication and authorization

**Draft for architecture review.** Follow [Scope and Boundaries](../01-product/SCOPE-AND-BOUNDARIES.md) and the [Role & Permission Matrix](../01-product/ROLE-PERMISSION-MATRIX.md) for all role grants, action permissions and boundaries.

## Identity and session lifecycle

Institution onboarding and account provision follow the approved platform and institution workflows. The local prototype's `src/access.ts` and `src/institutions.ts` demonstrate invitation-based activation, login, refresh and logout. The prototype binds access to a revocable server-side session, stores refresh and invitation token digests, and checks account and institution activity. These are useful mechanics to evaluate for the Next.js browser client. The prototype's bearer-token transport, account uniqueness, token lifetimes and credential implementation do not establish production defaults.

Proposed browser integration uses a same-origin request path and server-managed session credentials in Secure, HttpOnly cookies. Evaluate the cookie attributes, CSRF protections for state-changing requests, expiry and renewal behavior, and session binding before adopting this approach. Keep secrets and reusable credentials out of client state, shared caches, URLs and logs. Use vetted libraries and keep credential verification, session invalidation and security-sensitive audit records on the server. Present generic authentication failures and rate-limit abuse-sensitive operations.

If the approved design uses refresh rotation, make renewal atomic, handle simultaneous refresh attempts, and define replay and revocation behavior. For invitation activation, verify the invited account and organization, enforce expiry and single use, and commit activation with its audit event. Authoritative account, membership and organization state determines whether a request can proceed.

## Authorization on every protected operation

1. Authenticate the request and resolve the active principal and session.
2. For tenant-bound operations, establish a validated organization context from the authoritative account or membership relationship. A slug, URL, header or body field is a requested context and has no authority by itself.
3. Verify that the active system role has the requested module/action permission. Apply its scope, organizational relationships and any explicitly assigned delegated authority.
4. Resolve the resource inside that scope. Check ownership, assignment and domain state where the action depends on them. Repeat scope enforcement in the data-access layer for reads, lists, exports and writes.
5. Deny if a required fact is missing, the grant is invalid, or the resource falls outside scope. Record required audit events without exposing private content.

NestJS guards can establish authenticated context and route-level eligibility. Services and repositories enforce resource-level access and workflow state. Next.js may use permissions to display navigation and controls. Server-side API checks remain authoritative.

## Role boundaries

The currently confirmed active system roles are Student, Faculty, Institution Admin and Super Admin.

- **Student and Faculty** operate within the applicable self or assigned scope in the matrix. Students have no Leave Management access. Faculty leave access is self-scoped unless explicitly assigned approval or administrative authority applies.
- **Institution Admin** operates within their own institution or applicable college scope. Institutional workflows still apply to administrative actions.
- **Super Admin** operates at platform scope. Platform authority never implies standing access to institutional academic, personal or individual employee-leave records. Cross-institution access requires explicit approval and appropriate scoping. The detailed controlled support-access workflow remains a product decision.
- **Titles and responsibilities** remain separate from roles, permissions, organizational scope and delegation. Assigning HOD or another title confers no automatic permission. Model specialized governance roles only as permitted by the approved product and matrix decisions. Parent and Staff/Management role representation remain unresolved.

## Tests and open decisions

Cover valid and denied actions for self, assigned and institution scopes, expired or revoked sessions, suspended organizations, stale assignments, explicit delegations, cross-institution reads and writes, and Super Admin visibility. Include list, export and background-job paths. Test invitations and session refresh under concurrency. The local `tests/milestone.e2e.cjs` and `tests/step3.e2e.cjs` show examples of scoped onboarding, separate dashboards, approval visibility and cross-tenant isolation. They do not validate the target implementation.

Confirm identity uniqueness and launch membership behavior, browser session transport, session lifetimes, and approved support-access mechanics before implementation. See [data model](DATA-MODEL.md) and [API conventions](API-CONVENTIONS.md).
