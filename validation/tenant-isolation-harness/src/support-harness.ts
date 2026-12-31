import { randomUUID } from 'node:crypto';
import {
  Body, Controller, ForbiddenException, Get, HttpCode, Injectable, NotFoundException,
  Param, Post, Req, Res, UseGuards,
} from '@nestjs/common';
import { ArrayMaxSize, ArrayMinSize, IsArray, Matches } from 'class-validator';
import {
  OrganizationGuard, TestAuthenticationGuard, organizationScope, requirePermission,
  type HarnessRequest, type OrganizationContext,
} from './context.js';
import { context } from './controllers.js';
import { Database } from './database.js';
import { ScopedAuthorization } from './scoped-authorization.js';

const fixtureTime = Date.parse('2030-07-02T09:00:00Z');
const platformActors = new Set(['operator', 'admin']);
const approvalAuthority = { organizationId: 'org-a', membershipId: 'admin-a' };

type Case = {
  id: string; owner: string; assignee: string; resourceId: string; purpose: string;
  starts: number; ends: number; status: 'pending' | 'approved' | 'closed' | 'revoked';
  approvedBy?: string;
};
type Authority = { id: string; purpose: string; owner: string };
type Event = Readonly<{
  channel: 'institution' | 'platform'; correlation: string; at: number; actor: string;
  organization?: string; membership?: string; authority?: string; purpose?: string;
  action: string; outcome: 'allow' | 'deny';
}>;
type HeaderResponse = { setHeader(name: string, value: string): void };

class BatchInput {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(12)
  @Matches(/^[a-z][a-z0-9-]{0,47}$/, { each: true })
  ids!: string[];
}

function correlation(response: HeaderResponse) {
  const id = randomUUID();
  response.setHeader('X-Correlation-Id', id);
  return id;
}

function concealed(): never {
  throw new NotFoundException('Resource not found');
}

@Injectable()
export class SupportHarness {
  private readonly audit: Event[] = [];
  private supportCase!: Case;
  now = fixtureTime;

  constructor(private readonly db: Database, private readonly scoped: ScopedAuthorization) {
    this.reset();
  }

  reset() {
    this.now = fixtureTime;
    this.audit.length = 0;
    this.supportCase = {
      id: 'case-alpha', owner: 'org-a', assignee: 'operator', resourceId: 'alpha',
      purpose: 'fixture-incident', starts: fixtureTime, ends: fixtureTime + 3600000, status: 'pending',
    };
  }

  private record(event: Omit<Event, 'at'>) {
    this.audit.push(Object.freeze({ ...event, at: this.now }));
  }

  private tenantEvent(actor: OrganizationContext, correlation: string, action: string,
    outcome: Event['outcome'], authority?: Authority) {
    this.record({
      channel: 'institution', actor: actor.userId, membership: actor.membershipId,
      organization: actor.organizationId, correlation, action, outcome,
      authority: authority?.id, purpose: authority?.purpose,
    });
  }

  private platformEvent(actor: string, correlation: string, action: string,
    outcome: Event['outcome'], authority?: Authority) {
    this.record({
      channel: 'platform', actor, correlation, action, outcome,
      organization: authority?.owner, authority: authority?.id, purpose: authority?.purpose,
    });
  }

  private canApprove(actor: OrganizationContext) {
    return actor.organizationId === approvalAuthority.organizationId &&
      actor.membershipId === approvalAuthority.membershipId;
  }

  async bulk(actor: OrganizationContext, ids: string[], requestId: string) {
    try {
      requirePermission(actor, 'READ');
      const rows = await this.db.tenantResource.findMany({
        where: { ...organizationScope(actor), id: { in: ids } },
        orderBy: { id: 'asc' },
        select: { id: true, name: true },
      });
      this.tenantEvent(actor, requestId, 'BULK_READ', 'allow');
      return { items: rows, count: rows.length };
    } catch (error) {
      this.tenantEvent(actor, requestId, 'BULK_READ', 'deny');
      throw error;
    }
  }

  async compliance(actor: OrganizationContext, id: string, requestId: string) {
    try {
      return await this.scoped.compliance(actor, id, 'READ_COMPLIANCE', (grant) => {
        this.tenantEvent(actor, requestId, 'COMPLIANCE_READ', 'allow', grant);
        this.record({
          channel: 'institution', actor: actor.userId, organization: grant.owner, correlation: requestId,
          action: 'COMPLIANCE_READ', outcome: 'allow', authority: grant.id, purpose: grant.purpose,
        });
      });
    } catch (error) {
      this.tenantEvent(actor, requestId, 'COMPLIANCE_READ', 'deny');
      throw error;
    }
  }

  changeApproval(actor: OrganizationContext, id: string, action: 'approve' | 'revoke', requestId: string) {
    const scope = organizationScope(actor);
    const incident = this.supportCase;
    const event = action === 'approve' ? 'SUPPORT_APPROVE' : 'SUPPORT_REVOKE';
    if (!this.canApprove(actor) || incident.owner !== scope.organizationId || incident.id !== id) {
      this.tenantEvent(actor, requestId, event, 'deny');
      return concealed();
    }
    if (this.now >= incident.ends ||
        incident.status !== (action === 'approve' ? 'pending' : 'approved')) {
      this.tenantEvent(actor, requestId, event, 'deny');
      throw new ForbiddenException('Action not permitted');
    }
    incident.status = action === 'approve' ? 'approved' : 'revoked';
    if (action === 'approve') incident.approvedBy = actor.membershipId;
    this.tenantEvent(actor, requestId, event, 'allow', incident);
    return { id, status: incident.status };
  }

  private permittedCase(request: HarnessRequest, id: string, owner: string) {
    const incident = this.supportCase;
    if (!request.userId || !platformActors.has(request.userId) || request.userId !== incident.assignee ||
        request.headers['x-organization-id'] !== undefined || request.headers['x-membership-id'] !== undefined ||
        request.headers['x-support-purpose'] !== incident.purpose ||
        id !== incident.id || owner !== incident.owner || incident.status !== 'approved' ||
        this.now < incident.starts || this.now >= incident.ends ||
        incident.approvedBy !== approvalAuthority.membershipId) return undefined;
    return incident;
  }

  async supportRead(request: HarnessRequest, id: string, owner: string, resourceId: string, requestId: string) {
    const actor = request.userId!;
    const incident = this.permittedCase(request, id, owner);
    if (!incident || incident.resourceId !== resourceId) {
      this.platformEvent(actor, requestId, 'SUPPORT_READ', 'deny');
      return concealed();
    }
    const [approval, record] = await Promise.all([
      this.db.organizationMembership.findFirst({
        where: {
          id: incident.approvedBy, organizationId: incident.owner, status: 'ACTIVE',
          user: { status: 'ACTIVE' }, organization: { status: 'ACTIVE' },
        },
        select: { id: true },
      }),
      this.db.tenantResource.findUnique({
        where: { organizationId_id: { organizationId: incident.owner, id: incident.resourceId } },
        select: { id: true, name: true },
      }),
    ]);
    if (!approval || !record || !this.permittedCase(request, id, owner)) {
      this.platformEvent(actor, requestId, 'SUPPORT_READ', 'deny');
      return concealed();
    }
    this.platformEvent(actor, requestId, 'SUPPORT_READ', 'allow', incident);
    this.record({
      channel: 'institution', actor, organization: incident.owner, correlation: requestId,
      action: 'SUPPORT_READ', outcome: 'allow', authority: incident.id, purpose: incident.purpose,
    });
    return record;
  }

  close(request: HarnessRequest, id: string, owner: string, requestId: string) {
    const actor = request.userId!;
    const incident = this.permittedCase(request, id, owner);
    if (!incident) {
      this.platformEvent(actor, requestId, 'SUPPORT_CLOSE', 'deny');
      return concealed();
    }
    incident.status = 'closed';
    this.platformEvent(actor, requestId, 'SUPPORT_CLOSE', 'allow', incident);
    this.record({
      channel: 'institution', actor, organization: incident.owner, correlation: requestId,
      action: 'SUPPORT_CLOSE', outcome: 'allow', authority: incident.id, purpose: incident.purpose,
    });
    return { id, status: incident.status };
  }

  tenantAudit(actor: OrganizationContext) {
    organizationScope(actor);
    if (!this.canApprove(actor)) throw new ForbiddenException('Action not permitted');
    return this.audit.filter((event) => event.channel === 'institution' && event.organization === actor.organizationId);
  }

  platformMetadata(request: HarnessRequest) {
    if (!request.userId || !platformActors.has(request.userId) || request.headers['x-organization-id'] !== undefined ||
        request.headers['x-membership-id'] !== undefined) {
      throw new ForbiddenException('Action not permitted');
    }
    return { scope: 'platform', status: 'ok' };
  }

  platformAudit(request: HarnessRequest) {
    this.platformMetadata(request);
    if (request.userId !== 'admin') throw new ForbiddenException('Action not permitted');
    return this.audit.filter((event) => event.channel === 'platform');
  }
}

@Controller('v05/tenant')
@UseGuards(TestAuthenticationGuard, OrganizationGuard)
export class ConcealmentController {
  constructor(private readonly support: SupportHarness) {}

  @Post('resources/bulk')
  @HttpCode(200)
  bulk(@Req() request: HarnessRequest, @Body() input: BatchInput, @Res({ passthrough: true }) response: HeaderResponse) {
    return this.support.bulk(context(request), input.ids, correlation(response));
  }

  @Get('compliance/:id')
  compliance(@Req() request: HarnessRequest, @Param('id') id: string,
    @Res({ passthrough: true }) response: HeaderResponse) {
    return this.support.compliance(context(request), id, correlation(response));
  }

  @Post('support-cases/:id/approve')
  @HttpCode(200)
  approve(@Req() request: HarnessRequest, @Param('id') id: string,
    @Res({ passthrough: true }) response: HeaderResponse) {
    return this.support.changeApproval(context(request), id, 'approve', correlation(response));
  }

  @Post('support-cases/:id/revoke')
  @HttpCode(200)
  revoke(@Req() request: HarnessRequest, @Param('id') id: string,
    @Res({ passthrough: true }) response: HeaderResponse) {
    return this.support.changeApproval(context(request), id, 'revoke', correlation(response));
  }

  @Get('audit')
  audit(@Req() request: HarnessRequest) {
    return this.support.tenantAudit(context(request));
  }
}

@Controller('v05/platform')
@UseGuards(TestAuthenticationGuard)
export class SupportPlatformController {
  constructor(private readonly support: SupportHarness) {}

  @Get('metadata')
  metadata(@Req() request: HarnessRequest) {
    return this.support.platformMetadata(request);
  }

  @Get('audit')
  audit(@Req() request: HarnessRequest) {
    return this.support.platformAudit(request);
  }

  @Get('support-cases/:id/organizations/:owner/resources/:resource')
  read(@Req() request: HarnessRequest, @Param('id') id: string, @Param('owner') owner: string,
    @Param('resource') resource: string, @Res({ passthrough: true }) response: HeaderResponse) {
    return this.support.supportRead(request, id, owner, resource, correlation(response));
  }

  @Post('support-cases/:id/organizations/:owner/close')
  @HttpCode(200)
  close(@Req() request: HarnessRequest, @Param('id') id: string, @Param('owner') owner: string,
    @Res({ passthrough: true }) response: HeaderResponse) {
    return this.support.close(request, id, owner, correlation(response));
  }
}
