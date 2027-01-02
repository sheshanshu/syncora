# Syncora disposable tenant isolation harness

This standalone pnpm package evaluates V-01 through V-06 using local PostgreSQL instances, Prisma and a test-only NestJS API. It is independent of Syncora's production workspace. The database, credentials, data and tokens are synthetic. Keep this package disposable and separate from the future production application.

## Run locally

Use Node.js 24, pnpm 11.25.0 and Docker with the Compose plugin. Run these commands from this directory.

```sh
pnpm install --frozen-lockfile
pnpm db:up
pnpm db:migrate
pnpm db:seed
pnpm test:v01
pnpm test:v02
pnpm test:v03
pnpm test:v04
pnpm test:v05
pnpm test:v06
pnpm test
pnpm db:reset
pnpm db:down
```

`db:up` waits for PostgreSQL, which defaults to `127.0.0.1:55432`. The API and migrations use only the dedicated `syncora_validation` database. The migration launcher and fixture tooling check the database name, role and instance marker. The application role cannot administer the database. The package ignores `DATABASE_URL` and uses the loopback host, database and roles in `config/database.json`. The Compose service uses temporary storage and its data disappears when the container stops. `db:seed` recreates the synthetic fixtures. Each integration case recreates the fixtures, and each suite clears them after execution. Run suites serially against the selected local instance.

If either host port is reserved or occupied, export `SYNCORA_HARNESS_POSTGRES_PORT` and `SYNCORA_HARNESS_PGBOUNCER_PORT` as distinct, available ports in the shell that runs Compose, migrations and tests. For example, in PowerShell use `$env:SYNCORA_HARNESS_POSTGRES_PORT = '15432'` and `$env:SYNCORA_HARNESS_PGBOUNCER_PORT = '15434'`. Both services still publish only on loopback. Keep the same environment through `pnpm db:down`. The portable PostgreSQL profile keeps its separate configured port.

Run `pnpm db:down` after a failed or interrupted run as well. Compose startup can leave partially created resources. Use the same project name and port settings as startup. `docker compose -f infrastructure/compose.yaml ps --all` should then list no containers for that project.

`pnpm api:test` starts a test-only HTTP instance on an available loopback port and prints ephemeral fixture tokens for manual inspection. Use bearer authentication and `X-Organization-Id` on protected requests. The fixture API refuses to start unless the entry point runs in test mode. It resolves active membership and permissions on the server and binds an immutable context to each request.

The app uses `404` for missing or out-of-scope synthetic records and `403` for an action denied on a visible resource. An absent or malformed organization selection returns `400`. These are harness behaviors, not a new production API contract. Tenant-local resource and child IDs are composite with `organization_id`. PostgreSQL enforces same-owner references, while the application scopes every protected lookup and mutation. The tests exercise Prisma direct and joined queries, filters, counts, aggregates, mutations, rollback and concurrent HTTP contexts. The `public` baseline fixture tables have RLS disabled.

The capability checks cover the selected fixture paths only. Production authentication and session transport, in-flight revocation, Redis, providers, business domains, and browser UI require separate validation. A passing run supplies review evidence for the tested cases and leaves formal architecture approval and implementation authorization pending.

## V-03 scoped authorization

The suite uses the existing PostgreSQL membership guard and a test-only NestJS policy adapter. It checks Faculty self-service, Student exclusion, Institution Admin escalation, concurrent titles and duties, appointment history, and an independently issued unit-scoped delegation. It also checks read-only compliance access to a named Prisma record, isolation of platform authority, and attributable decisions in the fixture audit log. Fixture windows include their start and exclude their end. PostgreSQL membership revocation is checked on subsequent requests.

The policy adapter keeps appointments, leave state, grants, parent history and audit events in memory with a fixed clock. The grant issuance path requires a separate fixture mandate for the issuing membership, named recipient, purpose, owning record and permitted period. It checks the active recipient and the named owner row in PostgreSQL. The hierarchy path moves a same-tenant unit under a compatible parent, checks for cycles, closes the previous edge at the replacement edge's start, and closes affected subtree delegations. Pending leave stays pending until separately authorized. Completed approvals and earlier edges remain in history.

The issuer, grant horizon, supported unit type pairs and delegation closure are fixture rules. Production grant approval and renewal, hierarchy splits, durable audit storage, and authorization changes during an in-flight operation require separate evidence. Authentication and DTO errors occur before the policy audit. See the [role-permission matrix](../../docs/01-product/ROLE-PERMISSION-MATRIX.md) and [V-03 acceptance criteria](../../docs/07-architecture-approval/P1-VALIDATION-ACCEPTANCE-CRITERIA.md#v-03--scoped-authorization-and-authority-boundaries). Formal approval remains pending.

## V-04 RLS and pooled connections

The SQL migration adds two tables in a separate `v04` schema and a non-owner role with only fixture DML privileges. PostgreSQL forces RLS on both tables. The V-01 through V-03 baseline tables and runtime role stay separate and RLS-off. V-04 connects through Prisma 7.8.0 and the node-postgres 8.16.3 driver pool. The tests use a one-connection pool to force reuse and a two-connection pool to exercise simultaneous transactions.

The candidate binds validated membership context with transaction-local `set_config`. Missing context yields no visible rows. The tests check ownership writes, related rows, role privileges, pool reuse after commit and rollback, and a fixture job that revalidates membership before a scoped read. The runtime role must be confined to the trusted backend because the role can set its own session variables. The model is defense in depth for a missed query predicate. See [PostgreSQL row security](https://www.postgresql.org/docs/17/ddl-rowsecurity.html), [transaction-local configuration](https://www.postgresql.org/docs/17/functions-admin.html#FUNCTIONS-ADMIN-SET) and [node-postgres pooling](https://node-postgres.com/features/pooling).

The local p95 comparison includes the full Prisma transaction and the extra tenant-context statement on the RLS path. It uses warm reads over the same synthetic row set, with 100 measured samples per path. It is exploratory evidence. External transaction pooling, partner or managed hosting, representative workloads, backup and recovery, and production adoption remain subject to separate validation and review. Formal approval remains pending. [V-04 acceptance criteria](../../docs/07-architecture-approval/P1-VALIDATION-ACCEPTANCE-CRITERIA.md#v-04--postgresql-rls-connection-pooling-and-hosting-compatibility)

### PgBouncer transaction pooling

Compose starts a pinned PgBouncer 1.25.2 service on loopback, with default host port `55434`. The proxy uses SCRAM fixture credentials, one backend per database and user, and transaction pooling. Its read-only console verifies the live configuration. Prisma migrations and V-01 through V-03 keep using PostgreSQL directly on the selected PostgreSQL port. V-04 exercises both direct and pooled paths. `pnpm test:v04` runs both V-04 suites through Compose. The portable profile skips the pooling probes because it has no proxy.

The PgBouncer tests use two independent Prisma clients. They verify that a waiting frontend can take over the same PostgreSQL backend after commit, that a rollback clears tenant context and rolls back fixture writes, and that pooled reads and writes still enforce RLS. The benchmark rotates the order of direct RLS-off, direct RLS-on and PgBouncer RLS-on transactions, with ten warmups and 100 measured samples per path. It measures local warm transaction latency. The Prisma adapter uses its default unnamed statements. Managed hosting, production TLS and workloads, and named prepared-statement compatibility remain separate validation items. [PgBouncer configuration](https://www.pgbouncer.org/config.html) · [Prisma PgBouncer guidance](https://www.prisma.io/docs/orm/v7/prisma-client/setup-and-configuration/databases-connections/pgbouncer)

## V-05 REST concealment, support access and audit

`pnpm test:v05` exercises the ordinary NestJS resource routes and the test-only `/v05/tenant` and `/v05/platform` paths. It compares missing and foreign response bodies, status codes and headers after normalizing dynamic transport and correlation headers. It also checks tenant-scoped list totals, partial bulk reads and transaction rollback for denied batch mutations. The paired timing probe rotates missing and concealed requests and reports local warm p95 with 25 samples per path. It establishes no timing equivalence threshold.

The support fixture starts with a pending case and uses the owning institution's explicitly named approver. A grant is read-only and restricted to one authenticated support actor, owner, record, purpose and effective window. Routine platform access returns health metadata only. Revocation, expiry, incident closure and approver membership loss prevent further reads. Successful grant and support use, lifecycle changes and policy denials are correlated with server-generated IDs. The institutional and central audit feeds are separate, read-only views. Audit events omit response content, credentials and caller-supplied correlation IDs.

Case state and the audit sink are in memory. Authentication and DTO failures happen before the V-05 policy audit. The case approver, expiry window and audit viewers are fixture choices. Production audit durability and retention, ordinary-route audit coverage, aggregate disclosure thresholds, exports and downloads, web/SSR forwarding, and emergency access remain separate validation items. Formal approval remains pending. [V-05 acceptance criteria](../../docs/07-architecture-approval/P1-VALIDATION-ACCEPTANCE-CRITERIA.md#v-05--rest-authorization-resource-concealment-and-support-auditing)

## V-06 suspension, revocation, asynchronous work and recovery

`pnpm test:v06` runs a PostgreSQL-backed job and effect fixture. Work revalidates the current authority generation, membership, user, organization and read permission inside the final effect transaction. The tests cover membership and organization suspension, affiliation-dependent grant revocation, invalidation of cached access and expiring fixture links, and reviewed reactivation with a fresh generation. They also exercise revocation during preparation, a revocation after commit, simulated worker restart, one durable receipt across concurrent retries, and append-only permissions for the fixture audit role.

Database triggers advance the fixture lifecycle version on membership status or permission changes and tenant status changes. Cache bindings, links and jobs retain the membership, acting tenant and owner tenant versions from issuance. Reactivation requires a fresh binding, and queued jobs from before the version migration are blocked because their original versions are unavailable. The regression tests keep the cache and link expiry clocks fixed during each suspend/reactivate cycle and leave the old job pending until reactivation before testing it.

A separate network-disabled PostgreSQL 17.9 service receives a custom-format dump of only the synthetic `v06` schema. The restore test verifies the database marker and lack of a TCP listener before restoring. It reconciles a verified post-snapshot revocation and completion receipt in quarantine, then replays the reconciliation to check idempotency. The restored records retain their source owners. The restore probe runs through Compose. The portable Windows profile skips that probe. [PostgreSQL backup and restore](https://www.postgresql.org/docs/17/app-pgdump.html) · [PostgreSQL restore options](https://www.postgresql.org/docs/17/app-pgrestore.html)

The cache, file links and worker interruption are synthetic adapters. The effect boundary is a candidate fixture rule. Production queue providers, real files, exports and archive policy, external delivery reconciliation, tenant-specific restore, key management and service-level recovery objectives require separate review and evidence. Timings cover the small local fixture. Formal approval remains pending. [V-06 acceptance criteria](../../docs/07-architecture-approval/P1-VALIDATION-ACCEPTANCE-CRITERIA.md#v-06--suspension-revocation-asynchronous-processing-and-recovery)

## Optional Windows fallback

Use this alternative if Docker Desktop is unavailable. It needs Windows x64, PowerShell and PostgreSQL 17.9 binaries. This example unpacks a pinned Windows distribution into the ignored `.local/` directory. Run it from the harness after installing dependencies. The initialization commands require a fresh `.local/portable/data` directory.

```powershell
New-Item -ItemType Directory -Force .local/portable | Out-Null
npm.cmd pack '@embedded-postgres/windows-x64@17.9.0-beta.17' --ignore-scripts --pack-destination .local/portable
tar.exe -xf .local/portable/embedded-postgres-windows-x64-17.9.0-beta.17.tgz -C .local/portable
$portable = (Resolve-Path .local/portable).Path
$bin = Join-Path $portable 'package/native/bin'
$data = Join-Path $portable 'data'
$passwordFile = Join-Path $portable 'disposable-password.txt'
$config = Get-Content -Raw config/database.json | ConvertFrom-Json
Set-Content -LiteralPath $passwordFile -Value $config.migratorPassword -Encoding ascii
& (Join-Path $bin 'initdb.exe') -D $data -U $config.migratorUser --pwfile=$passwordFile --auth=scram-sha-256 --encoding=UTF8 --locale=C
& (Join-Path $bin 'pg_ctl.exe') -D $data -l (Join-Path $portable 'postgres.log') -o '-h 127.0.0.1 -p 55433 -c shared_buffers=32MB -c max_connections=30' -w start
node scripts/init-portable.cjs
$env:SYNCORA_HARNESS_POSTGRES = 'portable'
pnpm db:migrate
pnpm db:seed
pnpm test
pnpm db:reset
```

For subsequent runs, restart the same cluster using the `pg_ctl` start command and select the portable target again. Stop it with `& (Join-Path $bin 'pg_ctl.exe') -D $data -m fast -w stop`. After it stops, the ignored `.local/portable` directory can be discarded. Clear `SYNCORA_HARNESS_POSTGRES` before using Compose.

## Execution evidence

### V-06 reactivation regression on Docker Compose

All four migrations applied on PostgreSQL 17.9. V-01 through V-06 passed all 165 cases (37 V-01, 19 V-02, 55 V-03, 19 V-04 including PgBouncer, 20 V-05, and 15 V-06), with zero failures or skips. The four new lifecycle cases covered membership and tenant reactivation and reactivation of either tenant involved in a grant. Each case denied the old cache binding, rejected the old link, and blocked the pre-suspension job after reactivation. Fresh authorized work and unrelated access remained available.

Compose removed all three containers and the project network, and both published ports refused connections. Logs and result JSON are in the ignored `.results/v06-reactivation-compose/` directory.

### V-01 through V-06 on Docker Compose

The normal and quarantined PostgreSQL 17.9 instances and PgBouncer 1.25.2 ran in the disposable Compose project. After all three migrations applied, one TypeScript build and separate Jest processes passed all 161 cases (37 V-01, 19 V-02, 55 V-03, 19 V-04 including PgBouncer, 20 V-05, and 11 V-06) with zero failures or skips.

The V-06 controlled pre-effect cutoff took 67.93 ms and recorded no effect. The 9,704-byte synthetic schema snapshot took 516 ms to dump and 605 ms to restore. Reconciliation took 785 ms and applied two post-snapshot records, a revocation and a completion receipt. Repeating reconciliation preserved one receipt and the original record owners. These are local fixture observations. PostgreSQL confirmed zero remaining source jobs and baseline fixture organizations. Compose removed all three containers and the project network, and both published loopback ports refused connections. Logs and result JSON are under the ignored `.results/v06-compose/` directory.

### V-01 through V-05 on Docker Compose

PostgreSQL 17.9 and PgBouncer 1.25.2 ran in the same Compose project. Both database migrations applied. A single TypeScript build followed by a separate Jest process per suite passed all 150 cases (37 V-01, 19 V-02, 55 V-03, 19 V-04 including PgBouncer, and 20 V-05), with zero failures or skips. The V-05 paired HTTP timing probe recorded 49.808 ms p95 for concealed records and 43.087 ms for missing records, with 25 samples each. The response comparisons passed. The timing difference remains open for review under a representative workload.

PostgreSQL confirmed no baseline fixture organizations remained. Compose shutdown removed both containers and the project network, and both loopback ports refused connections. Logs and machine-readable results are in the ignored `.results/v05-compose/` directory.

### V-04 with PgBouncer transaction pooling

PostgreSQL 17.9 and PgBouncer 1.25.2 ran in the same disposable Compose project. Both migrations applied over the direct PostgreSQL connection. After `pnpm build`, each suite ran in a separate Jest process against that Compose database. All 130 tests passed (37 V-01, 19 V-02, 55 V-03, 12 direct V-04, and 7 PgBouncer V-04), with zero failures or skips.

Two independent clients shared one PostgreSQL backend across 120 interleaved transactions with 96 commits and 24 rollbacks. Unbound reads returned no tenant rows and the pooled write checks confirmed no cross-tenant effects. The runtime console confirmed transaction mode and a one-backend limit. Both containers and the network were removed and both loopback ports refused connections after shutdown.

| Warm scoped-read path | Local p95 (100 samples) |
| --- | ---: |
| Direct PostgreSQL, RLS off | 11.204 ms |
| Direct PostgreSQL, RLS on | 14.949 ms |
| PgBouncer, RLS on | 15.891 ms |

The PgBouncer path was 0.942 ms higher than direct RLS in this run. The measurement includes each full transaction and the context statement on both RLS paths. See the logs and suite JSON in the ignored `.results/v04-pgbouncer-compose/` directory.

### V-04 and V-01 through V-03 regression on Docker Compose

On PostgreSQL 17.9, `pnpm db:migrate` applied both fixture migrations. Each suite then ran in a fresh Jest process against that Compose database after one `pnpm build`. All 123 cases passed (37 V-01, 19 V-02, 55 V-03 and 12 V-04), with zero failures or skips. The one-connection test recorded 120 interleaved transactions on the same backend, including 96 commits and 24 rollbacks, without residual tenant context. The two-connection test observed distinct backend IDs for simultaneous tenants.

In the final run the local p95 read transaction was 11.047 ms with RLS off and 14.976 ms for the RLS candidate including context binding. PostgreSQL confirmed both migrations and both V-04 policies. After `pnpm db:down`, the container and network were gone and the database port refused connections. The suite JSON files, timing and shutdown evidence are in the ignored `.results/v04-compose-verified/` directory.

### Grant issuance and hierarchy moves on Docker Compose

On a fresh PostgreSQL 17.9 container, `pnpm test --json --outputFile=.results/v03-grants-hierarchy-compose/jest.json` applied the fixture migration and passed all 111 cases (37 V-01, 19 V-02 and 55 V-03), with zero failures or skips. V-03 added 13 grant issuance cases and 11 hierarchy move cases. PostgreSQL confirmed the finished migration and zero remaining fixture organizations. After `pnpm db:down`, the project container and network were absent and the database port refused connections. Local evidence is in the ignored `.results/v03-grants-hierarchy-compose/` directory.

### V-01 through V-03 on Docker Compose

With a fresh PostgreSQL 17.9 container and the portable selector unset, run `pnpm db:up`, `pnpm test --json --outputFile=.results/v03-compose/jest.json`, then `pnpm db:down`. The test command applied the fixture migration and passed all 87 cases (37 V-01, 19 V-02 and 31 V-03), with zero failures or skips. A query inside the container confirmed the finished migration and zero fixture organizations after the suites. Shutdown removed the project container and network. Local evidence is in the ignored `.results/v03-compose/` directory.

### Docker Compose verification

With Docker Desktop responding again, a fresh `postgres:17.9` Compose container reached healthy on `127.0.0.1:55432`. The portable selector was unset. From this directory:

```sh
pnpm db:up
pnpm db:migrate
pnpm test --json --outputFile=.results/compose-verification/jest.json
pnpm db:down
```

Prisma successfully applied `20261224000000_fixture_schema`. A query inside the container confirmed PostgreSQL 17.9, the dedicated database marker, and a finished migration with no rollback. The full suite passed all 56 cases (37 V-01 and 19 V-02), with zero failures or skips. After `db:down`, no Compose project containers or networks remained and the loopback port refused connections. Logs and machine-readable results are in the ignored `.results/compose-verification/` directory.

### Earlier native PostgreSQL runs

- PostgreSQL 17.9 on Windows x64, Node.js 24.19.0, pnpm 11.25.0, TypeScript 5.9.3, NestJS 11.1.19, Prisma 7.8.0 and Jest 29.7.0.
- On the initial attempt, Docker Desktop became unresponsive before the Compose-target migration. The following earlier runs used native PostgreSQL 17.9 on port 55433.
- `pnpm db:migrate` applied `20261224000000_fixture_schema`. `pnpm db:seed` loaded three organizations, three synthetic identities including the operator, four memberships, five resources and three children.
- The first Jest run failed in setup because Prisma's dynamic imports required VM module support. The package scripts enable that support. The corrected commands and results are listed below.

```powershell
$env:SYNCORA_HARNESS_POSTGRES = 'portable'
node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --json --outputFile=.results/portable-run-2.json
pnpm test --json --outputFile=.results/portable-repeat.json
pnpm db:reset
```

```text
PASS dist/test/v01.test.js
PASS dist/test/v02.test.js
Test Suites: 2 passed, 2 total
Tests:       56 passed, 56 total
```

Both runs had 37 V-01 cases and 19 V-02 cases, with zero failures or skips. The second run confirmed there were no pending migrations. The reset command then emptied the synthetic fixture tables. Local logs and machine-readable results are under the ignored `.results/` directory.

V-01 checks scoped reads and mutations, composite ownership and parent/child integrity, scoped joins and aggregates, and rollback. V-02 checks explicit membership selection, independent permissions, suspension and revocation for new requests, and parallel A/B requests for the same user. The harness database role can access all fixture tables, so application-level scoping remains essential. The tests do not establish isolation against an unscoped database query or an exposed database credential. They also do not test actions already in flight when a membership is revoked.
