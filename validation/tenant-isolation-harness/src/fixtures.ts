import { Database } from './database.js';
import type { Prisma } from './generated/prisma/client.js';

export const identities = ['x', 'y', 'operator', 'admin', 'student'] as const;
export type Identity = typeof identities[number];

async function clean(tx: Prisma.TransactionClient) {
  // Only called after the dedicated database marker and role have been checked.
  await tx.tenantResourceChild.deleteMany();
  await tx.tenantResource.deleteMany();
  await tx.organizationMembership.deleteMany();
  await tx.user.deleteMany();
  await tx.organization.deleteMany();
}

export async function resetFixtures(db: Database) {
  await db.verifyTarget();
  await db.$transaction(clean);
}

export async function seedFixtures(db: Database) {
  await db.verifyTarget();
  await db.$transaction(async (tx) => {
    await clean(tx);
    await tx.organization.createMany({ data: [
      { id: 'org-a', name: 'Fixture organization A' },
      { id: 'org-b', name: 'Fixture organization B' },
      { id: 'org-c', name: 'Fixture organization C' },
    ] });
    await tx.user.createMany({
      data: identities.map((id) => ({ id, email: id + '@fixture.invalid' })),
    });
    await tx.organizationMembership.createMany({ data: [
      { id: 'x-a', userId: 'x', organizationId: 'org-a', permissions: ['READ', 'CREATE', 'DELETE'] },
      { id: 'x-b', userId: 'x', organizationId: 'org-b', permissions: ['READ', 'UPDATE'] },
      { id: 'x-c', userId: 'x', organizationId: 'org-c', status: 'SUSPENDED', permissions: ['READ'] },
      { id: 'y-a', userId: 'y', organizationId: 'org-a', permissions: ['READ', 'UPDATE'] },
      { id: 'admin-a', userId: 'admin', organizationId: 'org-a' },
      { id: 'admin-b', userId: 'admin', organizationId: 'org-b' },
      { id: 'student-a', userId: 'student', organizationId: 'org-a' },
      // The global operator intentionally has no institutional membership.
    ] });
    await tx.tenantResource.createMany({ data: [
      { organizationId: 'org-a', id: 'alpha', name: 'A-only parent' },
      { organizationId: 'org-a', id: 'shared', name: 'A shared ID' },
      { organizationId: 'org-b', id: 'beta', name: 'B-only parent' },
      { organizationId: 'org-b', id: 'shared', name: 'B shared ID' },
      { organizationId: 'org-c', id: 'gamma', name: 'C-only parent' },
    ] });
    await tx.tenantResourceChild.createMany({ data: [
      { organizationId: 'org-a', id: 'shared-child', resourceId: 'shared', name: 'A-only label' },
      { organizationId: 'org-b', id: 'shared-child', resourceId: 'shared', name: 'B-only label' },
      { organizationId: 'org-b', id: 'beta-child', resourceId: 'beta', name: 'B-only child' },
    ] });
  });
}
