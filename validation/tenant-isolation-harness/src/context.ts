import {
  BadRequestException, ForbiddenException, Inject, Injectable, UnauthorizedException,
  type CanActivate, type ExecutionContext,
} from '@nestjs/common';
import { Database } from './database.js';
import type { Permission } from './generated/prisma/client.js';

const verified = Symbol('verified membership context');

export type OrganizationContext = Readonly<{
  [verified]: true;
  userId: string;
  membershipId: string;
  organizationId: string;
  permissions: readonly Permission[];
}>;

export interface HarnessRequest {
  headers: Record<string, string | string[] | undefined>;
  userId?: string;
  organization?: OrganizationContext;
}

export const TEST_IDENTITIES = Symbol('test identities');

@Injectable()
export class TestAuthenticationGuard implements CanActivate {
  constructor(@Inject(TEST_IDENTITIES) private readonly identities: ReadonlyMap<string, string>) {}

  canActivate(execution: ExecutionContext): boolean {
    const request = execution.switchToHttp().getRequest<HarnessRequest>();
    const header = request.headers.authorization;
    const token = typeof header === 'string' ? /^Bearer ([A-Za-z0-9_-]+)$/.exec(header)?.[1] : undefined;
    const userId = token ? this.identities.get(token) : undefined;
    if (!userId) throw new UnauthorizedException('Test authentication required');
    request.userId = userId;
    return true;
  }
}

@Injectable()
export class OrganizationGuard implements CanActivate {
  constructor(private readonly database: Database) {}

  async canActivate(execution: ExecutionContext): Promise<boolean> {
    const request = execution.switchToHttp().getRequest<HarnessRequest>();
    const selected = request.headers['x-organization-id'];
    if (typeof selected !== 'string' || !/^[a-z][a-z0-9-]{0,47}$/.test(selected)) {
      throw new BadRequestException('Select one organization');
    }
    if (request.headers['x-membership-id'] !== undefined) {
      throw new BadRequestException('Membership is resolved by the server');
    }
    if (!request.userId) throw new UnauthorizedException('Test authentication required');
    request.organization = await resolveOrganizationContext(this.database, request.userId, selected);
    return true;
  }
}

export async function resolveOrganizationContext(database: Database, userId: string, organizationId: string) {
  const membership = await database.organizationMembership.findFirst({
    where: {
      organizationId, userId, status: 'ACTIVE',
      organization: { status: 'ACTIVE' }, user: { status: 'ACTIVE' },
    },
    select: { id: true, permissions: true, organizationId: true, userId: true },
  });
  if (!membership) throw new ForbiddenException('Organization context unavailable');
  return Object.freeze({
    [verified]: true as const,
    membershipId: membership.id,
    userId: membership.userId,
    organizationId: membership.organizationId,
    permissions: Object.freeze([...membership.permissions]),
  });
}

export function organizationScope(context: OrganizationContext | undefined) {
  if (!context?.[verified] || !context.organizationId) {
    throw new ForbiddenException('Validated organization context required');
  }
  return { organizationId: context.organizationId };
}

export function requirePermission(context: OrganizationContext, action: Permission) {
  organizationScope(context);
  if (!context.permissions.includes(action)) throw new ForbiddenException('Action not permitted');
}
