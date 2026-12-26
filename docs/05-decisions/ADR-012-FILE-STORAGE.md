# ADR-012 · File storage

**Status** Pending Approval  
**Date** 2026-12-26

## Context

Attachments and report files inherit resource access and retention.

## Decision

Approval remains pending. Proposed direction: Evaluate private object storage with scoped metadata and authorized downloads.

## Alternatives considered

Private object storage with short-lived grants, API-streamed private storage, or defer affected storage paths.

## Consequences

Keeps ownership and authorization explicit. Approve provider, access/revocation, retention and backup before file delivery.

## Security implications

Link reuse, revocation windows, storage lifecycle and recovery.

## Dependencies

D-02, D-06, D-17.

## Related documents

[Decision register](README.md) · [Architecture reference](../03-architecture/MULTI-TENANCY.md)
