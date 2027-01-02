import { performance } from 'node:perf_hooks';
import { ScopedAuthorization } from '../src/scoped-authorization.js';
import { SupportHarness } from '../src/support-harness.js';
import { useHarness } from './support.js';

const { call, request, instance } = useHarness();
const service = () => instance().app.get(SupportHarness);
const grants = () => instance().app.get(ScopedAuthorization);

beforeEach(() => {
  service().reset();
  grants().reset();
});

const tenant = '/v05/tenant';
const platform = '/v05/platform';
const supportCase = platform + '/support-cases/case-alpha/organizations/org-a';
const supportRecord = supportCase + '/resources/alpha';
const support = { user: 'operator', organization: null, headers: { 'X-Support-Purpose': 'fixture-incident' } } as const;
const reviewer = { user: 'admin', organization: null } as const;
const approve = () => call(tenant + '/support-cases/case-alpha/approve', { user: 'admin', method: 'POST' });
const scopedAudit = () => call(tenant + '/audit', { user: 'admin' });
const centralAudit = () => call(platform + '/audit', reviewer);

async function normalized(response: Response) {
  const dynamic = new Set(['connection', 'date', 'keep-alive', 'x-correlation-id']);
  return {
    status: response.status,
    body: await response.text(),
    headers: [...response.headers].filter(([name]) => !dynamic.has(name)),
  };
}

describe('REST response concealment', () => {
  test('authentication failures share a 401 and visible action denial uses 403', async () => {
    const anonymous = await normalized(await request('/resources/alpha', { user: null }));
    expect(anonymous.status).toBe(401);
    expect(await normalized(await request('/resources/alpha', {
      user: null, headers: { Authorization: 'Bearer fixture-invalid' },
    }))).toEqual(anonymous);
    expect((await call('/resources/alpha')).status).toBe(200);
    expect((await call('/resources/alpha', { method: 'PATCH', body: { name: 'Denied' } })).status).toBe(403);
  });

  test.each([
    ['/resources/beta', '/resources/absent'],
    ['/resources/beta/children', '/resources/absent/children'],
    ['/children/beta-child', '/children/absent-child'],
  ])('%s matches an absent resource in status, headers and body', async (foreign, absent) => {
    const missing = await normalized(await request(absent));
    expect(missing.status).toBe(404);
    expect(await normalized(await request(foreign))).toEqual(missing);
  });

  test('revoked membership denies the stale selection while an independent selection still succeeds', async () => {
    expect((await call('/resources/alpha')).status).toBe(200);
    await instance().database.organizationMembership.update({ where: { id: 'x-a' }, data: { status: 'REVOKED' } });
    const former = await normalized(await request('/resources/alpha'));
    expect(former.status).toBe(403);
    expect(await normalized(await request('/resources/absent'))).toEqual(former);
    expect((await call('/resources/beta', { organization: 'org-b' })).status).toBe(200);
  });

  test('list filters, pagination and totals hide foreign child labels', async () => {
    const invisible = await normalized(await request('/resources?childName=B-only%20label&pageSize=1'));
    expect(invisible.status).toBe(200);
    expect(JSON.parse(invisible.body)).toEqual({ items: [], resourceCount: 0, childCount: 0 });
    expect(await normalized(await request('/resources?childName=missing-label&pageSize=1'))).toEqual(invisible);
    expect((await call('/resources?childName=B-only%20label&pageSize=1', { organization: 'org-b' })).data)
      .toMatchObject({ resourceCount: 1, childCount: 1 });
  });

  test('bulk read returns only visible results and counts with no per-item denial hints', async () => {
    const read = (ids: string[]) => request(tenant + '/resources/bulk', { method: 'POST', body: { ids } });
    const mixed = await normalized(await read(['alpha', 'beta', 'absent']));
    expect(mixed.status).toBe(200);
    expect(JSON.parse(mixed.body)).toEqual({ items: [{ id: 'alpha', name: 'A-only parent' }], count: 1 });
    expect(await normalized(await read(['alpha', 'absent']))).toEqual(mixed);
    expect(await normalized(await read(['beta']))).toEqual(await normalized(await read(['absent'])));
  });

  test('bulk application mutation failure conceals the failing item and rolls back visible changes', async () => {
    const rename = (id: string) => request('/resources/rename-batch', {
      user: 'y', method: 'POST', body: { items: [{ id: 'alpha', name: 'Temporary change' }, { id, name: 'Denied' }] },
    });
    const foreign = await normalized(await rename('beta'));
    expect(foreign.status).toBe(404);
    expect(await normalized(await rename('absent'))).toEqual(foreign);
    expect((await call('/resources/alpha')).data).toMatchObject({ name: 'A-only parent' });
  });

  test('records paired concealed/missing response timing as exploratory evidence', async () => {
    const paths = ['/resources/beta', '/resources/absent'];
    const samples: number[][] = [[], []];
    for (let round = 0; round < 30; round++) {
      for (const index of [round % 2, (round + 1) % 2]) {
        const start = performance.now();
        const response = await request(paths[index]!);
        await response.text();
        const elapsed = performance.now() - start;
        expect(response.status).toBe(404);
        if (round >= 5) samples[index]!.push(elapsed);
      }
    }
    const p95 = (values: number[]) => Number(values.sort((left, right) => left - right)[23]!.toFixed(3));
    console.info('V-05 paired local HTTP p95 in ms', {
      samplesPerPath: 25, concealed: p95(samples[0]!), missing: p95(samples[1]!),
    });
  }, 45000);
});

describe('Exceptional platform support', () => {
  test('routine support is metadata-only and the case is concealed until the owner approves it', async () => {
    expect(await call(platform + '/metadata', support)).toEqual({ status: 200, data: { scope: 'platform', status: 'ok' } });
    expect((await call('/resources/alpha', { user: 'operator' })).status).toBe(403);
    const pending = await normalized(await request(supportRecord, support));
    expect(pending.status).toBe(404);
    expect(await normalized(await request(supportRecord.replace('case-alpha', 'case-absent'), support))).toEqual(pending);
    expect(await approve()).toEqual({ status: 200, data: { id: 'case-alpha', status: 'approved' } });
    expect(await call(supportRecord, support)).toEqual({ status: 200, data: { id: 'alpha', name: 'A-only parent' } });
  });

  test.each([
    ['ordinary faculty', { user: 'x' }],
    ['the admin’s other institutional membership', { user: 'admin', organization: 'org-b' }],
    ['a platform-only operator', { user: 'operator' }],
  ] as const)('cannot approve a case as %s', async (_label, options) => {
    expect([403, 404]).toContain((await call(tenant + '/support-cases/case-alpha/approve', {
      method: 'POST', ...options,
    })).status);
    expect((await call(supportRecord, support)).status).toBe(404);
  });

  test('wrong owner, record, purpose, actor and a mixed platform/tenant context share the concealed response', async () => {
    expect((await approve()).status).toBe(200);
    const unknown = await normalized(await request(supportRecord.replace('case-alpha', 'unknown'), support));
    expect(unknown.status).toBe(404);
    expect(await normalized(await request(supportRecord.replace('org-a', 'org-b'), support))).toEqual(unknown);
    expect(await normalized(await request(supportRecord.replace('/alpha', '/shared'), support))).toEqual(unknown);
    expect(await normalized(await request(supportRecord, { ...support, headers: { 'X-Support-Purpose': 'other' } })))
      .toEqual(unknown);
    expect(await normalized(await request(supportRecord, { ...support, user: 'admin' }))).toEqual(unknown);
    expect(await normalized(await request(supportRecord, { ...support, organization: 'org-a' }))).toEqual(unknown);
    expect((await call(supportRecord, { ...support, method: 'PATCH', body: { name: 'Denied' } })).status).toBe(404);
    expect((await call('/resources/alpha')).data).toMatchObject({ name: 'A-only parent' });
  });

  test('support stops at the exact case expiry and when the institutional approver loses membership', async () => {
    expect((await approve()).status).toBe(200);
    expect((await call(supportRecord, support)).status).toBe(200);
    await instance().database.organizationMembership.update({ where: { id: 'admin-a' }, data: { status: 'REVOKED' } });
    expect((await call(supportRecord, support)).status).toBe(404);
    await instance().database.organizationMembership.update({ where: { id: 'admin-a' }, data: { status: 'ACTIVE' } });
    service().now += 3600000 - 1;
    expect((await call(supportRecord, support)).status).toBe(200);
    service().now += 1;
    expect((await call(supportRecord, support)).status).toBe(404);
  });

  test('case closure preserves audit history and denies further reads or reopening', async () => {
    expect((await approve()).status).toBe(200);
    expect((await call(supportRecord, support)).status).toBe(200);
    expect((await call(supportCase + '/close', { ...support, method: 'POST' })).data)
      .toEqual({ id: 'case-alpha', status: 'closed' });
    expect((await call(supportRecord, support)).status).toBe(404);
    expect((await approve()).status).toBe(403);
    expect((await scopedAudit()).data).toEqual(expect.arrayContaining([
      expect.objectContaining({ action: 'SUPPORT_READ', outcome: 'allow' }),
      expect.objectContaining({ action: 'SUPPORT_CLOSE', outcome: 'allow' }),
    ]));
  });

  test('institutional revocation immediately denies the next support request', async () => {
    expect((await approve()).status).toBe(200);
    expect((await call(supportRecord, support)).status).toBe(200);
    expect(await call(tenant + '/support-cases/case-alpha/revoke', { user: 'admin', method: 'POST' }))
      .toEqual({ status: 200, data: { id: 'case-alpha', status: 'revoked' } });
    expect((await call(supportRecord, support)).status).toBe(404);
    expect((await scopedAudit()).data).toEqual(expect.arrayContaining([
      expect.objectContaining({ action: 'SUPPORT_REVOKE', authority: 'case-alpha', outcome: 'allow' }),
    ]));
  });
});

describe('Grant and audit separation', () => {
  test('the named compliance grant remains separate from platform support and expiry denies its next use', async () => {
    const orgB = { organization: 'org-b' } as const;
    const valid = tenant + '/compliance/alpha';
    const allowed = await request(valid, orgB);
    expect(allowed.status).toBe(200);
    expect(await allowed.json()).toEqual({ id: 'alpha', name: 'A-only parent' });
    expect((await scopedAudit()).data).toEqual(expect.arrayContaining([
      expect.objectContaining({ action: 'COMPLIANCE_READ', outcome: 'allow', authority: 'compliance-a-to-b',
        correlation: allowed.headers.get('x-correlation-id'), organization: 'org-a' }),
    ]));
    expect((await call(supportRecord, support)).status).toBe(404);
    expect((await call(valid, { ...orgB, user: 'admin' })).status).toBe(404);
    expect((await call(valid, { ...orgB, method: 'POST' })).status).toBe(404);
    expect(await normalized(await request(tenant + '/compliance/shared', orgB)))
      .toEqual(await normalized(await request(tenant + '/compliance/not-found', orgB)));
    grants().fixtures.now = grants().fixtures.grant.ends;
    expect((await call(valid, orgB)).status).toBe(404);
  });

  test('support events are correlated in separate audit views and omit content and request credentials', async () => {
    expect((await approve()).status).toBe(200);
    const response = await request(supportRecord, {
      ...support, headers: { ...support.headers, 'X-Correlation-Id': 'client-supplied', 'X-Unrelated': 'private-fixture' },
    });
    const id = response.headers.get('x-correlation-id');
    expect(id).toMatch(/^[0-9a-f-]{36}$/);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ id: 'alpha', name: 'A-only parent' });
    const rejected = await request(supportRecord.replace('case-alpha', 'untrusted-case-id'), support);
    const rejectedId = rejected.headers.get('x-correlation-id');
    expect(rejected.status).toBe(404);
    await rejected.text();
    const institutional = await scopedAudit();
    const security = await centralAudit();
    expect(institutional.status).toBe(200);
    expect(security.status).toBe(200);
    const allowed = { correlation: id, actor: 'operator', organization: 'org-a', purpose: 'fixture-incident',
      action: 'SUPPORT_READ', authority: 'case-alpha', outcome: 'allow', at: service().now };
    expect(institutional.data).toContainEqual({ ...allowed, channel: 'institution' });
    expect(security.data).toContainEqual({ ...allowed, channel: 'platform' });
    expect(security.data).toContainEqual({
      correlation: rejectedId, actor: 'operator', action: 'SUPPORT_READ', outcome: 'deny',
      channel: 'platform', at: service().now,
    });
    expect(institutional.data).toEqual(expect.arrayContaining([
      expect.objectContaining({ action: 'SUPPORT_APPROVE', membership: 'admin-a', outcome: 'allow' }),
    ]));
    expect(security.data).not.toEqual(expect.arrayContaining([expect.objectContaining({ action: 'SUPPORT_APPROVE' })]));
    const serialized = JSON.stringify([institutional.data, security.data]);
    for (const excluded of ['A-only parent', 'private-fixture', 'client-supplied', 'untrusted-case-id',
      instance().tokens.operator]) expect(serialized).not.toContain(excluded);
  });

  test('audit views enforce membership and platform boundaries with read-only routes', async () => {
    expect((await approve()).status).toBe(200);
    const before = await scopedAudit();
    expect((await call(tenant + '/audit', { user: 'admin', organization: 'org-b' })).status).toBe(403);
    expect((await call(tenant + '/audit', { user: 'operator' })).status).toBe(403);
    expect((await call(platform + '/audit', support)).status).toBe(403);
    expect((await call(platform + '/audit', { user: 'admin' })).status).toBe(403);
    expect((await call(tenant + '/audit', { user: 'admin', method: 'DELETE' })).status).toBe(404);
    expect((await call(tenant + '/audit', { user: 'admin', method: 'PATCH', body: { action: 'changed' } })).status)
      .toBe(404);
    expect(await scopedAudit()).toEqual(before);
  });
});
