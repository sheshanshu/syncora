# Syncora schema conventions

**Draft for architecture review.** The proposed conventions apply after acceptance of the logical model and the relevant multi-tenancy decisions.

## Names and types

| Concern | Proposed convention |
| --- | --- |
| Prisma and PostgreSQL names | Use singular PascalCase Prisma models and camelCase Prisma fields. Map PostgreSQL identifiers to lower snake_case with `@@map` and `@map`. Document the physical names in migrations and diagnostics. |
| Tenant key | Use the physical name `organization_id` and Prisma field `organizationId`. Require it for tenant-owned records. Classify global reference and platform records explicitly. |
| IDs | Use opaque UUID identifiers for new primary entities, consistent with the prototype's UUID-backed records. IDs convey no access. Document join-table keys and any alternate external identifiers. |
| Time | Use timezone-aware instants for timestamps and a date type for genuinely date-only values. Use fields such as `created_at` and `updated_at` where appropriate. Derive calendar dates with the domain's approved timezone rule. |
| Money and counts | Use a decimal or integer-minor-unit representation for institutional Fees amounts, with an explicit currency. Choose precision and representation with the domain. Use integer types for counts and avoid floating-point storage for money. |
| Status and audit | Represent stable lifecycle states explicitly. Validate transitions in the owning service. Treat retention and lifecycle markers as domain decisions rather than a universal soft-delete rule. |

## Constraints and indexes

- Scope tenant-local uniqueness by `organization_id`. Keep genuinely global uniqueness explicit and avoid inferring identity rules from the prototype's login context.
- For tenant-owned relationships, prefer composite foreign keys that carry `organization_id` so a mismatched relationship cannot be persisted. Include compatible unique keys on the referenced relation. Review and document exceptions and deletion actions.
- Index for actual query shapes. Tenant-scoped filters, foreign keys, status plus time predicates, recipient reads, and delivery availability are starting points. Review query plans against representative data.
- Use unique constraints for application invariants such as per-recipient delivery deduplication. Ensure the chosen idempotency key namespace preserves tenant boundaries across retries.
- Apply tenant filtering in the API and data-access layer. PostgreSQL row-level security and the exact Prisma enforcement mechanism are open in the [multi-tenancy draft](MULTI-TENANCY.md).

## Prisma migration practice

Review both the Prisma diff and the generated SQL. State ownership, index changes, backfill assumptions and operational risks. For changes to existing schemas, make additive changes first when a rolling deployment needs both versions, backfill and verify data, then tighten constraints or retire old fields in a later migration. Keep applied migration history immutable. Use versioned forward fixes and document recovery steps for destructive or hard-to-reverse changes. Run migrations through a controlled deployment step and keep development resets limited to disposable databases.

Verify the migration on a fresh database and against representative existing data. Test cross-tenant foreign-key rejection, uniqueness, expected delete behavior, and retry behavior. Use synthetic fixtures. Keep production data, credentials and local environment files outside the schema and migration history.

The local prototype's `prisma/migrations/202612230001_initial/migration.sql` and `202612230002_shared_workflows/migration.sql` are examples of additive relational work and tenant-scoped constraints. They use prototype-specific names and are not a migration baseline for the new repository. See [data model](DATA-MODEL.md) for ownership and unresolved schema decisions.
