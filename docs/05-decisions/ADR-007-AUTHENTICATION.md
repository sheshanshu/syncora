# ADR-007 · Authentication architecture

**Status** Pending Approval  
**Date** 2026-12-26

## Context

Next.js and NestJS need a shared session contract before protected requests.

## Decision

Approval remains pending. Proposed direction: Evaluate same-origin server-managed opaque sessions first.

## Alternatives considered

App-managed opaque sessions, token-based sessions, or approved managed identity provider.

## Consequences

Central invalidation and less browser credential exposure. Approve provider, topology, credentials, lifetimes, renewal, revocation and CSRF controls before protected routes.

## Security implications

CSRF, distributed session state and renewal need validation.

## Dependencies

D-03 for identity and membership; D-06 where provider deployment matters. Coordinate browser forwarding with D-15. Designation multiplicity and assignment lifecycle are separate under D-11.

## Related documents

[Decision register](README.md) · [Architecture reference](../03-architecture/AUTH-AND-AUTHORIZATION.md)
