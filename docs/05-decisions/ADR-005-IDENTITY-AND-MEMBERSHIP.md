# ADR-005 · Global identity and organization membership

**Status** Pending Approval  
**Date** 2026-12-26

## Context

Identity uniqueness, invitations, role assignment and session binding depend on it.

## Decision

Approval remains pending. Proposed direction: Separate identity from membership. Approve launch cardinality independently.

## Alternatives considered

Single organization per identity; separate identity with one enabled membership at launch; or multi-membership with selection.

## Consequences

Supports future institutional relationships without conflating access. Approve login uniqueness, invitation linking, cardinality, lifecycle and switching before identity schema and auth.

## Security implications

Account linking and switching can expose or mix data without explicit policy.

## Dependencies

D-01 for organization boundaries. D-04 consumes the approved identity and membership contract.

## Related documents

[Decision register](README.md) · [Architecture reference](../03-architecture/AUTH-AND-AUTHORIZATION.md)
