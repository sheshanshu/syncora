# Syncora API conventions

**Draft REST contract.** NestJS is the authoritative place for validation, authorization and tenant isolation. Next.js consumes the API for browser interactions and server-rendered requests. Concrete routes and DTOs require reviewed OpenAPI definitions and product authority.

## REST, versions and request structure

Proposed base path `/api/v1`. Confirm versioning and compatibility before clients depend on it. Use plural resource nouns and kebab-case path segments. Use GET for safe reads, POST for creation and explicit domain actions, PATCH for supported changes, and DELETE only where the approved retention rules and endpoint contract allow it. Use explicit actions for permitted state transitions such as approval and publication. An actor cannot approve their own submission.

Document typed parameters, query and request body. Validate path, query and DTO fields in NestJS. Reject unknown body fields and bound uploads, limits, filters and sorts. Work with explicit response projections. Keep internal database models, private fields and unrelated workflow state out of responses.

## Authentication, tenancy and cross-organization access

Declare each route public, tenant-scoped or platform-scoped. Default to protected. Derive identity and one active organization context from a validated session or credential. Under the proposed context contract, accept an organization selector only in explicitly documented context-establishing flows. An ordinary resource request cannot select a tenant by URL, query, body or header. Use separate reviewed operations for explicit cross-organization grants and audited support access. Apply scope at the resource and repository layers to lists, detail, writes, nested resources, batches, exports and async work.

Follow the [canonical authorization sequence](AUTH-AND-AUTHORIZATION.md#backend-authorization-sequence), including route-context validation, bounded resource resolution, permission, organizational and delegated scope, applicable grant checks, execution and audit. Tenant ownership constraints precede user filters, ordering, counts, pagination and export generation. Apply the same concealment policy to detail, nested resources, searches, facets, totals and exported results.

Validate every member of a bulk request independently for ownership, action, scope and required grant before any mutation. A request with an inaccessible item fails under the route's safe error contract and reveals no foreign item or result count. Recheck scope when an asynchronous export executes and when results are retrieved. See [tenant API rules](MULTI-TENANCY.md#14-api-level-tenant-isolation).

## Response, pagination, filtering and sorting

Proposed success shape is a typed resource DTO, or a collection with `items` and documented page metadata. Use a stable sort with a deterministic tie breaker when paging. Bound cursors to the authorized context, filters and ordering. Apply tenant and resource scopes before user filters, sorting, counts, pagination and exports. Publish supported filters, sort fields and limits in OpenAPI. Cursor versus offset defaults and exact metadata remain open.

| Status | Meaning |
| --- | --- |
| 200, 201, 204 | Successful result, created resource, or successful action with no response body |
| 400 | Invalid path, query or payload; safe field information where useful |
| 401 | Authentication is missing or invalid, including an expired or revoked session. |
| 403 | Authenticated denial where acknowledging the operation or resource is safe. |
| 404 | Missing or concealed resource. Return the same safe response for a missing record and a foreign-organization record the caller cannot access. |
| 409 | Domain state, uniqueness or a concurrent change prevents an operation |
| 429, 5xx | Rate limit or server failure; include safe retry guidance where appropriate |

Proposed error fields are a stable machine code, a safe message, request ID and optional per-field entries. Do not leak internal exceptions, resource existence across organizations, credentials or raw database errors.

## Rate limits, idempotency and audit

Bound sensitive auth operations and resource-heavy reads and writes. Agree limit scopes and settings with the route owner, including authenticated actor and tenant where applicable. Redis-backed coordination is a candidate under D-08. Use bounded retries and document which operations accept idempotency keys. Scope any supported key to operation and validated context, bind it to request semantics, and define replay, conflict and expiry. Prevent duplicate approvals and delivery under concurrency.

Audit security-relevant events per the matrix, including scoped role/grant changes, approved support access, attendance overrides, post-publication corrections, and exports where applicable. Record correlation and outcome without logging request secrets or sensitive payloads. Web query keys should use validated, non-secret user and organization context. Clear stale scoped data on context change.

## OpenAPI and decisions

Document auth requirements, tenancy class, request/response DTOs, errors, limits, resource and workflow permissions, and safe synthetic examples. Review breaking changes before publication. Use the local prototype’s validation and workflow tests as design inputs rather than published API contracts. Confirm session provider and transport under D-04, institutional grants under D-07 and platform support under D-14. [D-15](../05-decisions/README.md#d-15) governs versioning, request and response envelopes, error structure, filtering, sorting, pagination, route classification, session forwarding, compatibility and route-specific idempotency. These remain proposed contract choices. See the [decision register](../05-decisions/README.md).
