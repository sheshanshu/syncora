# ADR-004 · Database isolation strategy

**Status** Pending Approval  
**Date** 2026-12-26

## Context

The database boundary drives queries, constraints and recovery.

## Decision

Approval remains pending. Proposed direction: Shared PostgreSQL database and schema with scoped access and tenant-aware integrity.

## Alternatives considered

Shared database/schema, schema per tenant, or database per tenant.

## Consequences

Uniform delivery and lower operational complexity. Approve physical isolation, exception policy and final entity ownership before the first schema.

## Security implications

Shared blast radius and tenant-only recovery complexity.

## Dependencies

D-01, D-05, D-06, D-19.

## Related documents

[Decision register](README.md) · [Architecture reference](../03-architecture/SCHEMA-CONVENTIONS.md)

Compare operational cost, tenant recovery and reporting, backup scope, isolation, onboarding, migrations and performance before approving a model. See [option comparison](../03-architecture/MULTI-TENANCY.md#52-decision-adg-2--database-isolation-strategy).
