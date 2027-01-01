import { performance } from 'node:perf_hooks';
import { setTimeout as delay } from 'node:timers/promises';
import { Client } from 'pg';
import config from '../config/database.json';
import { resolvePorts } from '../config/ports.cjs';
import { resolveOrganizationContext, type OrganizationContext } from '../src/context.js';
import { Database } from '../src/database.js';
import { resetFixtures, seedFixtures } from '../src/fixtures.js';
import type { Prisma } from '../src/generated/prisma/client.js';
import { RlsCandidate } from '../src/rls-candidate.js';

type State = { pid: number; organization: string | null };
type VisibleRow = { owner: string; id: string; name: string };

async function state(tx: Prisma.TransactionClient) {
  const [result] = await tx.$queryRaw<State[]>`
    SELECT pg_backend_pid() AS pid, nullif(current_setting('syncora.organization_id', true), '') AS organization
  `;
  if (!result) throw new Error('Missing PostgreSQL backend identity');
  return result;
}

const visible = (tx: Prisma.TransactionClient) => tx.$queryRaw<VisibleRow[]>`
  SELECT organization_id AS owner, id, name FROM v04.resources ORDER BY id
`;

const sqlstate = (originalCode: string) => ({ meta: { driverAdapterError: { cause: { originalCode } } } });
const describeCompose = process.env.SYNCORA_HARNESS_POSTGRES === 'portable' ? describe.skip : describe;

test('Compose port selection validates overrides and preserves the portable target', () => {
  const overrides = { SYNCORA_HARNESS_POSTGRES_PORT: '15432', SYNCORA_HARNESS_PGBOUNCER_PORT: '15434' };
  expect(resolvePorts({})).toEqual({ postgres: config.port, pgbouncer: config.pgbouncerPort, direct: config.port });
  expect(resolvePorts(overrides)).toEqual({ postgres: 15432, pgbouncer: 15434, direct: 15432 });
  expect(resolvePorts({ ...overrides, SYNCORA_HARNESS_POSTGRES: 'portable' }).direct).toBe(config.portablePort);
  for (const value of ['', '0', '65536', '1e4', '5432-5433']) {
    expect(() => resolvePorts({ SYNCORA_HARNESS_POSTGRES_PORT: value })).toThrow('must be a decimal port');
  }
  expect(() => resolvePorts({ ...overrides, SYNCORA_HARNESS_PGBOUNCER_PORT: '15432' })).toThrow('must be different');
});

describeCompose('V-04 PgBouncer transaction pooling', () => {
  let membership: Database;
  let direct: RlsCandidate;
  let clientA: RlsCandidate;
  let clientB: RlsCandidate;
  let probe: Client;
  let a: OrganizationContext;
  let b: OrganizationContext;

  beforeAll(async () => {
    membership = new Database();
    direct = new RlsCandidate(1);
    clientA = new RlsCandidate(1, 'pgbouncer');
    clientB = new RlsCandidate(1, 'pgbouncer');
    probe = new Client({
      host: config.host, port: resolvePorts().pgbouncer, database: 'pgbouncer',
      user: config.poolProbeUser, password: config.poolProbePassword, connectionTimeoutMillis: 5000,
    });
    await probe.connect();
    await membership.verifyTarget();
    await Promise.all([direct.verifyTarget(), clientA.verifyTarget(), clientB.verifyTarget()]);
    await seedFixtures(membership);
    a = await resolveOrganizationContext(membership, 'x', 'org-a');
    b = await resolveOrganizationContext(membership, 'x', 'org-b');
  }, 30000);

  afterAll(async () => {
    try {
      if (membership) await resetFixtures(membership);
    } finally {
      await Promise.all([probe?.end(), membership?.$disconnect(), direct?.$disconnect(),
        clientA?.$disconnect(), clientB?.$disconnect()]);
    }
  });

  const pool = async () => {
    const { rows } = await probe.query<{
      database: string; user: string; pool_mode: string; cl_waiting: string;
    }>('SHOW POOLS');
    return rows.find((row) => row.database === config.name && row.user === config.rlsUser);
  };

  test('the console verifies PgBouncer version, transaction mode and a one-backend pool', async () => {
    const { rows: version } = await probe.query<{ version: string }>('SHOW VERSION');
    const { rows: settings } = await probe.query<{ key: string; value: string }>('SHOW CONFIG');
    const values = new Map(settings.map(({ key, value }) => [key, value]));
    expect(version[0]?.version).toMatch(/^PgBouncer 1\.25\.2\b/);
    expect(values.get('pool_mode')).toBe('transaction');
    expect(values.get('default_pool_size')).toBe('1');
    expect(values.get('reserve_pool_size')).toBe('0');
    expect(values.get('server_reset_query_always')).toBe('0');
    expect(values.get('max_prepared_statements')).toBe('100');
    expect(await pool()).toMatchObject({ pool_mode: 'transaction' });
  });

  test('a waiting frontend takes the same backend when the other frontend commits', async () => {
    let announcePinned!: (value: State) => void;
    let release!: () => void;
    const pinned = new Promise<State>((resolve) => { announcePinned = resolve; });
    const gate = new Promise<void>((resolve) => { release = resolve; });
    const first = clientA.withOrganization(a, async (tx) => {
      announcePinned(await state(tx));
      await gate;
      return visible(tx);
    });
    let second: Promise<{ identity: State; owners: string[] }> | undefined;
    try {
      const started = await Promise.race([
        pinned,
        first.then(() => { throw new Error('First transaction ended before the backend was pinned'); }),
      ]);
      second = clientB.withOrganization(b, async (tx) => ({
        identity: await state(tx), owners: (await visible(tx)).map(({ owner }) => owner),
      }));
      const deadline = performance.now() + 3000;
      let observedWaiting = false;
      while (!observedWaiting && performance.now() < deadline) {
        observedWaiting = Number((await pool())?.cl_waiting) > 0;
        if (!observedWaiting) await delay(20);
      }
      expect(observedWaiting).toBe(true);
      release();
      expect((await first).map(({ owner }) => owner)).toEqual(['org-a', 'org-a']);
      expect(await second).toEqual({
        identity: { pid: started.pid, organization: 'org-b' }, owners: ['org-b', 'org-b'],
      });
      expect(await state(clientA)).toEqual({ pid: started.pid, organization: null });
    } finally {
      release();
      await Promise.allSettled(second ? [first, second] : [first]);
    }
  });

  test('120 interleaved transactions across two clients keep zero tenant state between clients', async () => {
    const initial = await state(clientA);
    const rollback = new Error('fixture rollback');
    const totals = { committed: 0, rolledBack: 0 };
    for (let round = 0; round < 60; round++) {
      const requests = round % 2 === 0 ? [[clientA, a], [clientB, b]] as const : [[clientB, b], [clientA, a]] as const;
      await Promise.all(requests.map(async ([client, context], index) => {
        try {
          await client.withOrganization(context, async (tx) => {
            expect(await state(tx)).toEqual({ pid: initial.pid, organization: context.organizationId });
            expect((await visible(tx)).map(({ owner }) => owner)).toEqual([
              context.organizationId, context.organizationId,
            ]);
            if ((round + index) % 5 === 0) {
              await tx.$executeRaw`
                INSERT INTO v04.resources VALUES (${context.organizationId}, 'pooled-rollback', 'Temporary fixture')
              `;
              throw rollback;
            }
          });
          totals.committed++;
        } catch (error) {
          if (error !== rollback) throw error;
          totals.rolledBack++;
        }
      }));
      const unbound = round % 2 === 0 ? clientB : clientA;
      expect(await state(unbound)).toEqual({ pid: initial.pid, organization: null });
      expect(await visible(unbound)).toEqual([]);
    }
    expect(totals).toEqual({ committed: 96, rolledBack: 24 });
    console.info('V-04 PgBouncer reuse', { transactions: 120, ...totals, frontends: 2, backends: 1 });
  }, 45000);

  test('pooled RLS protects related reads and denies foreign or unbound writes', async () => {
    expect(await clientA.withOrganization(a, (tx) => tx.$queryRaw`
      SELECT p.name AS parent, c.name AS child FROM v04.resources p
      JOIN v04.children c ON p.organization_id = c.organization_id AND p.id = c.resource_id
    `)).toEqual([{ parent: 'A shared ID', child: 'A-only label' }]);
    await clientA.withOrganization(a, async (tx) => {
      expect(await tx.$executeRaw`UPDATE v04.resources SET name = 'Blocked' WHERE id = 'beta'`).toBe(0);
      expect(await tx.$executeRaw`DELETE FROM v04.resources WHERE id = 'beta'`).toBe(0);
    });
    await expect(clientA.withOrganization(a, (tx) => tx.$executeRaw`
      INSERT INTO v04.resources VALUES ('org-b', 'pooled-foreign', 'Blocked')
    `)).rejects.toMatchObject(sqlstate('42501'));
    await expect(clientB.$executeRaw`INSERT INTO v04.resources VALUES ('org-b', 'pooled-unbound', 'Blocked')`)
      .rejects.toMatchObject(sqlstate('42501'));
    expect(await clientB.withOrganization(b, visible)).toEqual([
      { owner: 'org-b', id: 'beta', name: 'B-only parent' },
      { owner: 'org-b', id: 'shared', name: 'B shared ID' },
    ]);
  });

  test('positive pooled writes are visible only in their own tenant', async () => {
    try {
      await clientA.withOrganization(a, async (tx) => {
        expect(await tx.$executeRaw`INSERT INTO v04.resources VALUES ('org-a', 'pooled-own', 'Initial')`).toBe(1);
        expect(await tx.$executeRaw`UPDATE v04.resources SET name = 'Changed' WHERE id = 'pooled-own'`).toBe(1);
      });
      expect(await clientB.withOrganization(b, visible)).not.toContainEqual(expect.objectContaining({ id: 'pooled-own' }));
      expect(await clientB.withOrganization(a, visible)).toContainEqual({
        owner: 'org-a', id: 'pooled-own', name: 'Changed',
      });
    } finally {
      await clientA.withOrganization(a, (tx) => tx.$executeRaw`DELETE FROM v04.resources WHERE id = 'pooled-own'`);
    }
  });

  test('pooled fixture jobs revalidate membership and remain tenant-scoped', async () => {
    expect(await Promise.all([
      clientA.readFixtureJob(membership, { actor: 'x', resourceId: 'shared', organizationId: 'org-a' }),
      clientB.readFixtureJob(membership, { actor: 'x', resourceId: 'shared', organizationId: 'org-b' }),
    ])).toEqual([[{ id: 'shared', name: 'A shared ID' }], [{ id: 'shared', name: 'B shared ID' }]]);
    await membership.organizationMembership.update({ where: { id: 'x-a' }, data: { status: 'REVOKED' } });
    try {
      await expect(clientA.readFixtureJob(membership, { actor: 'x', resourceId: 'shared', organizationId: 'org-a' }))
        .rejects.toThrow('Organization context unavailable');
    } finally {
      await membership.organizationMembership.update({ where: { id: 'x-a' }, data: { status: 'ACTIVE' } });
    }
  });

  test('reports p95 scoped read transaction latency for all three local paths', async () => {
    const baseline = (context: OrganizationContext) => membership.$transaction((tx) => tx.$queryRaw`
      SELECT id, name FROM public.tenant_resources WHERE organization_id = ${context.organizationId} AND id = 'shared'
    `);
    const scopedRead = (client: RlsCandidate, context: OrganizationContext) =>
      client.withOrganization(context, (tx) => tx.$queryRaw`
        SELECT id, name FROM v04.resources WHERE organization_id = ${context.organizationId} AND id = 'shared'
      `);
    const paths = [
      { name: 'directRlsOff', read: baseline, samples: [] as number[] },
      { name: 'directRlsOn', read: (context: OrganizationContext) => scopedRead(direct, context), samples: [] as number[] },
      { name: 'pgbouncerRlsOn', read: (context: OrganizationContext) => scopedRead(clientA, context), samples: [] as number[] },
    ];
    for (let iteration = 0; iteration < 110; iteration++) {
      const [context, label] = iteration % 2 === 0 ? [a, 'A shared ID'] as const : [b, 'B shared ID'] as const;
      for (let step = 0; step < paths.length; step++) {
        const path = paths[(iteration + step) % paths.length]!;
        const start = performance.now();
        const result = await path.read(context);
        const elapsed = performance.now() - start;
        expect(result).toEqual([{ id: 'shared', name: label }]);
        if (iteration >= 10) path.samples.push(elapsed);
      }
    }
    const p95 = Object.fromEntries(paths.map(({ name, samples }) => [
      name, Number(samples.sort((left, right) => left - right)[94]!.toFixed(3)),
    ]));
    console.info('V-04 PgBouncer p95 in ms', { samplesPerPath: 100, ...p95 });
  }, 45000);
});
