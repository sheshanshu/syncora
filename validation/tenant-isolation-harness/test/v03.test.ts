import { ScopedAuthorization } from '../src/scoped-authorization.js';
import { useHarness } from './support.js';

const { call, instance } = useHarness();
const policy = () => instance().app.get(ScopedAuthorization);

beforeEach(() => policy().reset());

const approve = (id: string, user: 'x' | 'y' | 'admin' | 'student' | 'operator' = 'y', organization = 'org-a') =>
  call('/v03/leave/' + id + '/approve', { method: 'POST', user, organization });

function issue(overrides: Record<string, unknown> = {}, user: 'y' | 'admin' = 'admin') {
  const { now } = policy().fixtures;
  return call('/v03/delegations', {
    method: 'POST', user,
    body: { recipient: 'y-a', unit: 'dept-a', action: 'APPROVE_LEAVE', starts: now, ends: now + 100, ...overrides },
  });
}

describe('Role and leave scope', () => {
  test('Faculty sees their own leave in the selected institution', async () => {
    expect(await call('/v03/leave/own')).toEqual({ status: 200, data: { id: 'own', approved: false } });
  });

  test.each(['foreign', 'missing', 'delegate-own'])('conceals %s leave outside self scope', async (id) => {
    expect((await call('/v03/leave/' + id)).data).toEqual((await call('/v03/leave/unknown')).data);
    expect((await call('/v03/leave/' + id)).status).toBe(404);
  });

  test('Student is excluded even when the synthetic record names that student', async () => {
    policy().fixtures.leaves[0]!.applicant = 'student';
    expect((await call('/v03/leave/own', { user: 'student' })).status).toBe(404);
    expect((await approve('sibling', 'student')).status).toBe(403);
  });

  test('Institution Admin can handle the configured escalation only in the assigned institution', async () => {
    expect((await approve('sibling', 'admin')).status).toBe(403);
    expect((await approve('escalated', 'admin', 'org-b')).status).toBe(404);
    expect((await approve('foreign', 'admin', 'org-b')).status).toBe(403);
    expect(await approve('escalated', 'admin')).toEqual({ status: 200, data: { id: 'escalated', approved: true } });
    expect(policy().audit.at(-1)).toMatchObject({ userId: 'admin', membershipId: 'admin-a',
      organizationId: 'org-a', action: 'APPROVE_LEAVE', target: 'escalated', outcome: 'allow',
      authority: 'institution-admin' });
  });

  test('even the Institution Admin cannot approve their own escalated leave', async () => {
    const leave = policy().fixtures.leaves.find((entry) => entry.id === 'escalated')!;
    leave.applicant = 'admin';
    expect((await approve('escalated', 'admin')).status).toBe(403);
    expect(leave.approved).toBe(false);
  });
});

describe('Assignments and delegation', () => {
  test('concurrent Professor and Department Head assignments grant no approval', async () => {
    expect(policy().fixtures.appointments.map(({ kind, unit, ends }) => ({ kind, unit, ends }))).toEqual([
      { kind: 'title', unit: 'dept-b', ends: undefined }, { kind: 'duty', unit: 'dept-a', ends: undefined },
    ]);
    expect((await approve('own')).status).toBe(403);
    expect((await approve('sibling')).status).toBe(403);
  });

  test('authorized reassignment retains history and adds no approval power', async () => {
    const url = '/v03/appointments/hod/successor/dept-b';
    expect((await call(url, { user: 'y', method: 'POST' })).status).toBe(403);
    expect(await call(url, { user: 'admin', method: 'POST' })).toEqual({
      status: 201, data: { id: 'appointment-3' },
    });
    const { appointments, now } = policy().fixtures;
    expect(appointments.find(({ id }) => id === 'hod')).toMatchObject({ unit: 'dept-a', ends: now });
    expect(appointments.find(({ id }) => id === 'appointment-3')).toMatchObject({
      unit: 'dept-b', starts: now, membershipId: 'y-a', kind: 'duty',
    });
    expect(policy().audit.at(-1)).toMatchObject({
      target: 'hod', authority: 'appointment-3', action: 'REASSIGN_APPOINTMENT', outcome: 'allow',
    });
    expect((await approve('sibling')).status).toBe(403);
  });

  test('explicit delegation is bounded to the named unit and never permits self-approval', async () => {
    expect(await issue()).toEqual({ status: 201, data: { id: 'delegation-1' } });
    expect((await approve('sibling')).status).toBe(403);
    expect((await approve('delegate-own')).status).toBe(403);
    expect((await approve('own')).status).toBe(200);
    expect(policy().audit.at(-1)).toMatchObject({
      membershipId: 'y-a', organizationId: 'org-a', authority: 'delegation-1', outcome: 'allow',
    });
    expect((await approve('own')).status).toBe(403);
    expect(policy().audit.map(({ id }) => id)).toEqual([1, 2, 3, 4, 5]);
  });

  test.each([
    ['wider unit', { unit: 'dept-b' }, 403],
    ['foreign membership', { recipient: 'x-b' }, 403],
    ['student', { recipient: 'student-a' }, 403],
    ['unapproved action', { action: 'READ_COMPLIANCE' }, 400],
    ['missing start', { starts: undefined }, 400],
    ['missing expiry', { ends: undefined }, 400],
  ])('denies issuance to %s', async (_name, input, status) => {
    expect((await issue(input)).status).toBe(status);
    expect(policy().fixtures.delegations).toHaveLength(0);
  });

  test('denies backdating, empty periods and periods beyond source authority', async () => {
    const { now, administrator } = policy().fixtures;
    expect((await issue({ starts: now - 1 })).status).toBe(403);
    expect((await issue({ ends: now })).status).toBe(403);
    expect((await issue({ ends: administrator.ends + 1 })).status).toBe(403);
  });

  test('prohibits re-delegation even with valid incoming authority', async () => {
    expect((await issue()).status).toBe(201);
    expect((await issue({ recipient: 'x-a' }, 'y')).status).toBe(403);
    expect(policy().fixtures.delegations).toHaveLength(1);
  });

  test('allows scheduled authority from its start and denies it at expiry', async () => {
    const fixtures = policy().fixtures;
    const starts = fixtures.now + 10;
    const ends = starts + 10;
    expect((await issue({ starts, ends })).status).toBe(201);
    expect((await approve('own')).status).toBe(403);
    fixtures.now = starts;
    expect((await approve('own')).status).toBe(200);
    fixtures.leaves.find(({ id }) => id === 'own')!.approved = false;
    fixtures.now = ends;
    expect((await approve('own')).status).toBe(403);
  });

  test('only the issuer may revoke and the next approval is denied', async () => {
    expect((await issue()).status).toBe(201);
    const path = '/v03/delegations/delegation-1/revoke';
    expect((await call(path, { method: 'POST', user: 'y' })).status).toBe(403);
    expect((await call(path, { method: 'POST', user: 'admin' })).status).toBe(200);
    expect((await approve('own')).status).toBe(403);
    expect(policy().audit).toEqual(expect.arrayContaining([
      expect.objectContaining({ action: 'REVOKE_DELEGATION', outcome: 'allow', authority: 'delegation-1' }),
      expect.objectContaining({ action: 'APPROVE_LEAVE', outcome: 'deny', target: 'own' }),
    ]));
  });

  test.each(['admin-a', 'y-a'])('denies new action when membership %s is revoked in PostgreSQL', async (id) => {
    expect((await issue()).status).toBe(201);
    await instance().database.organizationMembership.update({ where: { id }, data: { status: 'REVOKED' } });
    expect((await approve('own')).status).toBe(403);
    expect(policy().fixtures.leaves.find((entry) => entry.id === 'own')?.approved).toBe(false);
  });
});

describe('Cross-organization grants and platform separation', () => {
  const compliance = (id = 'alpha', user: 'x' | 'admin' = 'x', organization = 'org-b', method = 'GET') =>
    call('/v03/compliance/' + id, { user, organization, method });

  test('approved grant reads only the named owner record and records purpose and membership', async () => {
    expect(await compliance()).toEqual({ status: 200, data: { id: 'alpha', name: 'A-only parent' } });
    expect(policy().audit.at(-1)).toMatchObject({
      membershipId: 'x-b', organizationId: 'org-b', action: 'READ_COMPLIANCE', outcome: 'allow',
      target: 'alpha', authority: 'compliance-a-to-b', purpose: 'fixture-compliance',
    });
    expect((await call('/resources/alpha', { organization: 'org-b' })).status).toBe(404);
  });

  test('denies a write under a valid read-only grant and preserves the owner row', async () => {
    expect((await compliance('alpha', 'x', 'org-b', 'POST')).status).toBe(403);
    expect(await instance().database.tenantResource.findUnique({
      where: { organizationId_id: { organizationId: 'org-a', id: 'alpha' } }, select: { name: true },
    })).toEqual({ name: 'A-only parent' });
  });

  test('conceals other actors, selected memberships and ungranted records', async () => {
    const absent = await compliance('missing');
    expect(absent.status).toBe(404);
    expect(await compliance('alpha', 'admin')).toEqual(absent);
    expect(await compliance('alpha', 'x', 'org-a')).toEqual(absent);
    expect(await compliance('shared')).toEqual(absent);
  });

  test.each(['future', 'expired', 'revoked', 'affiliation-ended'])('denies a %s grant', async (mode) => {
    const fixtures = policy().fixtures;
    if (mode === 'future') fixtures.grant.starts = fixtures.now + 1;
    if (mode === 'expired') fixtures.grant.ends = fixtures.now;
    if (mode === 'revoked') fixtures.grant.revoked = fixtures.now;
    if (mode === 'affiliation-ended') fixtures.affiliationActive = false;
    expect((await compliance()).status).toBe(404);
    expect(policy().audit.at(-1)).toMatchObject({ action: 'READ_COMPLIANCE', outcome: 'deny' });
  });

  test('an active affiliation alone grants no access', async () => {
    policy().fixtures.grant.revoked = policy().fixtures.now;
    expect(policy().fixtures.affiliationActive).toBe(true);
    expect((await compliance()).status).toBe(404);
    expect((await call('/resources/alpha', { organization: 'org-b' })).status).toBe(404);
  });

  test('platform access and independent institutional membership do not merge', async () => {
    expect((await call('/v03/platform/status', { user: 'operator', organization: null })).status).toBe(200);
    expect((await call('/v03/platform/status', { user: 'x', organization: null })).status).toBe(403);
    expect((await approve('escalated', 'operator')).status).toBe(403);
    expect((await call('/v03/platform/status', { user: 'admin', organization: null })).status).toBe(200);
    expect((await call('/v03/platform/status', { user: 'admin' })).status).toBe(403);
    expect((await approve('foreign', 'admin', 'org-b')).status).toBe(403);
    expect((await approve('escalated', 'admin')).status).toBe(200);
  });
});

describe('Institutional compliance grant issuance', () => {
  function issueGrant(overrides: Record<string, unknown> = {}, user: 'admin' | 'x' | 'operator' = 'admin',
    organization = 'org-a') {
    const { now } = policy().fixtures;
    return call('/v03/compliance-grants', {
      method: 'POST', user, organization,
      body: {
        recipientOrganization: 'org-b', recipient: 'x-b', resourceId: 'shared',
        action: 'READ_COMPLIANCE', purpose: 'fixture-compliance', starts: now, ends: now + 100,
        ...overrides,
      },
    });
  }

  const grantedRead = (user: 'x' | 'admin' = 'x', organization = 'org-b', method = 'GET') =>
    call('/v03/compliance/shared', { user, organization, method });

  test('a mandated issuer grants a named recipient read-only access to the owning row', async () => {
    expect((await grantedRead()).status).toBe(404);
    expect(await issueGrant()).toEqual({ status: 201, data: { id: 'issued-compliance-1' } });
    expect(await grantedRead()).toEqual({ status: 200, data: { id: 'shared', name: 'A shared ID' } });
    expect((await grantedRead('admin')).status).toBe(404);
    expect((await grantedRead('x', 'org-a')).status).toBe(404);
    expect((await grantedRead('x', 'org-b', 'POST')).status).toBe(403);
    expect((await call('/resources/shared', { organization: 'org-b' })).data).toMatchObject({ name: 'B shared ID' });
    expect(policy().audit).toEqual(expect.arrayContaining([
      expect.objectContaining({
        membershipId: 'admin-a', organizationId: 'org-a', action: 'ISSUE_COMPLIANCE_GRANT',
        authority: 'issued-compliance-1', purpose: 'fixture-compliance', target: 'shared', outcome: 'allow',
        mandate: 'fixture-college-compliance-mandate',
      }),
      expect.objectContaining({
        membershipId: 'x-b', action: 'READ_COMPLIANCE', authority: 'issued-compliance-1', outcome: 'allow',
      }),
    ]));
  });

  test('institutional context and explicit issuance mandate are required', async () => {
    expect((await issueGrant({}, 'operator')).status).toBe(403);
    expect((await issueGrant({}, 'x')).status).toBe(403);
    expect((await issueGrant({}, 'admin', 'org-b')).status).toBe(403);
    policy().fixtures.grantMandate.issuer = 'y-a';
    expect((await issueGrant()).status).toBe(403);
    expect(policy().fixtures.issuedGrants).toHaveLength(0);
  });

  test.each([
    ['another recipient membership', { recipient: 'admin-b' }, 403],
    ['another recipient organization', { recipientOrganization: 'org-c' }, 403],
    ['another owned record', { resourceId: 'alpha' }, 403],
    ['a foreign record', { resourceId: 'beta' }, 403],
    ['another purpose', { purpose: 'fixture-export' }, 403],
    ['a wider action', { action: 'WRITE_COMPLIANCE' }, 400],
    ['a missing end', { ends: undefined }, 400],
  ])('rejects issuance for %s', async (_name, body, status) => {
    expect((await issueGrant(body)).status).toBe(status);
    expect(policy().fixtures.issuedGrants).toHaveLength(0);
  });

  test('checks current recipient membership and record ownership in PostgreSQL before issuing', async () => {
    const database = instance().database;
    await database.organizationMembership.update({ where: { id: 'x-b' }, data: { status: 'SUSPENDED' } });
    expect((await issueGrant()).status).toBe(403);
    await database.organizationMembership.update({ where: { id: 'x-b' }, data: { status: 'ACTIVE' } });
    await database.tenantResource.delete({ where: { organizationId_id: { organizationId: 'org-a', id: 'shared' } } });
    expect((await issueGrant()).status).toBe(403);
    expect(policy().fixtures.issuedGrants).toHaveLength(0);
  });

  test('enforces effective dates, the authorization horizon, and overlapping periods', async () => {
    const fixtures = policy().fixtures;
    const starts = fixtures.now + 10;
    const ends = starts + 10;
    expect((await issueGrant({ starts: fixtures.now - 1 })).status).toBe(403);
    expect((await issueGrant({ starts, ends: starts })).status).toBe(403);
    expect((await issueGrant({ ends: fixtures.grantMandate.ends + 1 })).status).toBe(403);
    expect((await issueGrant({ starts, ends })).status).toBe(201);
    expect((await issueGrant({ starts, ends })).status).toBe(403);
    expect((await grantedRead()).status).toBe(404);
    fixtures.now = starts;
    expect((await grantedRead()).status).toBe(200);
    fixtures.now = ends;
    expect((await grantedRead()).status).toBe(404);
  });

  test('affiliation termination stops issuance and use of issued affiliation-dependent grants', async () => {
    expect((await issueGrant()).status).toBe(201);
    policy().fixtures.affiliationActive = false;
    expect((await grantedRead()).status).toBe(404);
    expect((await issueGrant({ starts: policy().fixtures.now + 100, ends: policy().fixtures.now + 200 })).status).toBe(403);
  });

  test('issuer membership revocation stops new use of an issued grant', async () => {
    expect((await issueGrant()).status).toBe(201);
    await instance().database.organizationMembership.update({ where: { id: 'admin-a' }, data: { status: 'REVOKED' } });
    expect((await grantedRead()).status).toBe(404);
  });
});

describe('Structural hierarchy moves', () => {
  const move = (unit: string, parent: string, user: 'admin' | 'y' = 'admin', organization = 'org-a') =>
    call('/v03/units/' + unit + '/move', { method: 'POST', user, organization, body: { parent } });

  test('a department move closes the old edge and opens exactly one same-owner edge at the cutoff', async () => {
    const fixtures = policy().fixtures;
    const now = fixtures.now;
    const before = fixtures.parents.find(({ unit, owner }) => unit === 'dept-a' && owner === 'org-a')!;
    const unrelated = fixtures.parents.filter(({ unit }) => unit !== 'dept-a').map((edge) => ({ ...edge }));
    expect(await move('dept-a', 'faculty-b')).toEqual({
      status: 200, data: { id: 'dept-a', parent: 'faculty-b', effectiveAt: now },
    });
    expect(before).toMatchObject({ owner: 'org-a', parent: 'faculty-a', ends: now });
    expect(fixtures.parents.filter(({ unit, starts, ends }) =>
      unit === 'dept-a' && starts <= now && (ends === undefined || now < ends))).toEqual([
      { owner: 'org-a', unit: 'dept-a', parent: 'faculty-b', starts: now },
    ]);
    expect(fixtures.parents.filter(({ unit }) => unit !== 'dept-a')).toEqual(unrelated);
    expect(fixtures.units.find(({ id }) => id === 'dept-a')?.owner).toBe('org-a');
    expect(policy().audit.at(-1)).toMatchObject({
      action: 'MOVE_UNIT', membershipId: 'admin-a', target: 'dept-a', outcome: 'allow',
      move: { from: 'faculty-a', to: 'faculty-b', closedDelegations: [] },
    });
  });

  test.each([
    ['a foreign parent', 'dept-a', 'foreign-faculty', 404],
    ['a mismatched parent type', 'dept-a', 'campus-a', 403],
    ['a self-parent edge', 'faculty-a', 'faculty-a', 403],
    ['a descendant parent', 'faculty-a', 'faculty-nested', 403],
    ['the existing parent', 'dept-a', 'faculty-a', 403],
    ['an unauthorized unit', 'dept-b', 'faculty-a', 403],
    ['a root move', 'campus-a', 'faculty-a', 403],
  ])('rejects %s without changing structure', async (_name, unit, parent, status) => {
    const before = policy().fixtures.parents.map((edge) => ({ ...edge }));
    expect((await move(unit, parent)).status).toBe(status);
    expect(policy().fixtures.parents).toEqual(before);
    expect(policy().audit.at(-1)).toMatchObject({ action: 'MOVE_UNIT', outcome: 'deny', target: unit });
  });

  test('a faculty move closes affected descendant delegation without transferring pending authority', async () => {
    const fixtures = policy().fixtures;
    expect((await issue()).status).toBe(201);
    const pending = fixtures.leaves.find(({ id }) => id === 'own')!;
    expect(pending.approved).toBe(false);
    expect((await move('faculty-a', 'faculty-b')).status).toBe(200);
    expect(fixtures.parents.find(({ unit, ends }) => unit === 'dept-a' && ends === undefined)?.parent).toBe('faculty-a');
    expect(fixtures.delegations[0]).toMatchObject({ recipient: 'y-a', unit: 'dept-a', revoked: fixtures.now });
    expect(policy().audit.at(-1)).toMatchObject({ move: { closedDelegations: ['delegation-1'] } });
    expect((await approve('own')).status).toBe(403);
    expect((await approve('own', 'admin')).status).toBe(403);
    expect(await call('/v03/leave/own')).toEqual({ status: 200, data: { id: 'own', approved: false } });
    expect((await issue()).status).toBe(201);
    expect((await approve('own')).status).toBe(200);
    expect(policy().audit.at(-1)).toMatchObject({ authority: 'delegation-2', outcome: 'allow' });
  });

  test('moving a department back does not revive old authority or erase a completed approval', async () => {
    const fixtures = policy().fixtures;
    expect((await issue()).status).toBe(201);
    expect((await approve('own')).status).toBe(200);
    expect((await move('dept-a', 'faculty-b')).status).toBe(200);
    fixtures.now += 1;
    expect((await move('dept-a', 'faculty-a')).status).toBe(200);
    expect(fixtures.parents.filter(({ unit }) => unit === 'dept-a')).toHaveLength(3);
    expect(await call('/v03/leave/own')).toEqual({ status: 200, data: { id: 'own', approved: true } });
    expect(policy().audit).toContainEqual(expect.objectContaining({
      target: 'own', action: 'APPROVE_LEAVE', authority: 'delegation-1', outcome: 'allow',
    }));
    expect(fixtures.delegations[0]?.revoked).toBe(fixtures.now - 1);
  });

  test('title, delegated leave approval, and authority in a different membership cannot move units', async () => {
    expect((await issue()).status).toBe(201);
    expect((await move('dept-a', 'faculty-b', 'y')).status).toBe(403);
    expect((await move('dept-a', 'faculty-b', 'admin', 'org-b')).status).toBe(403);
    expect((await approve('own')).status).toBe(200);
  });
});
