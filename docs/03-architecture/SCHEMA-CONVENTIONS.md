# Syncora schema conventions

**Draft for architecture review.** Applies after review of the [logical model](DATA-MODEL.md) and [tenant isolation strategy](MULTI-TENANCY.md). Illustrations describe integrity requirements.

## Names, identifiers and ownership

| Concern | Convention |
| --- | --- |
| Names | Proposed singular PascalCase Prisma model names and camelCase fields. Map physical PostgreSQL names to lower snake_case with Prisma mapping annotations. |
| Primary IDs | Proposed opaque UUIDs for new primary entities. Join keys and externally visible identifiers follow the reviewed entity contract. Possessing an ID carries no permissions. |
| Organization ownership | Use physical `organization_id` and Prisma `organizationId` for tenant ownership. Require a value on tenant-owned rows. Domain-specific IDs may identify an entity within the domain. |
| Platform-owned and global reference data | Organization registration and platform lifecycle records are platform-owned. Global identities are access-restricted platform records. Global reference data contains non-sensitive shared values. An absent organization ID never expands access. |
| Relationship-owned records | Memberships, scoped assignments and delegations, affiliations and cross-organization grants have explicit endpoints and authority. Tenant-bound edges preserve same-organization consistency. Cross-organization edges require dedicated governance and constraints. |
| Dates and timestamps | Use timezone-aware instants for events and date-only values for institutional calendar days where applicable. Document creation, modification and optional effective/expiry timestamps. Use the approved domain timezone. |
| Financial and audit fields | Store fees with exact decimal or minor-unit arithmetic and explicit currency where applicable. Define actor, scope, action, timestamp and correlation metadata for required audit events. Keep sensitive payloads out of audit metadata unless explicitly required. |

## Referential integrity and indexes

Database constraints must prevent invalid cross-organization references independently of application filtering. Recommended default is a composite foreign key for tenant-owned relationships, subject to D-02 and MT-D17. For example, a timetable entry's organization and room reference would match a room identified by the unique pair of organization and room ID. Apply the same rule to both endpoints of tenant-owned joins. Classify global references and explicit relationship-owned edges separately. A grant never lets a tenant-owned row reference an unrelated organization's operational row. Validate both grant endpoints and keep the resource's owning organization unchanged. Document nullability and constraints for legitimate non-tenant associations.

Use a composite unique constraint for tenant-local names or keys where the domain requires uniqueness. Use global uniqueness only for a confirmed global identifier; the login identifier policy is pending. Uniqueness does not authorize lookup by ID alone. Index scoped filters, foreign keys, paging keys, delivery availability and status/time combinations using actual access patterns. Use integrity constraints for idempotency where required. Review deletion and cascading actions to preserve audit and retention rules.

## Lifecycle, retention and PostgreSQL

Follow the [permission matrix](../01-product/ROLE-PERMISSION-MATRIX.md#174-delete-and-data-retention-rules). Use audited archive where behavior is unspecified. Honor explicit no-deletion and correction-only rules for records such as attendance and results. Organization offboarding, retention periods and recoverability remain pending. Verify both the API and database preserve the chosen constraints.

RLS can add database-level enforcement to tenant-owned tables. D-05 requires proof that Prisma, transaction-scoped context and pooling work together, including concurrent requests, pooled connection reuse, jobs and administrative access. Avoid persistent connection state for organization context. Confirm least-privilege application and maintenance roles and test with the actual candidate pool and role configuration. Authentication establishes identity. Application authorization evaluates roles, actions and scope. Tenant-aware repositories constrain Prisma access and fail closed for missing, invalid, expired or mismatched context. RLS, if approved, contributes database row isolation. The [proof-of-concept criteria](../05-decisions/ADR-006-POSTGRESQL-RLS.md#proof-of-concept-acceptance-gate) and [D-19](../05-decisions/README.md#d-19) govern separate decisions.

## Migrations and validation

Review the Prisma and SQL migration diffs once implementation is approved. Use additive changes and verified backfills before tightening existing constraints when compatibility requires it. Preserve applied history and document forward fixes and recovery. Exercise fresh and representative existing databases with synthetic data. Test same-organization relationships, rejected mismatched references, scoped uniqueness, lifecycle rules and repeatable migration behavior.

The prototype's two migrations illustrate relational work and scoped constraints. They do not seed the new repository's migration history. Review D-02, D-05, D-06 and MT-D12/MT-D17 before choosing the physical pattern. See the [decision register](../05-decisions/README.md).
