# Architecture

[Product scope](../01-product/SCOPE-AND-BOUNDARIES.md) defines scope. The [Role & Permission Matrix](../01-product/ROLE-PERMISSION-MATRIX.md) governs access. Technical design documents record decisions within those boundaries. Follow their stated approval status and escalate conflicts to the decision owners.

| Document | Status and responsibility |
| --- | --- |
| [MULTI-TENANCY.md](MULTI-TENANCY.md) | Existing draft for architecture review. Covers tenant ownership, isolation, institutional boundaries, and cross-organization access. |
| `AUTH-AND-AUTHORIZATION.md` | Pending canonical source for authentication, authorization, roles, permissions, and scope. |
| `DATA-MODEL.md` | Pending canonical source for entity relationships, ownership, and data modeling. |
| `SCHEMA-CONVENTIONS.md` | Pending canonical source for identifiers, naming, timestamps, indexes, and constraints. |
| `SYSTEM-ARCHITECTURE.md` | Pending canonical source for system topology and service boundaries. |
| `API-CONVENTIONS.md` | Pending canonical source for REST naming, validation, versioning, responses, and errors. |

The foundation designates `organization_id` as the proposed tenant ownership identifier. Tenant isolation must hold in both application and data-access layers. Cross-organization access needs an explicit approved grant and validated scope. Affiliation and job titles alone confer no access. Institution Admin operates within the institution they administer. Super Admin operates at platform scope, with institutional access subject to explicit product rules. Support configurable centralized, decentralized, affiliated, autonomous, and hybrid institutions.

Next.js App Router is the frontend baseline for `apps/web`. The scope document's Architectural Boundaries section and the tenancy draft retain their original Flutter references for later documentation alignment. Native mobile development is deferred. Older prototype exports include architecture, JWT, API, and schema material with different assumptions. Review those sources before adopting any of them as canonical documents.

Current scope uses the Notification Engine. Standalone Chat or Inbox, student-to-student direct messaging, AI features and infrastructure, and SaaS billing implementation remain outside the current scope. Follow the product documents for the boundaries of confirmed modules.
