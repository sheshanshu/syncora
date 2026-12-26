# ADR-009 · PostgreSQL hosting provider

**Status** Pending Approval  
**Date** 2026-12-26

## Context

Hosting affects roles, connectivity and backup options.

## Decision

Approval remains pending. Proposed direction: Evaluate managed PostgreSQL against the chosen deployment and isolation needs.

## Alternatives considered

Managed PostgreSQL such as Supabase or another provider, or self-managed PostgreSQL.

## Consequences

Can reduce operational burden while preserving PostgreSQL. Approve host, role and connection model, backup and restore requirements before environment provisioning.

## Security implications

Provider-specific pooler, APIs, access roles and recovery limitations.

## Dependencies

D-02, D-05.

## Related documents

[Decision register](README.md) · [Architecture reference](../03-architecture/SYSTEM-ARCHITECTURE.md)
