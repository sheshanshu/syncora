# Architecture

[Product scope](../01-product/SCOPE-AND-BOUNDARIES.md) defines scope. The [Role & Permission Matrix](../01-product/ROLE-PERMISSION-MATRIX.md) governs access. Technical design documents record decisions within those boundaries. Follow their stated approval status and escalate conflicts to the decision owners.

| Document | Status | Responsibility |
| --- | --- | --- |
| [MULTI-TENANCY.md](MULTI-TENANCY.md) | Draft for architecture review | Tenant ownership, isolation, institutional boundaries, and cross-organization access |
| [AUTH-AND-AUTHORIZATION.md](AUTH-AND-AUTHORIZATION.md) | Draft for architecture review | Authentication, sessions, scoped authorization, and access checks |
| [DATA-MODEL.md](DATA-MODEL.md) | Draft logical model | Entity relationships, ownership, and data integrity |
| [SCHEMA-CONVENTIONS.md](SCHEMA-CONVENTIONS.md) | Draft for architecture review | Identifiers, physical naming, timestamps, constraints, and migrations |
| [SYSTEM-ARCHITECTURE.md](SYSTEM-ARCHITECTURE.md) | Draft for architecture review | Application boundaries, infrastructure, and cross-module workflows |
| [API-CONVENTIONS.md](API-CONVENTIONS.md) | Draft REST contract conventions | REST routes, validation, responses, errors, pagination, and OpenAPI |

The foundation designates `organization_id` as the proposed tenant ownership identifier. Tenant isolation must hold in both application and data-access layers. Cross-organization access needs an explicit approved grant and validated scope. Affiliation and job titles alone confer no access. Institution Admin operates within the institution they administer. Super Admin operates at platform scope, with institutional access subject to explicit product rules. Support configurable centralized, decentralized, affiliated, autonomous, and hybrid institutions.

The browser application in `apps/web` will use Next.js App Router, React, and TypeScript. It will consume the NestJS REST API in `apps/api`, which will enforce authorization and tenant isolation. Native mobile development is deferred. The multi-tenancy draft records the Next.js and NestJS application boundaries and links to the five companion drafts. Each document is pending architecture review. Confirmed decisions, proposed choices and approval gates are tracked in the [decision register](../05-decisions/README.md).

Current scope uses the Notification Engine. Standalone Chat or Inbox, student-to-student direct messaging, AI features and infrastructure, and SaaS billing implementation remain outside the current scope. Follow the product documents for the boundaries of confirmed modules.
