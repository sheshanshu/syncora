# ADR-001 · Technology stack

**Status** Accepted  
**Date** 2026-12-26

## Context

The selected initial architecture establishes a web platform and a shared foundation for the approved modules.

## Decision

Adopt Next.js/React/TypeScript, App Router, Tailwind CSS, shadcn/ui, React Hook Form, Zod, TanStack Query, Zustand, TanStack Table, Apache ECharts and Lucide React for web; NestJS/TypeScript REST, Prisma and PostgreSQL for backend; Redis, pnpm, Docker, Nginx, Git and GitHub for infrastructure and tooling.

## Alternatives considered

A separate native client and a different frontend stack were outside the selected initial web direction. Provider selection remains independent.

## Consequences

Next.js owns presentation; NestJS is the backend enforcement point. Native mobile is deferred.

## Security implications

No database or tenant privilege is granted to the browser.

## Dependencies

Provider and Redis duties follow D-04, D-06, D-08 and D-09.

## Related documents

[Decision register](README.md) · [Architecture reference](../03-architecture/SYSTEM-ARCHITECTURE.md)
