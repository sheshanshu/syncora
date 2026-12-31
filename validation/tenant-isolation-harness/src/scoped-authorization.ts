import {
  Body, Controller, ForbiddenException, Get, HttpCode, Injectable, NotFoundException,
  Param, Post, Req, UseGuards,
} from '@nestjs/common';
import { IsIn, IsInt, IsString, Length } from 'class-validator';
import {
  OrganizationGuard, TestAuthenticationGuard, organizationScope,
  type HarnessRequest, type OrganizationContext,
} from './context.js';
import { context } from './controllers.js';
import { Database } from './database.js';
import { scopedFixtures, type ComplianceGrant, type ParentAssignment } from './scoped-authorization-fixtures.js';

class DelegationInput {
  @IsString()
  @Length(1, 48)
  recipient!: string;

  @IsString()
  @Length(1, 48)
  unit!: string;

  @IsIn(['APPROVE_LEAVE'])
  action!: 'APPROVE_LEAVE';

  @IsInt()
  starts!: number;

  @IsInt()
  ends!: number;
}

class ComplianceGrantInput {
  @IsString()
  @Length(1, 48)
  recipientOrganization!: string;

  @IsString()
  @Length(1, 48)
  recipient!: string;

  @IsString()
  @Length(1, 48)
  resourceId!: string;

  @IsString()
  @Length(1, 80)
  purpose!: string;

  @IsIn(['READ_COMPLIANCE'])
  action!: 'READ_COMPLIANCE';

  @IsInt()
  starts!: number;

  @IsInt()
  ends!: number;
}

class UnitMoveInput {
  @IsString()
  @Length(1, 48)
  parent!: string;
}

type AuditEvent = {
  id: number; at: number; userId: string; membershipId: string; organizationId: string;
  action: string; target: string; outcome: 'allow' | 'deny'; authority?: string; purpose?: string;
  mandate?: string;
  move?: { from: string; to: string; closedDelegations: string[] };
};

function subtree(root: string, parents: ParentAssignment[]) {
  const descendants = new Set([root]);
  for (const unit of descendants) {
    for (const edge of parents) {
      if (edge.parent === unit) descendants.add(edge.unit);
    }
  }
  return descendants;
}

@Injectable()
export class ScopedAuthorization {
  fixtures = scopedFixtures();
  readonly audit: AuditEvent[] = [];

  constructor(private readonly db: Database) {}

  reset() {
    this.fixtures = scopedFixtures();
    this.audit.length = 0;
  }

  private record(actor: OrganizationContext, action: string, target: string, outcome: AuditEvent['outcome'],
    authority?: string, purpose?: string, details?: Pick<AuditEvent, 'move' | 'mandate'>) {
    this.audit.push({
      id: this.audit.length + 1, at: this.fixtures.now, userId: actor.userId,
      membershipId: actor.membershipId, organizationId: actor.organizationId,
      action, target, outcome, authority, purpose, ...details,
    });
  }

  private deny(actor: OrganizationContext, action: string, target: string, conceal = false) {
    this.record(actor, action, target, 'deny');
    if (conceal) throw new NotFoundException('Resource not found');
    throw new ForbiddenException('Action not permitted');
  }

  private active(window: { starts: number; ends: number; revoked?: number }) {
    const { now } = this.fixtures;
    return window.starts <= now && now < window.ends && (window.revoked === undefined || now < window.revoked);
  }

  private isAdministrator(actor: OrganizationContext) {
    const source = this.fixtures.administrator;
    return actor.organizationId === source.organizationId && actor.membershipId === source.membershipId &&
      this.fixtures.roles.get(actor.membershipId) === 'INSTITUTION_ADMIN' && this.fixtures.now < source.ends;
  }

  private async activeMember(organizationId: string, membershipId: string) {
    return this.db.organizationMembership.findFirst({
      where: {
        organizationId, id: membershipId, status: 'ACTIVE', user: { status: 'ACTIVE' },
        organization: { status: 'ACTIVE' },
      },
      select: { id: true },
    });
  }

  async issueCompliance(actor: OrganizationContext, input: ComplianceGrantInput) {
    const { organizationId } = organizationScope(actor);
    const { grantMandate, issuedGrants, now, affiliationActive } = this.fixtures;
    const action = 'ISSUE_COMPLIANCE_GRANT';
    if (!this.isAdministrator(actor) || actor.membershipId !== grantMandate.issuer ||
        organizationId !== grantMandate.owner || !affiliationActive ||
        input.recipientOrganization !== grantMandate.recipientOrganization ||
        input.recipient !== grantMandate.recipient || input.resourceId !== grantMandate.resourceId ||
        input.purpose !== grantMandate.purpose || input.starts < now ||
        input.ends <= input.starts || input.ends > grantMandate.ends) {
      return this.deny(actor, action, input.resourceId);
    }
    const [recipient, ownedRecord] = await Promise.all([
      this.activeMember(input.recipientOrganization, input.recipient),
      this.db.tenantResource.findUnique({
        where: { organizationId_id: { organizationId, id: input.resourceId } },
        select: { id: true },
      }),
    ]);
    if (!recipient || !ownedRecord || issuedGrants.some((grant) =>
      grant.owner === organizationId && grant.recipient === input.recipient &&
      grant.resourceId === input.resourceId && grant.starts < input.ends && input.starts < grant.ends)) {
      return this.deny(actor, action, input.resourceId);
    }
    const id = 'issued-compliance-' + (issuedGrants.length + 1);
    issuedGrants.push({
      id, owner: organizationId, issuer: actor.membershipId, recipient: input.recipient,
      recipientOrganization: input.recipientOrganization, resourceId: input.resourceId,
      purpose: input.purpose, starts: input.starts, ends: input.ends, affiliationDependent: true,
    });
    this.record(actor, action, input.resourceId, 'allow', id, input.purpose, { mandate: grantMandate.id });
    return { id };
  }

  moveUnit(actor: OrganizationContext, id: string, parentId: string) {
    const { organizationId } = organizationScope(actor);
    const { now, units, parents, hierarchyMandate, delegations } = this.fixtures;
    const action = 'MOVE_UNIT';
    if (!this.isAdministrator(actor) || actor.membershipId !== hierarchyMandate.actor ||
        organizationId !== hierarchyMandate.owner) return this.deny(actor, action, id);
    const unit = units.find((entry) => entry.id === id && entry.owner === organizationId);
    const parent = units.find((entry) => entry.id === parentId && entry.owner === organizationId);
    if (!unit || !parent) return this.deny(actor, action, id, true);
    const current = parents.filter((edge) => edge.owner === organizationId && edge.starts <= now &&
      (edge.ends === undefined || now < edge.ends));
    const assignments = current.filter((edge) => edge.unit === id);
    const previous = assignments[0];
    const affected = subtree(id, current);
    const validTypes = (unit.type === 'department' && parent.type === 'faculty') ||
      (unit.type === 'faculty' && (parent.type === 'faculty' || parent.type === 'campus'));
    if (!hierarchyMandate.units.has(id) || !previous || assignments.length !== 1 || previous.starts >= now ||
        previous.parent === parentId || !validTypes || affected.has(parentId)) {
      return this.deny(actor, action, id);
    }
    previous.ends = now;
    parents.push({ owner: organizationId, unit: id, parent: parentId, starts: now });
    const closed = delegations.filter((entry) => entry.organizationId === organizationId &&
      affected.has(entry.unit) && entry.ends > now && entry.revoked === undefined);
    for (const entry of closed) entry.revoked = now;
    this.record(actor, action, id, 'allow', hierarchyMandate.actor, undefined, {
      move: { from: previous.parent, to: parentId, closedDelegations: closed.map((entry) => entry.id) },
    });
    return { id, parent: parentId, effectiveAt: now };
  }

  async issue(actor: OrganizationContext, input: DelegationInput) {
    const { organizationId } = organizationScope(actor);
    const { now, administrator, delegations, roles } = this.fixtures;
    const action = 'ISSUE_DELEGATION';
    if (!this.isAdministrator(actor) || input.unit !== administrator.delegableUnit ||
        input.starts < now || input.ends <= input.starts || input.ends > administrator.ends ||
        roles.get(input.recipient) !== 'FACULTY' || !(await this.activeMember(organizationId, input.recipient))) {
      return this.deny(actor, action, input.recipient);
    }
    const id = 'delegation-' + (delegations.length + 1);
    delegations.push({
      id, organizationId, issuer: actor.membershipId, recipient: input.recipient,
      unit: input.unit, starts: input.starts, ends: input.ends,
    });
    this.record(actor, action, input.recipient, 'allow', id);
    return { id };
  }

  revoke(actor: OrganizationContext, id: string) {
    const { organizationId } = organizationScope(actor);
    const delegation = this.fixtures.delegations.find((entry) => entry.id === id &&
      entry.organizationId === organizationId && entry.issuer === actor.membershipId);
    if (!delegation || !this.isAdministrator(actor) || delegation.revoked !== undefined) {
      return this.deny(actor, 'REVOKE_DELEGATION', id);
    }
    delegation.revoked = this.fixtures.now;
    this.record(actor, 'REVOKE_DELEGATION', id, 'allow', id);
    return { id, revoked: true };
  }

  replaceAppointment(actor: OrganizationContext, id: string, unit: string) {
    organizationScope(actor);
    const { appointments, now } = this.fixtures;
    const previous = appointments.find((entry) => entry.id === id && entry.membershipId === 'y-a' &&
      entry.starts < now && (entry.ends === undefined || entry.ends > now));
    if (!this.isAdministrator(actor) || !previous || (unit !== 'dept-a' && unit !== 'dept-b')) {
      return this.deny(actor, 'REASSIGN_APPOINTMENT', id);
    }
    const successor = { ...previous, id: 'appointment-' + (appointments.length + 1), unit, starts: now };
    previous.ends = now;
    appointments.push(successor);
    this.record(actor, 'REASSIGN_APPOINTMENT', id, 'allow', successor.id);
    return { id: successor.id };
  }

  async leave(actor: OrganizationContext, id: string, action: 'READ_LEAVE' | 'APPROVE_LEAVE') {
    const { organizationId } = organizationScope(actor);
    const { leaves, delegations, administrator, roles } = this.fixtures;
    const leave = leaves.find((entry) => entry.owner === organizationId && entry.id === id);
    if (!leave) return this.deny(actor, action, id, true);
    const own = leave.applicant === actor.userId;
    if (action === 'READ_LEAVE') {
      if (!own || roles.get(actor.membershipId) !== 'FACULTY') return this.deny(actor, action, id, true);
      this.record(actor, action, id, 'allow', 'faculty-self');
      return { id, approved: leave.approved };
    }
    if (own || leave.approved) return this.deny(actor, action, id);
    if (leave.escalated && this.isAdministrator(actor)) {
      leave.approved = true;
      this.record(actor, action, id, 'allow', 'institution-admin');
      return { id, approved: true };
    }
    if (roles.get(actor.membershipId) !== 'FACULTY') return this.deny(actor, action, id);
    const delegation = delegations.find((entry) => entry.organizationId === organizationId &&
      entry.recipient === actor.membershipId && entry.unit === leave.unit &&
      entry.issuer === administrator.membershipId && this.active(entry));
    if (!delegation || leave.escalated || administrator.delegableUnit !== leave.unit ||
        roles.get(delegation.issuer) !== 'INSTITUTION_ADMIN' || this.fixtures.now >= administrator.ends ||
        !(await this.activeMember(organizationId, delegation.issuer))) {
      return this.deny(actor, action, id);
    }
    if (leave.approved || !this.active(delegation)) return this.deny(actor, action, id);
    leave.approved = true;
    this.record(actor, action, id, 'allow', delegation.id);
    return { id, approved: true };
  }

  async compliance(actor: OrganizationContext, id: string, action: 'READ_COMPLIANCE' | 'WRITE_COMPLIANCE',
    onAllow?: (grant: Readonly<ComplianceGrant>) => void) {
    const { organizationId } = organizationScope(actor);
    const { grant: preauthorized, issuedGrants, affiliationActive, grantMandate, roles } = this.fixtures;
    const grant = [preauthorized, ...issuedGrants].find((entry) => entry.recipientOrganization === organizationId &&
      entry.recipient === actor.membershipId && entry.resourceId === id && this.active(entry) &&
      (!entry.affiliationDependent || affiliationActive));
    if (!grant || roles.get(grant.issuer) !== 'INSTITUTION_ADMIN' ||
        (grant !== preauthorized && this.fixtures.now >= grantMandate.ends) ||
        !(await this.activeMember(grant.owner, grant.issuer))) {
      return this.deny(actor, action, id, true);
    }
    if (action !== 'READ_COMPLIANCE') return this.deny(actor, action, id);
    const record = await this.db.tenantResource.findUnique({
      where: { organizationId_id: { organizationId: grant.owner, id } },
      select: { id: true, name: true },
    });
    if (!record) return this.deny(actor, action, id, true);
    onAllow?.(grant);
    this.record(actor, action, id, 'allow', grant.id, grant.purpose);
    return record;
  }
}

@Controller('v03')
@UseGuards(TestAuthenticationGuard, OrganizationGuard)
export class ScopedAuthorizationController {
  constructor(private readonly policy: ScopedAuthorization) {}

  @Post('delegations')
  issue(@Req() request: HarnessRequest, @Body() input: DelegationInput) {
    return this.policy.issue(context(request), input);
  }

  @Post('compliance-grants')
  issueCompliance(@Req() request: HarnessRequest, @Body() input: ComplianceGrantInput) {
    return this.policy.issueCompliance(context(request), input);
  }

  @Post('units/:id/move')
  @HttpCode(200)
  moveUnit(@Req() request: HarnessRequest, @Param('id') id: string, @Body() input: UnitMoveInput) {
    return this.policy.moveUnit(context(request), id, input.parent);
  }

  @Post('delegations/:id/revoke')
  @HttpCode(200)
  revoke(@Req() request: HarnessRequest, @Param('id') id: string) {
    return this.policy.revoke(context(request), id);
  }

  @Post('appointments/:id/successor/:unit')
  replaceAppointment(@Req() request: HarnessRequest, @Param('id') id: string, @Param('unit') unit: string) {
    return this.policy.replaceAppointment(context(request), id, unit);
  }

  @Get('leave/:id')
  leave(@Req() request: HarnessRequest, @Param('id') id: string) {
    return this.policy.leave(context(request), id, 'READ_LEAVE');
  }

  @Post('leave/:id/approve')
  @HttpCode(200)
  approve(@Req() request: HarnessRequest, @Param('id') id: string) {
    return this.policy.leave(context(request), id, 'APPROVE_LEAVE');
  }

  @Get('compliance/:id')
  compliance(@Req() request: HarnessRequest, @Param('id') id: string) {
    return this.policy.compliance(context(request), id, 'READ_COMPLIANCE');
  }

  @Post('compliance/:id')
  write(@Req() request: HarnessRequest, @Param('id') id: string) {
    return this.policy.compliance(context(request), id, 'WRITE_COMPLIANCE');
  }
}

@Controller('v03/platform')
@UseGuards(TestAuthenticationGuard)
export class FixturePlatformController {
  constructor(private readonly policy: ScopedAuthorization) {}

  @Get('status')
  status(@Req() request: HarnessRequest) {
    if (!request.userId || request.headers['x-organization-id'] !== undefined ||
        !this.policy.fixtures.platformActors.has(request.userId)) {
      throw new ForbiddenException('Action not permitted');
    }
    return { scope: 'platform' };
  }
}
