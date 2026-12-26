# ADR-010 · Notification providers

**Status** Pending Approval  
**Date** 2026-12-26

## Context

Channels and providers affect reach, delivery status and privacy.

## Decision

Approval remains pending. Proposed direction: Confirm scope-relevant channels and evaluate swappable adapters; FCM and email providers are candidates.

## Alternatives considered

In-app plus approved push/email/SMS rollout, or smaller initial provider set with explicit scope confirmation.

## Consequences

Provider portability and normalized outcomes. Approve channel rollout, provider, recipient policy, retention and failure semantics before external delivery.

## Security implications

Recipient/device association, privacy, outages and retry ambiguity.

## Dependencies

D-03, D-08, D-18.

## Related documents

[Decision register](README.md) · [Architecture reference](../03-architecture/SYSTEM-ARCHITECTURE.md)
