import { useHarness } from './support.js';

const { call, instance } = useHarness();
const orgB = { organization: 'org-b' };
const orgC = { organization: 'org-c' };

describe('Membership validation', () => {
  test('serves separate memberships for one global authenticated identity', async () => {
    expect(await call('/test/me')).toEqual({ status: 200, data: { userId: 'x' } });
    const memberships = await call('/test/memberships');
    expect(memberships.status).toBe(200);
    expect(memberships.data).toMatchObject([
      { id: 'x-a', organizationId: 'org-a', status: 'ACTIVE', permissions: ['READ', 'CREATE', 'DELETE'] },
      { id: 'x-b', organizationId: 'org-b', status: 'ACTIVE', permissions: ['READ', 'UPDATE'] },
      { id: 'x-c', organizationId: 'org-c', status: 'SUSPENDED' },
    ]);
  });

  test('denies Y a B context because Y has no B membership', async () => {
    expect((await call('/resources', { user: 'y', ...orgB })).status).toBe(403);
  });

  test('binds Y to Y’s A membership and rejects a supplied membership selector', async () => {
    expect((await call('/test/context', { user: 'y' })).data).toMatchObject({ membershipId: 'y-a' });
    expect((await call('/test/context', { user: 'y', headers: { 'x-membership-id': 'x-a' } })).status).toBe(400);
  });

  test('raw identity and organization selectors do not authenticate', async () => {
    expect((await call('/resources', { user: null, headers: { 'x-user-id': 'x' } })).status).toBe(401);
  });

  test('global operator has no standing institutional access', async () => {
    expect((await call('/resources', { user: 'operator' })).status).toBe(403);
  });

  test('rejects a token generated for another API instance', async () => {
    const { startTestApi } = await import('../src/app.js');
    const second = await startTestApi();
    try {
      const response = await fetch(second.url + '/resources', {
        headers: { Authorization: 'Bearer ' + instance().tokens.x, 'X-Organization-Id': 'org-a' },
        signal: AbortSignal.timeout(8000),
      });
      expect(response.status).toBe(401);
    } finally {
      await second.app.close();
    }
  });
});

describe('Organization selection', () => {
  test('X explicitly selects A', async () => {
    expect(await call('/test/context')).toMatchObject({
      status: 200, data: { organizationId: 'org-a', membershipId: 'x-a' },
    });
  });

  test('the same X explicitly selects B on a different request', async () => {
    expect(await call('/test/context', orgB)).toMatchObject({
      status: 200, data: { organizationId: 'org-b', membershipId: 'x-b' },
    });
  });

  test('an earlier selected organization is never reused when X omits selection', async () => {
    expect((await call('/resources')).status).toBe(200);
    expect((await call('/resources', { organization: null })).status).toBe(400);
  });

  test('rejects a non-singular organization selector', async () => {
    expect((await call('/test/context', { organization: 'org-a,org-b' })).status).toBe(400);
  });

  test('request body does not select or change the organization', async () => {
    const attempt = await call('/resources', {
      method: 'POST', body: { id: 'body-selection', name: 'Fixture', organizationId: 'org-b' },
    });
    expect(attempt.status).toBe(400);
    expect(await instance().database.tenantResource.count({ where: { id: 'body-selection' } })).toBe(0);
    expect((await call('/test/context')).data).toMatchObject({ organizationId: 'org-a' });
  });
});

describe('Permission isolation', () => {
  test('A CREATE permission does not carry into the B membership', async () => {
    const body = { id: 'only-a', name: 'Fixture' };
    expect((await call('/resources', { method: 'POST', body })).status).toBe(201);
    expect((await call('/resources', { ...orgB, method: 'POST', body })).status).toBe(403);
    expect((await call('/resources/only-a', orgB)).status).toBe(404);
  });

  test('B UPDATE permission does not carry into the A membership', async () => {
    const body = { name: 'Changed in B' };
    expect((await call('/resources/shared', { ...orgB, method: 'PATCH', body })).status).toBe(200);
    expect((await call('/resources/shared', { method: 'PATCH', body })).status).toBe(403);
    expect((await call('/resources/shared')).data).toMatchObject({ name: 'A shared ID' });
  });

  test('rejects arbitrary permissions supplied in an otherwise valid request body', async () => {
    const rejected = await call('/resources', {
      method: 'POST', body: { id: 'permission-body', name: 'Fixture', permissions: ['UPDATE'] },
    });
    expect(rejected.status).toBe(400);
    expect(await instance().database.tenantResource.count({ where: { id: 'permission-body' } })).toBe(0);
  });
});

describe('Suspension and revocation', () => {
  test('suspended C selection is denied while X retains both A and B contexts', async () => {
    expect((await call('/resources', orgC)).status).toBe(403);
    expect((await call('/resources')).status).toBe(200);
    expect((await call('/resources', orgB)).status).toBe(200);
  });

  test('revoking X in A blocks new requests and leaves X in B and Y in A active', async () => {
    expect((await call('/resources')).status).toBe(200);
    await instance().database.organizationMembership.update({ where: { id: 'x-a' }, data: { status: 'REVOKED' } });
    expect((await call('/resources')).status).toBe(403);
    expect((await call('/resources', orgB)).status).toBe(200);
    expect((await call('/resources', { user: 'y' })).status).toBe(200);
  });
});

describe('Concurrent contexts', () => {
  test('parallel clients with the same token retain A and B scopes with overlapping IDs', async () => {
    const clientA = () => call('/resources/shared');
    const clientB = () => call('/resources/shared', orgB);
    const pairs = await Promise.all(Array.from({ length: 16 }, () => Promise.all([clientA(), clientB()])));
    for (const [a, b] of pairs) {
      expect(a).toMatchObject({ status: 200, data: { organizationId: 'org-a', name: 'A shared ID' } });
      expect(b).toMatchObject({ status: 200, data: { organizationId: 'org-b', name: 'B shared ID' } });
    }
    expect((await call('/resources/shared', { organization: null })).status).toBe(400);
  });

  test('one protected batch keeps its starting context and never retargets a later item', async () => {
    const [batch, otherContext] = await Promise.all([
      call('/resources/rename-batch', {
        user: 'y', method: 'POST', body: { items: [{ id: 'alpha', name: 'Local' }, { id: 'beta', name: 'Foreign' }] },
      }),
      call('/resources/beta', orgB),
    ]);
    expect(batch.status).toBe(404);
    expect(otherContext).toMatchObject({ status: 200, data: { organizationId: 'org-b', name: 'B-only parent' } });
    expect((await call('/resources/alpha')).data).toMatchObject({ name: 'A-only parent' });
    expect((await call('/resources/beta', orgB)).data).toMatchObject({ name: 'B-only parent' });
  });
});

describe('Test-only boundary', () => {
  test('cannot start the fixture API outside test mode', async () => {
    const original = process.env.NODE_ENV;
    try {
      process.env.NODE_ENV = 'production';
      const { startTestApi } = await import('../src/app.js');
      await expect(startTestApi()).rejects.toThrow('only in test mode');
    } finally {
      if (original === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = original;
    }
  });
});
