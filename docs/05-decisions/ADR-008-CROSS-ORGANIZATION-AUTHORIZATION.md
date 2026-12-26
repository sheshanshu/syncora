# ADR-008 · Cross-organization authorization

**Status** Pending Approval  
**Date** 2026-12-26

## Context

Affiliation and platform authority alone cannot confer access.

## Decision

Approval remains pending. Proposed direction: Use enumerated, expiring, owner-approved grants subject to approved per-operation policy.

## Alternatives considered

Per-resource grants approved by owning institution, dual approval for sensitive operations, or defer operations requiring grants.

## Consequences

Limits access to a traceable actor, resource and action. Approve grantor/approver, actions, resources, duration, revocation and audit before enabling any cross-organization operation.

## Security implications

Approval workload, stale grants and ambiguous receiving scope.

## Dependencies

D-01 and D-03 define the parties and actor context. D-17 governs lifecycle interactions. D-14 separately approves platform support.

## Related documents

[Decision register](README.md) · [Architecture reference](../03-architecture/MULTI-TENANCY.md)

See the [proposed affiliation grant contract](../03-architecture/MULTI-TENANCY.md#151-proposed-affiliation-grant-contract) for participants, purpose, scope, approval, use, expiry, revocation and audit. [D-07](README.md#d-07) is the authority for institutional grant approval. Evaluate suspension, approver authority loss and recipient refusal before adoption.
