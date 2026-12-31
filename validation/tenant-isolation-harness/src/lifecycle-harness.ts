import { ForbiddenException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { organizationScope, type OrganizationContext } from './context.js';
import type { Database } from './database.js';
import type { Prisma } from './generated/prisma/client.js';

type Authority = {
  id: string; owner: string; resource: string; organization: string; membership: string; actor: string;
  status: 'active' | 'suspended' | 'revoked'; generation: number;
};
type SubjectEpochs = {
  membership_epoch: number; organization_epoch: number; owner_epoch: number;
};
type Binding = SubjectEpochs & { authority: string; generation: number };
type Job = Binding & { id: string; owner: string; state: 'pending' | 'blocked' | 'completed' };
type Link = Binding & { expires: number };

function sameBinding(left: Binding, right: Binding) {
  return left.authority === right.authority && left.generation === right.generation &&
    left.membership_epoch === right.membership_epoch && left.organization_epoch === right.organization_epoch &&
    left.owner_epoch === right.owner_epoch;
}

export class LifecycleHarness {
  private readonly cache = new Map<string, { content: string; expires: number }>();
  private readonly links = new Map<string, Link>();
  now = Date.parse('2030-07-02T09:00:00Z');

  constructor(private readonly db: Database) {}

  private async authority(tx: Prisma.TransactionClient, id: string) {
    const [scope] = await tx.$queryRaw<Authority[]>`SELECT * FROM v06.authority WHERE id = ${id} FOR UPDATE`;
    return scope;
  }

  private async activeMembership(tx: Prisma.TransactionClient, actor: string, membership: string, organization: string,
    requireRead = false, owner = organization) {
    const [active] = await tx.$queryRaw<SubjectEpochs[]>`
      SELECT m.lifecycle_epoch AS membership_epoch, o.lifecycle_epoch AS organization_epoch,
             owned.lifecycle_epoch AS owner_epoch
      FROM organization_memberships m
      JOIN organizations o ON o.id = m.organization_id
      JOIN users u ON u.id = m.user_id
      JOIN organizations owned ON owned.id = ${owner}
      WHERE m.id = ${membership} AND o.id = ${organization} AND u.id = ${actor}
        AND m.status = 'ACTIVE' AND o.status = 'ACTIVE' AND owned.status = 'ACTIVE' AND u.status = 'ACTIVE'
        AND (NOT ${requireRead} OR 'READ' = ANY(m.permissions))
      FOR SHARE OF m, o, u, owned
    `;
    return active;
  }

  private async activeScope(tx: Prisma.TransactionClient, id: string, context?: OrganizationContext) {
    const scope = await this.authority(tx, id);
    if (!scope || scope.status !== 'active' ||
        (context && (context.userId !== scope.actor || context.membershipId !== scope.membership ||
          organizationScope(context).organizationId !== scope.organization))) return undefined;
    const epochs = await this.activeMembership(tx, scope.actor, scope.membership, scope.organization, true, scope.owner);
    if (!epochs) return undefined;
    return { scope, binding: { authority: id, generation: scope.generation, ...epochs } };
  }

  private async current(tx: Prisma.TransactionClient, binding: Binding, context?: OrganizationContext) {
    const active = await this.activeScope(tx, binding.authority, context);
    return active && sameBinding(active.binding, binding) ? active.scope : undefined;
  }

  private record(tx: Prisma.TransactionClient, event: string, scope: Authority, subject: string, actor = scope.actor) {
    return tx.$executeRaw`
      INSERT INTO v06.audit (event, owner, authority, subject, actor)
      VALUES (${event}, ${scope.owner}, ${scope.id}, ${subject}, ${actor})
    `;
  }

  async bind(context: OrganizationContext, id: string): Promise<Binding> {
    return this.db.$transaction(async (tx) => {
      const active = await this.activeScope(tx, id, context);
      if (!active) throw new ForbiddenException('Authority unavailable');
      return active.binding;
    });
  }

  async setStatus(context: OrganizationContext, id: string, status: Authority['status'], reviewed = false) {
    const organization = organizationScope(context).organizationId;
    return this.db.$transaction(async (tx) => {
      const scope = await this.authority(tx, id);
      if (!scope || scope.owner !== organization || context.membershipId !== 'admin-a' ||
          !(await this.activeMembership(tx, context.userId, context.membershipId, organization)) ||
          scope.status === 'revoked' || scope.status === status ||
          (status === 'active' && (scope.status !== 'suspended' || !reviewed ||
            !(await this.activeMembership(tx, scope.actor, scope.membership, scope.organization, true, scope.owner))))) {
        throw new ForbiddenException('Lifecycle transition unavailable');
      }
      await tx.$executeRaw`UPDATE v06.authority SET status = ${status}, generation = generation + 1 WHERE id = ${id}`;
      await this.record(tx, status, scope, id, context.userId);
    });
  }

  private async content(tx: Prisma.TransactionClient, scope: Authority) {
    const [row] = await tx.$queryRaw<{ content: string }[]>`
      SELECT content FROM v06.documents WHERE owner = ${scope.owner} AND id = ${scope.resource}
    `;
    if (!row) throw new ForbiddenException('Resource unavailable');
    return row.content;
  }

  async cachedRead(context: OrganizationContext, binding: Binding) {
    return this.db.$transaction(async (tx) => {
      const scope = await this.current(tx, binding, context);
      if (!scope) throw new ForbiddenException('Authority unavailable');
      const key = [scope.id, binding.generation, binding.membership_epoch, binding.organization_epoch, binding.owner_epoch].join(':');
      const cached = this.cache.get(key);
      if (cached && this.now < cached.expires) return { content: cached.content, hit: true };
      const content = await this.content(tx, scope);
      this.cache.set(key, { content, expires: this.now + 60000 });
      return { content, hit: false };
    });
  }

  async issueLink(context: OrganizationContext, binding: Binding) {
    return this.db.$transaction(async (tx) => {
      if (!(await this.current(tx, binding, context))) throw new ForbiddenException('Authority unavailable');
      const handle = randomUUID();
      this.links.set(handle, { ...binding, expires: this.now + 60000 });
      return handle;
    });
  }

  async download(context: OrganizationContext, handle: string) {
    const link = this.links.get(handle);
    if (!link || this.now >= link.expires) throw new ForbiddenException('File unavailable');
    return this.db.$transaction(async (tx) => {
      const scope = await this.current(tx, link, context);
      if (!scope || this.now >= link.expires) throw new ForbiddenException('File unavailable');
      return this.content(tx, scope);
    });
  }

  async enqueue(context: OrganizationContext, binding: Binding, id: string) {
    return this.db.$transaction(async (tx) => {
      const scope = await this.current(tx, binding, context);
      if (!scope) throw new ForbiddenException('Authority unavailable');
      const inserted = await tx.$executeRaw`
        INSERT INTO v06.jobs (id, authority, owner, generation, membership_epoch, organization_epoch, owner_epoch)
        VALUES (${id}, ${scope.id}, ${scope.owner}, ${scope.generation},
                ${binding.membership_epoch}, ${binding.organization_epoch}, ${binding.owner_epoch})
        ON CONFLICT (id) DO NOTHING
      `;
      if (!inserted) {
        const [existing] = await tx.$queryRaw<Job[]>`SELECT * FROM v06.jobs WHERE id = ${id}`;
        if (!existing || !sameBinding(existing, binding)) throw new ForbiddenException('Job unavailable');
      } else {
        await this.record(tx, 'queued', scope, id);
      }
      return inserted === 1;
    });
  }

  async run(id: string, beforeEffect?: () => Promise<void>) {
    const [intent] = await this.db.$queryRaw<Job[]>`SELECT * FROM v06.jobs WHERE id = ${id}`;
    if (!intent) return 'missing';
    if (intent.state !== 'pending') return intent.state;
    // A test hook represents work prepared outside the final effect transaction.
    await beforeEffect?.();
    return this.db.$transaction(async (tx) => {
      const scope = await this.authority(tx, intent.authority);
      const [job] = await tx.$queryRaw<Job[]>`SELECT * FROM v06.jobs WHERE id = ${id} FOR UPDATE`;
      if (!job || !scope) return 'missing';
      if (job.state !== 'pending') return job.state;
      if (job.owner !== scope.owner || !(await this.current(tx, job))) {
        await tx.$executeRaw`UPDATE v06.jobs SET state = 'blocked' WHERE id = ${id}`;
        await this.record(tx, 'blocked', scope, id);
        return 'blocked';
      }
      await tx.$executeRaw`INSERT INTO v06.effects (job, owner) VALUES (${id}, ${scope.owner})`;
      await tx.$executeRaw`UPDATE v06.jobs SET state = 'completed' WHERE id = ${id}`;
      await this.record(tx, 'completed', scope, id);
      return 'completed';
    });
  }
}
