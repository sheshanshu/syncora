import {
  Body, Controller, Delete, ForbiddenException, Get, HttpCode, Param, Patch, Post, Query, Req, UseGuards,
} from '@nestjs/common';
import { OrganizationGuard, TestAuthenticationGuard, type HarnessRequest, type OrganizationContext } from './context.js';
import { Database } from './database.js';
import { ChildInput, ListQuery, RenameBatch, ResourceInput, ResourcePatch } from './resource-input.js';
import { Resources } from './resources.js';

export function context(request: HarnessRequest): OrganizationContext {
  if (!request.organization) throw new ForbiddenException('Validated organization context required');
  return request.organization;
}

@Controller()
export class HealthController {
  @Get('health')
  health() {
    return { status: 'ok' };
  }
}

@Controller('test')
@UseGuards(TestAuthenticationGuard)
export class TestController {
  constructor(private readonly database: Database) {}

  @Get('me')
  me(@Req() request: HarnessRequest) {
    return { userId: request.userId };
  }

  @Get('memberships')
  memberships(@Req() request: HarnessRequest) {
    if (!request.userId) throw new Error('The authentication guard must attach a user');
    return this.database.organizationMembership.findMany({
      where: { userId: request.userId }, orderBy: { organizationId: 'asc' },
      select: { id: true, organizationId: true, status: true, permissions: true },
    });
  }

  @Get('context')
  @UseGuards(OrganizationGuard)
  currentContext(@Req() request: HarnessRequest) {
    const { organizationId, membershipId, permissions } = context(request);
    return { organizationId, membershipId, permissions };
  }
}

@Controller('resources')
@UseGuards(TestAuthenticationGuard, OrganizationGuard)
export class ResourceController {
  constructor(private readonly resources: Resources) {}

  @Get()
  list(@Req() request: HarnessRequest, @Query() query: ListQuery) {
    return this.resources.list(context(request), query);
  }

  @Post()
  create(@Req() request: HarnessRequest, @Body() input: ResourceInput) {
    return this.resources.create(context(request), input);
  }

  @Post('rename-batch')
  @HttpCode(200)
  renameBatch(@Req() request: HarnessRequest, @Body() input: RenameBatch) {
    return this.resources.renameBatch(context(request), input);
  }

  @Get(':id')
  find(@Req() request: HarnessRequest, @Param('id') id: string) {
    return this.resources.find(context(request), id);
  }

  @Patch(':id')
  update(@Req() request: HarnessRequest, @Param('id') id: string, @Body() input: ResourcePatch) {
    return this.resources.update(context(request), id, input);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Req() request: HarnessRequest, @Param('id') id: string) {
    return this.resources.remove(context(request), id);
  }

  @Get(':id/children')
  children(@Req() request: HarnessRequest, @Param('id') id: string) {
    return this.resources.children(context(request), id);
  }

  @Post(':id/children')
  createChild(@Req() request: HarnessRequest, @Param('id') id: string, @Body() input: ChildInput) {
    return this.resources.createChild(context(request), id, input);
  }
}

@Controller('children')
@UseGuards(TestAuthenticationGuard, OrganizationGuard)
export class ChildController {
  constructor(private readonly resources: Resources) {}

  @Get(':id')
  child(@Req() request: HarnessRequest, @Param('id') id: string) {
    return this.resources.child(context(request), id);
  }
}
