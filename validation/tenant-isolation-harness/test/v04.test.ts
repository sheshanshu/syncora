import { performance } from 'node:perf_hooks';
import config from '../config/database.json';
import { resolveOrganizationContext, type OrganizationContext } from '../src/context.js';
import { Database } from '../src/database.js';
import { resetFixtures, seedFixtures } from '../src/fixtures.js';
import { RlsCandidate } from '../src/rls-candidate.js';
import type { Prisma } from '../src/generated/prisma/client.js';

type Resource = { organization_id: string; id: string; name: string };
type Connection = { pid: number; organization: string | null };
const membership = new Database();
const single = new RlsCandidate(1);
let a: OrganizationContext;
let b: OrganizationContext;

beforeAll(async () => {
  await membership.verifyTarget();
  await single.verifyTarget();
  await seedFixtures(membership);
  a = await resolveOrganizationContext(membership, 'x', 'org-a');
  b = await resolveOrganizationContext(membership, 'x', 'org-b');
});

afterAll(async () => {
  try {
    await resetFixtures(membership);
  } finally {
    await Promise.all([single.$disconnect(), membership.$disconnect()]);
  }
});

const rows = (tx: Prisma.TransactionClient) => tx.$queryRaw<Resource[]>`
  SELECT organization_id, id, name FROM v04.resources ORDER BY id
`;

async function connection(tx: Prisma.TransactionClient) {
  const [result] = await tx.$queryRaw<Connection[]>`
    SELECT pg_backend_pid() AS pid, nullif(current_setting('syncora.organization_id', true), '') AS organization
  `;
  if (!result) throw new Error('No connection identity returned');
  return result;
}

const sqlstate = (originalCode: string) => ({
  meta: { driverAdapterError: { cause: { originalCode } } },
});

describe('RLS policy and roles', () => {
  test('isolates forced RLS from the existing RLS-off baseline and its runtime role', async () => {
    const [facts] = await single.$queryRaw<Array<{
      forced: number; owned: number; baselineRls: boolean; baselineReadable: boolean;
      canTruncate: boolean; canCreate: boolean; migratorMember: boolean; baselineCanUseCandidateSchema: boolean;
      migratorElevated: boolean;
    }>>`
      SELECT (SELECT count(*)::int FROM pg_class WHERE oid IN ('v04.resources'::regclass, 'v04.children'::regclass)
                AND relrowsecurity AND relforcerowsecurity) AS forced,
             (SELECT count(*)::int FROM pg_class WHERE oid IN ('v04.resources'::regclass, 'v04.children'::regclass)
                AND pg_get_userbyid(relowner) = current_user) AS owned,
             (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.tenant_resources'::regclass) AS "baselineRls",
             has_table_privilege(current_user, 'public.tenant_resources', 'SELECT') AS "baselineReadable",
             has_table_privilege(current_user, 'v04.resources', 'TRUNCATE') AS "canTruncate",
             has_schema_privilege(current_user, 'v04', 'CREATE') AS "canCreate",
             pg_has_role(current_user, ${config.migratorUser}, 'MEMBER') AS "migratorMember",
             has_schema_privilege(${config.appUser}, 'v04', 'USAGE') AS "baselineCanUseCandidateSchema",
             (SELECT rolsuper OR rolbypassrls FROM pg_roles WHERE rolname = ${config.migratorUser}) AS "migratorElevated"
    `;
    expect(facts).toEqual({
      forced: 2, owned: 0, baselineRls: false, baselineReadable: false, canTruncate: false, canCreate: false,
      migratorMember: false, baselineCanUseCandidateSchema: false, migratorElevated: true,
    });
  });

  test('reads only the selected tenant with no application filter', async () => {
    expect(await single.withOrganization(a, rows)).toEqual([
      { organization_id: 'org-a', id: 'alpha', name: 'A-only parent' },
      { organization_id: 'org-a', id: 'shared', name: 'A shared ID' },
    ]);
    expect(await single.withOrganization(b, rows)).toEqual([
      { organization_id: 'org-b', id: 'beta', name: 'B-only parent' },
      { organization_id: 'org-b', id: 'shared', name: 'B shared ID' },
    ]);
  });

  test('joins both protected tables and preserves same-owner child integrity', async () => {
    const joined = await single.withOrganization(a, (tx) => tx.$queryRaw`
      SELECT p.name AS parent, c.name AS child FROM v04.resources p
      JOIN v04.children c ON p.organization_id = c.organization_id AND p.id = c.resource_id
    `);
    expect(joined).toEqual([{ parent: 'A shared ID', child: 'A-only label' }]);
    await expect(single.withOrganization(a, (tx) => tx.$executeRaw`
      INSERT INTO v04.children VALUES ('org-a', 'bad-parent', 'beta', 'Wrong parent')
    `)).rejects.toMatchObject(sqlstate('23503'));
  });

  test('allows own-tenant writes and returns their effects only in that tenant', async () => {
    try {
      await single.withOrganization(a, async (tx) => {
        expect(await tx.$executeRaw`INSERT INTO v04.resources VALUES ('org-a', 'working', 'Initial')`).toBe(1);
        expect(await tx.$executeRaw`UPDATE v04.resources SET name = 'Changed' WHERE id = 'working'`).toBe(1);
      });
      expect(await single.withOrganization(a, (tx) => tx.$queryRaw`
        SELECT name FROM v04.resources WHERE id = 'working'
      `)).toEqual([{ name: 'Changed' }]);
      expect(await single.withOrganization(b, (tx) => tx.$queryRaw`
        SELECT name FROM v04.resources WHERE id = 'working'
      `)).toEqual([]);
    } finally {
      await single.withOrganization(a, async (tx) => {
        expect(await tx.$executeRaw`DELETE FROM v04.resources WHERE id = 'working'`).toBe(1);
      });
    }
  });

  test('foreign update and delete affect zero rows and preserve the foreign record', async () => {
    await single.withOrganization(a, async (tx) => {
      expect(await tx.$executeRaw`UPDATE v04.resources SET name = 'Changed' WHERE id = 'beta'`).toBe(0);
      expect(await tx.$executeRaw`DELETE FROM v04.resources WHERE id = 'beta'`).toBe(0);
    });
    expect(await single.withOrganization(b, rows)).toContainEqual({
      organization_id: 'org-b', id: 'beta', name: 'B-only parent',
    });
  });

  test('rejects writing a foreign owner, moving ownership, or inserting a foreign child', async () => {
    await expect(single.withOrganization(a, (tx) => tx.$executeRaw`
      INSERT INTO v04.resources VALUES ('org-b', 'bad-owner', 'Wrong owner')
    `)).rejects.toMatchObject(sqlstate('42501'));
    await expect(single.withOrganization(a, (tx) => tx.$executeRaw`
      UPDATE v04.resources SET organization_id = 'org-b' WHERE id = 'alpha'
    `)).rejects.toMatchObject(sqlstate('42501'));
    await expect(single.withOrganization(a, (tx) => tx.$executeRaw`
      INSERT INTO v04.children VALUES ('org-b', 'bad-owner', 'beta', 'Wrong owner')
    `)).rejects.toMatchObject(sqlstate('42501'));
  });

  test('with no context, reads and mutations fail closed', async () => {
    expect(await rows(single)).toEqual([]);
    expect(await single.$queryRaw`SELECT name FROM v04.children`).toEqual([]);
    expect(await single.$executeRaw`UPDATE v04.resources SET name = 'Changed' WHERE id = 'alpha'`).toBe(0);
    expect(await single.$executeRaw`DELETE FROM v04.resources WHERE id = 'alpha'`).toBe(0);
    await expect(single.$executeRaw`INSERT INTO v04.resources VALUES ('org-a', 'unbound', 'No context')`)
      .rejects.toMatchObject(sqlstate('42501'));
  });
});

describe('Pooled connection lifecycle', () => {
  test('commit and rollback clear tenant state on the same backend and allow a fresh retry', async () => {
    let rolledBackPid = 0;
    const committed = await single.withOrganization(a, connection);
    expect(await connection(single)).toEqual({ pid: committed.pid, organization: null });
    await expect(single.withOrganization(b, async (tx) => {
      rolledBackPid = (await connection(tx)).pid;
      await tx.$executeRaw`INSERT INTO v04.resources VALUES ('org-b', 'retry', 'Uncommitted')`;
      throw new Error('fixture requests rollback');
    })).rejects.toThrow('fixture requests rollback');
    expect(rolledBackPid).toBe(committed.pid);
    expect(await connection(single)).toEqual({ pid: committed.pid, organization: null });
    expect(await rows(single)).toEqual([]);
    expect(await single.withOrganization(b, rows)).not.toContainEqual(expect.objectContaining({ id: 'retry' }));
    await single.withOrganization(b, async (tx) => {
      expect(await tx.$executeRaw`INSERT INTO v04.resources VALUES ('org-b', 'retry', 'Retried')`).toBe(1);
      expect(await tx.$executeRaw`DELETE FROM v04.resources WHERE id = 'retry'`).toBe(1);
    });
  });

  test('120 interleaved transactions under pool pressure leave no residue on the reused backend', async () => {
    const first = await connection(single);
    const rollback = new Error('expected rollback');
    const counts = { commits: 0, rollbacks: 0 };
    for (let round = 0; round < 30; round++) {
      await Promise.all([a, b, a, b].map(async (context, index) => {
        try {
          await single.withOrganization(context, async (tx) => {
            expect(await connection(tx)).toEqual({ pid: first.pid, organization: context.organizationId });
            const visible = await rows(tx);
            expect(visible.map((row) => row.organization_id)).toEqual([context.organizationId, context.organizationId]);
            if ((round + index) % 5 === 0) throw rollback;
          });
          counts.commits++;
        } catch (error) {
          if (error !== rollback) throw error;
          counts.rollbacks++;
        }
      }));
      expect(await connection(single)).toEqual({ pid: first.pid, organization: null });
      expect(await rows(single)).toEqual([]);
    }
    expect(counts).toEqual({ commits: 96, rollbacks: 24 });
    console.info('V-04 pooled reuse', { transactions: 120, ...counts, poolMax: 1, backendCount: 1 });
  }, 45000);

  test('two simultaneous transactions occupy separate pooled backends with independent scopes', async () => {
    const dual = new RlsCandidate(2);
    let arrivals = 0;
    let release!: () => void;
    const barrier = new Promise<void>((resolve) => { release = resolve; });
    const both = [a, b].map((context) => dual.withOrganization(context, async (tx) => {
      const current = await connection(tx);
      if (++arrivals === 2) release();
      await barrier;
      return { current, ownerRows: (await rows(tx)).map((row) => row.organization_id) };
    }).catch((error) => {
      release();
      throw error;
    }));
    try {
      const settled = await Promise.allSettled(both);
      const results = settled.map((result) => {
        if (result.status === 'rejected') throw result.reason;
        return result.value;
      });
      expect(new Set(results.map(({ current }) => current.pid)).size).toBe(2);
      expect(results.map(({ current, ownerRows }) => [current.organization, ...ownerRows])).toEqual([
        ['org-a', 'org-a', 'org-a'], ['org-b', 'org-b', 'org-b'],
      ]);
      expect(await rows(dual)).toEqual([]);
    } finally {
      await dual.$disconnect();
    }
  });
});

describe('Worker context and local timing', () => {
  test('queued fixture reads revalidate membership and keep simultaneous jobs scoped', async () => {
    const job = { actor: 'x', resourceId: 'shared' };
    expect(await Promise.all([
      single.readFixtureJob(membership, { ...job, organizationId: 'org-a' }),
      single.readFixtureJob(membership, { ...job, organizationId: 'org-b' }),
    ])).toEqual([[{ id: 'shared', name: 'A shared ID' }], [{ id: 'shared', name: 'B shared ID' }]]);
    for (const [actor, organizationId] of [['x', 'org-c'], ['operator', 'org-a'], ['x', '']] as const) {
      await expect(single.readFixtureJob(membership, { ...job, actor, organizationId })).rejects.toThrow(
        'Organization context unavailable',
      );
    }
    await membership.organizationMembership.update({ where: { id: 'x-a' }, data: { status: 'REVOKED' } });
    try {
      await expect(single.readFixtureJob(membership, { ...job, organizationId: 'org-a' }))
        .rejects.toThrow('Organization context unavailable');
      expect(await single.readFixtureJob(membership, { ...job, organizationId: 'org-b' }))
        .toEqual([{ id: 'shared', name: 'B shared ID' }]);
    } finally {
      await membership.organizationMembership.update({ where: { id: 'x-a' }, data: { status: 'ACTIVE' } });
    }
  });

  test('records illustrative scoped read transaction latency with RLS on and off', async () => {
    const baseline = (organization: string) => membership.$transaction((tx) => tx.$queryRaw`
      SELECT id, name FROM public.tenant_resources WHERE organization_id = ${organization} AND id = 'shared'
    `);
    const candidate = (context: OrganizationContext) => single.withOrganization(context, (tx) => tx.$queryRaw`
      SELECT id, name FROM v04.resources WHERE organization_id = ${context.organizationId} AND id = 'shared'
    `);
    const baselineMs: number[] = [];
    const candidateMs: number[] = [];
    for (let index = 0; index < 110; index++) {
      const context = index % 2 === 0 ? a : b;
      const started = performance.now();
      const expected = await baseline(context.organizationId);
      const baselineDone = performance.now();
      const actual = await candidate(context);
      const candidateDone = performance.now();
      expect(actual).toEqual(expected);
      if (index >= 10) {
        baselineMs.push(baselineDone - started);
        candidateMs.push(candidateDone - baselineDone);
      }
    }
    const p95 = (samples: number[]) => Number(samples.sort((left, right) => left - right)[94]!.toFixed(3));
    console.info('V-04 local p95 in ms', { samplesPerPath: 100, baseline: p95(baselineMs), rls: p95(candidateMs) });
  }, 45000);
});
