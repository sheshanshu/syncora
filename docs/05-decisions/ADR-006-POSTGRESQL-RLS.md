# ADR-006 · PostgreSQL row-level security

**Status** Pending Approval  
**Date** 2026-12-26

## Context

Database policies could enforce isolation independently of query filters.

## Decision

Approval remains pending. Proposed direction: Require the proof of concept before adopting.

## Alternatives considered

Adopt after proof of concept, explicitly defer, or reject for the initial model.

## Consequences

Independent database control if correctly configured. Approve adoption or explicit deferral before SQL role and isolation design. Proof of concept required before adoption.

## Security implications

Pooling, roles, background and maintenance paths may have inconsistent context.

## Dependencies

D-02, D-06, D-19.

## Related documents

[Decision register](README.md) · [Architecture reference](../03-architecture/SCHEMA-CONVENTIONS.md)

## Proof-of-concept acceptance gate

[D-05](README.md#d-05) remains Pending Approval. Proof of concept is required for adoption. [D-19](README.md#d-19) separately approves the application data-access design, including the case where RLS is deferred.

| Scenario | Expected result |
| --- | --- |
| Authorized Tenant A and Tenant B access | Each can access its own permitted rows under the intended runtime role. |
| Tenant A requests Tenant B rows | Reads, updates and deletes cannot access or mutate B's rows. |
| Tenant-aware joins | Related rows outside the tenant boundary cannot appear in protected results. |
| Worker context | Missing, expired or mismatched context fails closed. Valid scoped work is isolated. |
| Pool and transactions | Parallel requests and reused connections remain isolated. Rollback and connection reset leave no usable stale context. |
| Platform operations | Only approved platform paths reach authorized platform data; tenant policy remains in force for ordinary operations. |
| Database roles and migrations | Runtime roles cannot circumvent the intended policies. Ownership, application and migration privileges are verified separately. |

Exercise all cases through candidate Prisma integration and pool settings. Record expected-denial and allowed-path evidence, role assumptions, concurrency and operational overhead. Authentication, resource authorization and repository scope remain required. Architecture must approve adoption or explicit deferral. The proof of concept is future work.
