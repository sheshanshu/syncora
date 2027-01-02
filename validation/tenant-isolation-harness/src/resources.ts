import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { organizationScope, requirePermission, type OrganizationContext } from './context.js';
import { Database } from './database.js';
import type { Prisma } from './generated/prisma/client.js';
import type { ChildInput, ListQuery, RenameBatch, ResourceInput, ResourcePatch } from './resource-input.js';

@Injectable()
export class Resources {
  constructor(private readonly db: Database) {}

  private identity(context: OrganizationContext, id: string) {
    return { organizationId_id: { ...organizationScope(context), id } };
  }

  private async visible(context: OrganizationContext, id: string, db: Prisma.TransactionClient = this.db) {
    requirePermission(context, 'READ');
    const record = await db.tenantResource.findUnique({ where: this.identity(context, id) });
    if (!record) throw new NotFoundException('Resource not found');
    return record;
  }

  async list(context: OrganizationContext, query: ListQuery) {
    requirePermission(context, 'READ');
    const scope = organizationScope(context);
    const where: Prisma.TenantResourceWhereInput = {
      ...scope,
      ...(query.childName === undefined ? {} : { children: { some: { name: query.childName } } }),
    };

    const [items, resourceCount, totals] = await this.db.$transaction([
      this.db.tenantResource.findMany({
        where,
        // Exercise Prisma's PostgreSQL join strategy with the composite parent relation.
        relationLoadStrategy: 'join',
        include: { children: { orderBy: { id: 'asc' } } },
        orderBy: { id: 'asc' },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      this.db.tenantResource.count({ where }),
      this.db.tenantResourceChild.aggregate({
        where: { ...scope, resource: { is: where } },
        _count: { _all: true },
      }),
    ], { isolationLevel: 'RepeatableRead' });
    return { items, resourceCount, childCount: totals._count._all };
  }

  async find(context: OrganizationContext, id: string) {
    return this.visible(context, id);
  }

  async create(context: OrganizationContext, input: ResourceInput) {
    requirePermission(context, 'CREATE');
    return this.db.tenantResource.create({
      data: { ...organizationScope(context), id: input.id, name: input.name, description: input.description },
    });
  }

  async update(context: OrganizationContext, id: string, input: ResourcePatch) {
    await this.visible(context, id);
    requirePermission(context, 'UPDATE');
    if (input.name === undefined && input.description === undefined) {
      throw new BadRequestException('Supply an editable field');
    }
    return this.db.tenantResource.update({
      where: this.identity(context, id),
      data: { name: input.name, description: input.description },
    });
  }

  async remove(context: OrganizationContext, id: string) {
    await this.visible(context, id);
    requirePermission(context, 'DELETE');
    await this.db.tenantResource.delete({ where: this.identity(context, id) });
  }

  async children(context: OrganizationContext, id: string) {
    await this.visible(context, id);
    return this.db.tenantResourceChild.findMany({
      where: { ...organizationScope(context), resourceId: id }, orderBy: { id: 'asc' },
    });
  }

  async child(context: OrganizationContext, id: string) {
    requirePermission(context, 'READ');
    const child = await this.db.tenantResourceChild.findUnique({
      where: this.identity(context, id),
      relationLoadStrategy: 'join',
      include: { resource: true },
    });
    if (!child) throw new NotFoundException('Resource not found');
    return child;
  }

  async createChild(context: OrganizationContext, id: string, input: ChildInput) {
    await this.visible(context, id);
    requirePermission(context, 'CREATE');
    return this.db.tenantResourceChild.create({
      data: { ...organizationScope(context), id: input.id, name: input.name, resourceId: id },
    });
  }

  async renameBatch(context: OrganizationContext, batch: RenameBatch) {
    requirePermission(context, 'UPDATE');
    return this.db.$transaction(async (transaction) => {
      const updated = [];
      for (const item of batch.items) {
        await this.visible(context, item.id, transaction);
        updated.push(await transaction.tenantResource.update({
          where: this.identity(context, item.id), data: { name: item.name },
        }));
      }
      return updated;
    });
  }
}
