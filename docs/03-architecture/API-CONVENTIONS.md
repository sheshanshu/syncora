# Syncora API conventions

**Draft REST contract conventions.** The NestJS API serves the Next.js web application. The approved scope and role matrix govern which endpoints can be introduced and who can use them. The examples here describe the contract format. A reviewed OpenAPI document will define concrete routes and schemas.

## Routes and request validation

- Propose a versioned base path such as `/api/v1`. The local prototype uses `/api`. Agree the target path and public versioning policy before clients depend on either convention.
- Prefer plural resource nouns and kebab-case path segments. Use GET for reads, POST for creation or explicit domain actions, PATCH for supported partial changes and DELETE only where a reviewed contract supports deletion. For approval and publication, use explicit transitions with permission and workflow checks.
- Validate path, query and body against endpoint DTOs in NestJS. Reject unknown body fields and enforce bounds on filter values, sort fields, pagination and uploads. Next.js form validation is for immediate feedback. The API validates every request independently.
- Derive principal and organization context from the authentication and authorization flow. An organization supplied in routing or a payload designates the requested context and must be checked. Apply scope before filtering, totals, pagination and projections.
- Return explicit response DTOs. Keep Prisma records, internal workflow details, credentials, and tenant-private fields outside client responses.

## Responses, errors and lists

Use ordinary HTTP semantics. Propose a typed resource DTO for a single success and an `items` collection with explicit page metadata for listings. Choose a stable cursor and tie-breaker where cursor pagination is adopted. Any totals describe the authorized result set. Use offsets only where documented and where clients need numbered pages.

Proposed error shape:

```json
{
  "code": "VALIDATION_FAILED",
  "message": "Check the submitted fields.",
  "requestId": "req_example",
  "fieldErrors": [
    { "field": "title", "code": "REQUIRED" }
  ]
}
```

| Status | Contract guidance |
| --- | --- |
| 200 / 201 / 204 | Successful request, created resource, or success with no response body. |
| 400 | Invalid request shape or parameter. Return safe field errors where useful. |
| 401 | Authentication is missing, expired or invalid. |
| 403 | The caller is authenticated but the operation is forbidden and it is safe to expose that distinction. |
| 404 | The resource is absent or outside the caller's authorized visibility where existence is private. |
| 409 | A reviewed uniqueness rule, workflow state or concurrent update conflicts with the action. |
| 429 / 5xx | Rate limiting or server failure. Use bounded retry guidance where appropriate and return a safe message and request ID. |

Keep machine-readable error codes stable and avoid including stack traces, raw database errors or details that reveal another tenant's records. Require documented retry behavior for writes. Where idempotency keys are supported, scope them to the caller or tenant and operation, bind them to the request semantics, and define expiry. Approval decisions and notification enqueueing need concurrency and duplicate-delivery handling.

## OpenAPI and web integration

Describe the authentication scheme, authorization and visibility expectations, DTOs, pagination, error responses and state transitions. Use synthetic examples. Treat breaking changes to routes, input semantics, or response guarantees as explicit versioning decisions. In Next.js, partition personalized queries by validated user and organization context using non-secret identifiers, discard stale data on context changes, and avoid shared caching of protected responses. The [authentication draft](AUTH-AND-AUTHORIZATION.md) describes where enforcement belongs.

The local prototype's `src/main.ts` demonstrates centralized DTO validation and its controllers show route naming, scoped listings and explicit approval decisions. The prototype's `tests/step3.e2e.cjs` illustrates visibility checks, a conflicting concurrent approval, and notification deduplication. Treat these as contract-test inputs. The final base path, success and error representation, pagination defaults and compatibility policy remain for API review.
