# ADR-002 · Backend architecture

**Status** Accepted  
**Date** 2026-12-26

## Context

The selected initial architecture establishes a web platform and a shared foundation for the approved modules.

## Decision

Use a NestJS modular monolith with one module per approved domain, REST/OpenAPI, and a consistent tenant-aware repository/service pattern.

## Alternatives considered

Distributed microservices would add operational and contract complexity for the initial delivery.

## Consequences

Domain boundaries are explicit inside one backend system.

## Security implications

Validate identity, scope and data access in NestJS; keep cross-domain access through approved contracts.

## Dependencies

Physical isolation, Prisma pattern and workers remain pending.

## Related documents

[Decision register](README.md) · [Architecture reference](../03-architecture/SYSTEM-ARCHITECTURE.md)
