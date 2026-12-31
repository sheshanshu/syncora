import { Resources } from '../src/resources.js';
import type { OrganizationContext } from '../src/context.js';
import { useHarness } from './support.js';

const { call, instance } = useHarness();
const readB = { organization: 'org-b' };
const asY = { user: 'y' as const };

describe('Read isolation', () => {
  test('reads A resources with an active A context', async () => {
    expect(await call('/resources/alpha')).toMatchObject({
      status: 200, data: { id: 'alpha', organizationId: 'org-a' },
    });
  });

  test('reads B resources with an active B context', async () => {
    expect(await call('/resources/beta', readB)).toMatchObject({
      status: 200, data: { id: 'beta', organizationId: 'org-b' },
    });
  });

  test('returns the same 404 for B-only and missing resources in A', async () => {
    const foreign = await call('/resources/beta');
    const absent = await call('/resources/absent');
    expect(foreign.status).toBe(404);
    expect(foreign).toEqual(absent);
  });

  test('requires explicit organization selection for protected lists', async () => {
    expect((await call('/resources', { organization: null })).status).toBe(400);
  });

  test('fails closed for an unknown organization', async () => {
    expect((await call('/resources', { organization: 'org-unknown' })).status).toBe(403);
  });

  test('fails closed at the repository when given no validated context', async () => {
    const repository = instance().app.get(Resources);
    const unvalidated = undefined as unknown as OrganizationContext;
    await expect(repository.find(unvalidated, 'shared')).rejects.toMatchObject({ status: 403 });
  });
});

describe('Create isolation', () => {
  test('derives ownership from validated A membership', async () => {
    const created = await call('/resources', { method: 'POST', body: { id: 'created', name: 'Fixture' } });
    expect(created).toMatchObject({ status: 201, data: { id: 'created', organizationId: 'org-a' } });
    expect(await instance().database.tenantResource.count({ where: { id: 'created' } })).toBe(1);
    expect((await call('/resources/created', readB)).status).toBe(404);
  });

  test('denies creation in B when the selected membership is read/update only', async () => {
    const rejected = await call('/resources', { ...readB, method: 'POST', body: { id: 'created', name: 'Fixture' } });
    expect(rejected.status).toBe(403);
    expect(await instance().database.tenantResource.count({ where: { id: 'created' } })).toBe(0);
  });

  test.each(['organization_id', 'organizationId'])('rejects the unrecognized ownership field %s', async (field) => {
    const rejected = await call('/resources', {
      method: 'POST', body: { id: 'created', name: 'Fixture', [field]: 'org-b' },
    });
    expect(rejected.status).toBe(400);
    expect(await instance().database.tenantResource.count({ where: { id: 'created' } })).toBe(0);
  });
});

describe('Update isolation', () => {
  test('updates a visible A resource using a membership with UPDATE', async () => {
    const changed = await call('/resources/shared', { ...asY, method: 'PATCH', body: { name: 'Updated A' } });
    expect(changed).toMatchObject({ status: 200, data: { name: 'Updated A', organizationId: 'org-a' } });
    expect((await call('/resources/shared', readB)).data).toMatchObject({ name: 'B shared ID' });
  });

  test('returns 404 for a B-only update under A and preserves B data', async () => {
    const changed = await call('/resources/beta', { ...asY, method: 'PATCH', body: { name: 'Attempted change' } });
    expect(changed.status).toBe(404);
    expect((await call('/resources/beta', readB)).data).toMatchObject({ name: 'B-only parent' });
  });

  test('rejects changing the owner of an existing record', async () => {
    const changed = await call('/resources/shared', { ...asY, method: 'PATCH', body: { organizationId: 'org-b' } });
    expect(changed.status).toBe(400);
    expect((await call('/resources/shared')).data).toMatchObject({ organizationId: 'org-a', name: 'A shared ID' });
    expect((await call('/resources/shared', readB)).data).toMatchObject({ organizationId: 'org-b', name: 'B shared ID' });
  });

  test('returns 403 for a visible record when this membership cannot update it', async () => {
    expect((await call('/resources/shared', { method: 'PATCH', body: { name: 'No permission' } })).status).toBe(403);
  });
});

describe('Delete isolation', () => {
  test('deletes only the selected-tenant row when local IDs collide', async () => {
    expect((await call('/resources/shared', { method: 'DELETE' })).status).toBe(204);
    expect((await call('/resources/shared')).status).toBe(404);
    expect((await call('/resources/shared', readB)).status).toBe(200);
    expect((await call('/children/shared-child', readB)).status).toBe(200);
  });

  test('cannot delete a B-only resource from A', async () => {
    expect((await call('/resources/beta', { method: 'DELETE' })).status).toBe(404);
    expect((await call('/resources/beta', readB)).status).toBe(200);
  });
});

describe('Nested relations', () => {
  test('lists only children of the selected organization even with a repeated parent ID', async () => {
    expect(await call('/resources/shared/children')).toMatchObject({
      status: 200, data: [expect.objectContaining({ name: 'A-only label', organizationId: 'org-a' })],
    });
  });

  test('cannot open a B-only child from A', async () => {
    expect((await call('/children/beta-child')).status).toBe(404);
  });

  test('joins an overlapping child ID to its own tenant parent', async () => {
    expect(await call('/children/shared-child')).toMatchObject({
      status: 200, data: { name: 'A-only label', resource: { organizationId: 'org-a', name: 'A shared ID' } },
    });
    expect(await call('/children/shared-child', readB)).toMatchObject({
      status: 200, data: { name: 'B-only label', resource: { organizationId: 'org-b', name: 'B shared ID' } },
    });
  });

  test('cannot use a B-only parent under an A children path', async () => {
    expect((await call('/resources/beta/children')).status).toBe(404);
    expect((await call('/resources/beta/children', { method: 'POST', body: { id: 'new-child', name: 'Fixture' } })).status).toBe(404);
    expect(await instance().database.tenantResourceChild.count({ where: { id: 'new-child' } })).toBe(0);
  });

  test('creates an A child using the selected A parent', async () => {
    expect(await call('/resources/alpha/children', { method: 'POST', body: { id: 'new-child', name: 'Fixture' } }))
      .toMatchObject({ status: 201, data: { organizationId: 'org-a', resourceId: 'alpha' } });
  });

  test('PostgreSQL rejects a cross-owner child-parent reference with the composite FK', async () => {
    await expect(instance().database.tenantResourceChild.create({
      data: { organizationId: 'org-a', id: 'rejected-child', resourceId: 'beta', name: 'Fixture' },
    })).rejects.toMatchObject({ code: 'P2003' });
    expect(await instance().database.tenantResourceChild.count({ where: { id: 'rejected-child' } })).toBe(0);
  });
});

describe('Query isolation', () => {
  test('joined resource pages never include another tenant’s children', async () => {
    expect(await call('/resources?page=2&pageSize=1')).toMatchObject({
      status: 200, data: {
        resourceCount: 2, items: [{ id: 'shared', organizationId: 'org-a', children: [{ name: 'A-only label' }] }],
      },
    });
  });

  test('relation filter cannot match another tenant’s child label', async () => {
    expect(await call('/resources?childName=B-only%20label')).toEqual({
      status: 200, data: { items: [], resourceCount: 0, childCount: 0 },
    });
    expect(await call('/resources?childName=A-only%20label')).toMatchObject({
      status: 200, data: { resourceCount: 1, childCount: 1, items: [{ organizationId: 'org-a' }] },
    });
  });

  test('pagination and resource count are scoped to A', async () => {
    expect(await call('/resources?page=1&pageSize=1')).toMatchObject({
      status: 200, data: { items: [{ id: 'alpha', organizationId: 'org-a' }], resourceCount: 2 },
    });
    expect(await call('/resources?page=3&pageSize=1')).toMatchObject({
      status: 200, data: { items: [], resourceCount: 2 },
    });
  });

  test('aggregates children within each selected tenant', async () => {
    expect((await call('/resources')).data).toMatchObject({ childCount: 1 });
    expect((await call('/resources', readB)).data).toMatchObject({ childCount: 2 });
  });
});

describe('Identifier integrity', () => {
  test('both tenants can hold and resolve the same tenant-local identifier', async () => {
    expect(await instance().database.tenantResource.count({ where: { id: 'shared' } })).toBe(2);
    expect((await call('/resources/shared')).data).toMatchObject({ name: 'A shared ID', organizationId: 'org-a' });
    expect((await call('/resources/shared', readB)).data).toMatchObject({ name: 'B shared ID', organizationId: 'org-b' });
  });

  test('rejects resources whose owning organization does not exist', async () => {
    await expect(instance().database.tenantResource.create({
      data: { organizationId: 'org-unknown', id: 'rejected', name: 'Fixture' },
    })).rejects.toMatchObject({ code: 'P2003' });
  });

  test.each([
    { organizationId: 'org-unknown', userId: 'x' },
    { organizationId: 'org-a', userId: 'unknown-user' },
  ])('rejects a membership with an unknown endpoint %j', async (endpoints) => {
    await expect(instance().database.organizationMembership.create({
      data: { id: 'invalid-member', ...endpoints },
    })).rejects.toMatchObject({ code: 'P2003' });
  });

  test('enforces membership uniqueness per organization and user', async () => {
    await expect(instance().database.organizationMembership.create({
      data: { id: 'duplicate-member', organizationId: 'org-a', userId: 'x' },
    })).rejects.toMatchObject({ code: 'P2002' });
  });

  test('uses a non-privileged role and zero RLS policies on the fixture tables', async () => {
    const [role] = await instance().database.$queryRaw<Array<{ privileged: boolean; schema_write: boolean }>>`
      SELECT (rolsuper OR rolbypassrls OR rolcreatedb OR rolcreaterole) AS privileged,
             has_schema_privilege(current_user, 'public', 'CREATE') AS schema_write
      FROM pg_roles WHERE rolname = current_user
    `;
    expect(role).toEqual({ privileged: false, schema_write: false });
    const [policy] = await instance().database.$queryRaw<Array<{ enabled: number }>>`
      SELECT COUNT(*)::int AS enabled FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public' AND c.relrowsecurity
    `;
    expect(policy).toEqual({ enabled: 0 });
  });
});

describe('Transactions', () => {
  test('commits an authorized batch using one organization across operations', async () => {
    const result = await call('/resources/rename-batch', {
      ...asY, method: 'POST', body: { items: [{ id: 'alpha', name: 'New alpha' }, { id: 'shared', name: 'New A shared' }] },
    });
    expect(result.status).toBe(200);
    expect((await call('/resources/alpha')).data).toMatchObject({ name: 'New alpha' });
    expect((await call('/resources/shared', readB)).data).toMatchObject({ name: 'B shared ID' });
  });

  test('rolls back the authorized part of a batch that includes a resource outside A', async () => {
    const result = await call('/resources/rename-batch', {
      ...asY, method: 'POST', body: { items: [{ id: 'alpha', name: 'Uncommitted A' }, { id: 'beta', name: 'Uncommitted B' }] },
    });
    expect(result.status).toBe(404);
    expect((await call('/resources/alpha')).data).toMatchObject({ name: 'A-only parent' });
    expect((await call('/resources/beta', readB)).data).toMatchObject({ name: 'B-only parent' });
  });

  test('rolls back a new parent if a later child fails composite integrity', async () => {
    const db = instance().database;
    await expect(db.$transaction(async (tx) => {
      await tx.tenantResource.create({ data: { id: 'new-parent', organizationId: 'org-a', name: 'Fixture' } });
      await tx.tenantResourceChild.create({
        data: { id: 'invalid-child', organizationId: 'org-b', resourceId: 'new-parent', name: 'Fixture' },
      });
    })).rejects.toMatchObject({ code: 'P2003' });
    expect(await db.tenantResource.count({ where: { id: 'new-parent' } })).toBe(0);
    expect(await db.tenantResourceChild.count({ where: { id: 'invalid-child' } })).toBe(0);
  });
});

describe('Failure behavior', () => {
  test('reports a sanitized conflict for integrity errors', async () => {
    expect(await call('/resources', { method: 'POST', body: { id: 'shared', name: 'Duplicate A' } })).toEqual({
      status: 409, data: { statusCode: 409, message: 'Data integrity constraint' },
    });
    expect((await call('/resources/shared', readB)).data).toMatchObject({ name: 'B shared ID' });
  });

  test('requires authentication even when a valid organization is selected', async () => {
    expect((await call('/resources', { user: null })).status).toBe(401);
  });
});
