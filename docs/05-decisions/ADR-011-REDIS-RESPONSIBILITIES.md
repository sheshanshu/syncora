# ADR-011 · Redis responsibilities

**Status** Pending Approval  
**Date** 2026-12-26

## Context

Selected Redis needs explicit duties and failure contracts.

## Decision

Approval remains pending. Proposed direction: Evaluate notification job coordination first, keeping durable intent in PostgreSQL.

## Alternatives considered

Queue coordination only; additional caching, rate limits, expiring state or coordination; defer any unneeded duty.

## Consequences

Supports near-real-time dispatch and bounded retries. Approve queue design, per-tenant fairness, retries, deduplication, suspension and failure handling before Redis integration.

## Security implications

Outbox handoff gaps, duplication, stale cache and worker failure.

## Dependencies

D-02, D-09, D-17.

## Related documents

[Decision register](README.md) · [Architecture reference](../03-architecture/SYSTEM-ARCHITECTURE.md)
