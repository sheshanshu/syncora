import { randomUUID } from 'node:crypto';
import { resolveOrganizationContext, type OrganizationContext } from '../src/context.js';
import { Database } from '../src/database.js';
import { resetFixtures, seedFixtures } from '../src/fixtures.js';
import { LifecycleHarness } from '../src/lifecycle-harness.js';
import { captureSnapshot, queryRecovery, reconcileSnapshot, restoreSnapshot } from './v06-recovery.js';

const db = new Database();
let fixture: LifecycleHarness;
let a: OrganizationContext;
let b: OrganizationContext;
let admin: OrganizationContext;

async function clearLifecycle() {
  await db.$transaction(async (tx) => {
    await tx.$executeRaw`DELETE FROM v06.effects`;
    await tx.$executeRaw`DELETE FROM v06.jobs`;
    await tx.$executeRaw`DELETE FROM v06.authority`;
    await tx.$executeRaw`DELETE FROM v06.documents`;
  });
}

beforeAll(async () => { await db.verifyTarget(); });

beforeEach(async () => {
  await clearLifecycle();
  await seedFixtures(db);
  await db.$transaction(async (tx) => {
    await tx.$executeRaw`INSERT INTO v06.documents VALUES
      ('org-a', 'shared', 'A confidential fixture'), ('org-b', 'shared', 'B confidential fixture')`;
    await tx.$executeRaw`INSERT INTO v06.authority VALUES
      ('member-a', 'org-a', 'shared', 'org-a', 'x-a', 'x', 'active', 1),
      ('member-b', 'org-b', 'shared', 'org-b', 'x-b', 'x', 'active', 1),
      ('grant-a-to-b', 'org-a', 'shared', 'org-b', 'x-b', 'x', 'active', 1)`;
  });
  fixture = new LifecycleHarness(db);
  a = await resolveOrganizationContext(db, 'x', 'org-a');
  b = await resolveOrganizationContext(db, 'x', 'org-b');
  admin = await resolveOrganizationContext(db, 'admin', 'org-a');
});

afterAll(async () => {
  try {
    await clearLifecycle();
    await resetFixtures(db);
  } finally {
    await db.$disconnect();
  }
});

const effects = () => db.$queryRaw<{ job: string; owner: string }[]>`SELECT job, owner FROM v06.effects ORDER BY job`;
const course = () => db.$queryRaw<{ owner: string; id: string }[]>`SELECT owner, id FROM v06.documents ORDER BY owner`;

describe('V-06 suspension and revocation', () => {
  test('membership suspension denies cached reads, existing links and queued work without cutting off B', async () => {
    const binding = await fixture.bind(a, 'member-a');
    const other = await fixture.bind(b, 'member-b');
    expect(await fixture.cachedRead(a, binding)).toMatchObject({ hit: false });
    expect(await fixture.cachedRead(a, binding)).toMatchObject({ hit: true });
    const link = await fixture.issueLink(a, binding);
    expect(await fixture.download(a, link)).toBe('A confidential fixture');
    await fixture.enqueue(a, binding, 'suspended-a');
    await db.organizationMembership.update({ where: { id: 'x-a' }, data: { status: 'SUSPENDED' } });
    await expect(fixture.bind(a, 'member-a')).rejects.toThrow('Authority unavailable');
    await expect(fixture.cachedRead(a, binding)).rejects.toThrow('Authority unavailable');
    await expect(fixture.download(a, link)).rejects.toThrow('File unavailable');
    expect(await fixture.run('suspended-a')).toBe('blocked');
    expect(await fixture.cachedRead(b, other)).toMatchObject({ content: 'B confidential fixture' });
    expect(await effects()).toEqual([]);
  });

  test('tenant suspension denies new work and existing bindings without moving records', async () => {
    const binding = await fixture.bind(a, 'member-a');
    const other = await fixture.bind(b, 'member-b');
    await db.organization.update({ where: { id: 'org-a' }, data: { status: 'SUSPENDED' } });
    await expect(resolveOrganizationContext(db, 'x', 'org-a')).rejects.toThrow('Organization context unavailable');
    await expect(fixture.enqueue(a, binding, 'new-suspended-a')).rejects.toThrow('Authority unavailable');
    expect(await fixture.enqueue(b, other, 'unrelated-b')).toBe(true);
    expect(await fixture.run('unrelated-b')).toBe('completed');
    expect(await course()).toEqual([{ owner: 'org-a', id: 'shared' }, { owner: 'org-b', id: 'shared' }]);
  });

  test('affiliation-dependent grant revocation keeps the recipient’s independent membership usable', async () => {
    const grant = await fixture.bind(b, 'grant-a-to-b');
    const membership = await fixture.bind(b, 'member-b');
    expect(await fixture.cachedRead(b, grant)).toEqual({ content: 'A confidential fixture', hit: false });
    const oldLink = await fixture.issueLink(b, grant);
    await fixture.enqueue(b, grant, 'affiliation-cutoff');
    await fixture.setStatus(admin, 'grant-a-to-b', 'revoked');
    await expect(fixture.download(b, oldLink)).rejects.toThrow('File unavailable');
    expect(await fixture.run('affiliation-cutoff')).toBe('blocked');
    expect(await fixture.cachedRead(b, membership)).toMatchObject({ content: 'B confidential fixture' });
    await expect(fixture.setStatus(admin, 'grant-a-to-b', 'active', true)).rejects.toThrow('Lifecycle transition unavailable');
    expect(await course()).toEqual([{ owner: 'org-a', id: 'shared' }, { owner: 'org-b', id: 'shared' }]);
  });

  test('reactivation requires authorized review and does not revive prior generations', async () => {
    const old = await fixture.bind(a, 'member-a');
    const link = await fixture.issueLink(a, old);
    await fixture.enqueue(a, old, 'pre-reactivation');
    await fixture.setStatus(admin, 'member-a', 'suspended');
    await expect(fixture.setStatus(a, 'member-a', 'active', true)).rejects.toThrow('Lifecycle transition unavailable');
    await expect(fixture.setStatus(admin, 'member-a', 'active')).rejects.toThrow('Lifecycle transition unavailable');
    await db.organizationMembership.update({ where: { id: 'x-a' }, data: { permissions: [] } });
    await expect(fixture.setStatus(admin, 'member-a', 'active', true)).rejects.toThrow('Lifecycle transition unavailable');
    await db.organizationMembership.update({ where: { id: 'x-a' }, data: { permissions: ['READ'] } });
    await fixture.setStatus(admin, 'member-a', 'active', true);
    const refreshed = await fixture.bind(a, 'member-a');
    expect(refreshed.generation).toBeGreaterThan(old.generation);
    await expect(fixture.download(a, link)).rejects.toThrow('File unavailable');
    expect(await fixture.run('pre-reactivation')).toBe('blocked');
    await expect(fixture.enqueue(a, refreshed, 'pre-reactivation')).rejects.toThrow('Job unavailable');
    expect(await fixture.enqueue(a, refreshed, 'approved-new-intent')).toBe(true);
    expect(await fixture.run('approved-new-intent')).toBe('completed');
  });

  test.each([
    { label: 'membership', actor: 'a', authority: 'member-a', member: 'x-a', tenant: undefined, owner: 'org-a' },
    { label: 'tenant', actor: 'a', authority: 'member-a', member: undefined, tenant: 'org-a', owner: 'org-a' },
    { label: 'grant owner tenant', actor: 'b', authority: 'grant-a-to-b', member: undefined, tenant: 'org-a', owner: 'org-a' },
    { label: 'grant recipient tenant', actor: 'b', authority: 'grant-a-to-b', member: undefined, tenant: 'org-b', owner: 'org-a' },
  ] as const)('reactivating the $label cannot revive an old cache entry, link, or queued job', async (scenario) => {
    const context = scenario.actor === 'a' ? a : b;
    const unaffected = scenario.tenant === 'org-b' ? a : b;
    const otherBinding = await fixture.bind(unaffected, unaffected === a ? 'member-a' : 'member-b');
    const old = await fixture.bind(context, scenario.authority);
    const staleJob = 'stale-' + randomUUID();
    expect(await fixture.cachedRead(context, old)).toEqual({ content: 'A confidential fixture', hit: false });
    expect((await fixture.cachedRead(context, old)).hit).toBe(true);
    const handle = await fixture.issueLink(context, old);
    expect(await fixture.download(context, handle)).toBe('A confidential fixture');
    expect(await fixture.enqueue(context, old, staleJob)).toBe(true);

    const updateStatus = (status: 'SUSPENDED' | 'ACTIVE') => scenario.member
      ? db.organizationMembership.update({ where: { id: scenario.member }, data: { status } })
      : db.organization.update({ where: { id: scenario.tenant }, data: { status } });
    await updateStatus('SUSPENDED');
    await expect(fixture.cachedRead(context, old)).rejects.toThrow('Authority unavailable');
    await expect(fixture.download(context, handle)).rejects.toThrow('File unavailable');
    await db.$executeRaw`
      UPDATE v06.documents SET content = 'Updated after suspension' WHERE owner = ${scenario.owner} AND id = 'shared'
    `;
    await updateStatus('ACTIVE');

    const refreshedContext = await resolveOrganizationContext(db, 'x', context.organizationId);
    const fresh = await fixture.bind(refreshedContext, scenario.authority);
    expect(fresh.generation).toBe(old.generation);
    expect(fresh).not.toEqual(old);
    expect(await db.$queryRaw`SELECT state FROM v06.jobs WHERE id = ${staleJob}`).toEqual([{ state: 'pending' }]);
    await expect(fixture.cachedRead(refreshedContext, old)).rejects.toThrow('Authority unavailable');
    await expect(fixture.download(refreshedContext, handle)).rejects.toThrow('File unavailable');
    expect(await new LifecycleHarness(db).run(staleJob)).toBe('blocked');
    expect(await effects()).toEqual([]);
    await expect(fixture.enqueue(refreshedContext, fresh, staleJob)).rejects.toThrow('Job unavailable');

    expect(await fixture.cachedRead(refreshedContext, fresh)).toEqual({ content: 'Updated after suspension', hit: false });
    expect(await fixture.download(refreshedContext, await fixture.issueLink(refreshedContext, fresh)))
      .toBe('Updated after suspension');
    const freshJob = 'fresh-' + randomUUID();
    expect(await fixture.enqueue(refreshedContext, fresh, freshJob)).toBe(true);
    expect(await fixture.run(freshJob)).toBe('completed');
    expect(await effects()).toEqual([{ job: freshJob, owner: scenario.owner }]);
    expect((await fixture.cachedRead(unaffected, otherBinding)).content).toBeTruthy();
  });

  test('download uses the bound actor and scope, expires at the boundary, and is lost on worker restart', async () => {
    const binding = await fixture.bind(a, 'member-a');
    const handle = await fixture.issueLink(a, binding);
    await expect(fixture.download(b, handle)).rejects.toThrow('File unavailable');
    await expect(new LifecycleHarness(db).download(a, handle)).rejects.toThrow('File unavailable');
    fixture.now += 59999;
    expect(await fixture.download(a, handle)).toBe('A confidential fixture');
    fixture.now += 1;
    await expect(fixture.download(a, handle)).rejects.toThrow('File unavailable');
  });
});

describe('V-06 asynchronous processing', () => {
  test('an authority change during preparation wins before the protected effect', async () => {
    const grant = await fixture.bind(b, 'grant-a-to-b');
    await fixture.enqueue(b, grant, 'in-flight-grant');
    const elapsed = performance.now();
    expect(await fixture.run('in-flight-grant', () => fixture.setStatus(admin, 'grant-a-to-b', 'revoked'))).toBe('blocked');
    expect(await effects()).toEqual([]);
    console.info('V-06 controlled cutoff elapsed ms', Number((performance.now() - elapsed).toFixed(2)));
  });

  test('a post-commit revocation preserves the completed effect and restart cannot duplicate it', async () => {
    const grant = await fixture.bind(b, 'grant-a-to-b');
    await fixture.enqueue(b, grant, 'committed-first');
    expect(await fixture.run('committed-first')).toBe('completed');
    await fixture.setStatus(admin, 'grant-a-to-b', 'revoked');
    expect(await new LifecycleHarness(db).run('committed-first')).toBe('completed');
    expect(await effects()).toEqual([{ job: 'committed-first', owner: 'org-a' }]);
  });

  test('a pre-effect failure leaves a durable pending job and concurrent retries produce one receipt', async () => {
    const binding = await fixture.bind(a, 'member-a');
    const id = 'retry-' + randomUUID();
    expect(await fixture.enqueue(a, binding, id)).toBe(true);
    expect(await fixture.enqueue(a, binding, id)).toBe(false);
    await expect(fixture.run(id, async () => { throw new Error('Synthetic worker interruption'); }))
      .rejects.toThrow('Synthetic worker interruption');
    expect(await effects()).toEqual([]);
    const otherWorker = new LifecycleHarness(db);
    expect(await Promise.all([otherWorker.run(id), fixture.run(id)])).toEqual(['completed', 'completed']);
    expect(await effects()).toEqual([{ job: id, owner: 'org-a' }]);
    expect(await db.$queryRaw`SELECT actor, owner, event FROM v06.audit WHERE subject = ${id} ORDER BY id`)
      .toEqual([{ actor: 'x', owner: 'org-a', event: 'queued' }, { actor: 'x', owner: 'org-a', event: 'completed' }]);
  });

  test('a cross-scope retry cannot claim an existing intent or change its ownership', async () => {
    const binding = await fixture.bind(a, 'member-a');
    const foreign = await fixture.bind(b, 'member-b');
    await fixture.enqueue(a, binding, 'same-intent');
    await expect(fixture.enqueue(b, foreign, 'same-intent')).rejects.toThrow('Job unavailable');
    await expect(fixture.enqueue(b, binding, 'mixed-scope')).rejects.toThrow('Authority unavailable');
    expect(await fixture.run('same-intent')).toBe('completed');
    expect(await effects()).toEqual([{ job: 'same-intent', owner: 'org-a' }]);
  });

  test('the fixture runtime can append or read audit records but cannot update or delete them', async () => {
    const binding = await fixture.bind(a, 'member-a');
    const id = 'audit-' + randomUUID();
    await fixture.enqueue(a, binding, id);
    for (const change of [
      () => db.$executeRaw`UPDATE v06.audit SET event = 'changed' WHERE subject = ${id}`,
      () => db.$executeRaw`DELETE FROM v06.audit WHERE subject = ${id}`,
    ]) {
      await expect(change()).rejects.toMatchObject({ meta: { driverAdapterError: { cause: { originalCode: '42501' } } } });
    }
    expect(await db.$queryRaw`SELECT event FROM v06.audit WHERE subject = ${id}`).toEqual([{ event: 'queued' }]);
  });
});

const testCompose = process.env.SYNCORA_HARNESS_POSTGRES === 'portable' ? test.skip : test;
testCompose('V-06 restores a quarantined PostgreSQL snapshot and reconciles stale authority and receipts', async () => {
  const grant = await fixture.bind(b, 'grant-a-to-b');
  const own = await fixture.bind(b, 'member-b');
  const stale = 'restore-stale-' + randomUUID();
  const delivered = 'restore-delivered-' + randomUUID();
  await fixture.enqueue(b, grant, stale);
  await fixture.enqueue(b, own, delivered);
  const { backup, elapsedMs } = captureSnapshot();
  expect(backup.byteLength).toBeGreaterThan(0);
  await fixture.setStatus(admin, 'grant-a-to-b', 'revoked');
  expect(await fixture.run(delivered)).toBe('completed');
  const [cutoff] = await db.$queryRaw<Array<{ id: string; owner: string; generation: number; status: string }>>`
    SELECT id, owner, generation, status FROM v06.authority WHERE id = 'grant-a-to-b'
  `;
  const [receipt] = await db.$queryRaw<Array<{ id: string; owner: string }>>`
    SELECT job AS id, owner FROM v06.effects WHERE job = ${delivered}
  `;
  if (!cutoff || !receipt) throw new Error('Missing authoritative post-snapshot checkpoint');
  const restoreMs = restoreSnapshot(backup);
  const inspect = () => JSON.parse(queryRecovery(`
    SELECT json_build_object(
      'owners', (SELECT json_agg(owner ORDER BY owner) FROM v06.documents),
      'grant', (SELECT status FROM v06.authority WHERE id = 'grant-a-to-b'),
      'unrelated', (SELECT status FROM v06.authority WHERE id = 'member-b'),
      'states', (SELECT json_object_agg(id, state) FROM v06.jobs),
      'receipts', (SELECT count(*) FROM v06.effects),
      'queuedAudit', (SELECT count(*) FROM v06.audit WHERE event = 'queued' AND subject IN (:'stale', :'delivered')),
      'reconciled', (SELECT count(*) FROM v06.audit WHERE event LIKE 'reconciled-%'),
      'runtimeRole', EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'syncora_harness_app'),
      'runtimeTcp', current_setting('listen_addresses')
    );
  `, { stale, delivered })) as unknown;
  expect(inspect()).toEqual({
    owners: ['org-a', 'org-b'], grant: 'active', unrelated: 'active', receipts: 0, queuedAudit: 2, reconciled: 0,
    states: { [stale]: 'pending', [delivered]: 'pending' }, runtimeRole: false, runtimeTcp: '',
  });
  const start = performance.now();
  reconcileSnapshot(cutoff, receipt);
  const reconcileMs = performance.now() - start;
  reconcileSnapshot(cutoff, receipt);
  expect(inspect()).toEqual({
    owners: ['org-a', 'org-b'], grant: 'revoked', unrelated: 'active', receipts: 1, queuedAudit: 2, reconciled: 3,
    states: { [stale]: 'blocked', [delivered]: 'completed' }, runtimeRole: false, runtimeTcp: '',
  });
  console.info('V-06 quarantined schema recovery', {
    backupBytes: backup.byteLength, dumpMs: Math.round(elapsedMs), restoreMs: Math.round(restoreMs),
    reconcileMs: Math.round(reconcileMs), postSnapshotRecordsReconciled: 2,
  });
}, 60000);
