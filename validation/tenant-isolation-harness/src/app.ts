import 'reflect-metadata';
import { randomBytes } from 'node:crypto';
import {
  ArgumentsHost, Catch, HttpException, Module, ValidationPipe,
  type DynamicModule, type ExceptionFilter,
} from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ChildController, HealthController, ResourceController, TestController } from './controllers.js';
import { OrganizationGuard, TEST_IDENTITIES, TestAuthenticationGuard } from './context.js';
import { Database } from './database.js';
import { identities } from './fixtures.js';
import { Prisma } from './generated/prisma/client.js';
import { Resources } from './resources.js';
import { FixturePlatformController, ScopedAuthorization, ScopedAuthorizationController } from './scoped-authorization.js';
import { ConcealmentController, SupportHarness, SupportPlatformController } from './support-harness.js';

@Catch()
class SafeExceptionFilter implements ExceptionFilter {
  catch(error: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<{
      status(code: number): { json(payload: unknown): void };
    }>();
    if (error instanceof HttpException) {
      const statusCode = error.getStatus();
      response.status(statusCode).json(error.getResponse());
      return;
    }
    const code = error instanceof Prisma.PrismaClientKnownRequestError ? error.code : undefined;
    const statusCode = code === 'P2025' ? 404 : code === 'P2002' || code === 'P2003' ? 409 : 500;
    const message = statusCode === 404 ? 'Resource not found' :
      statusCode === 409 ? 'Data integrity constraint' : 'Request could not be completed';
    response.status(statusCode).json({ statusCode, message });
  }
}

@Module({})
class TestOnlyModule {
  static forIdentities(tokens: ReadonlyMap<string, string>): DynamicModule {
    return {
      module: TestOnlyModule,
      controllers: [
        HealthController, TestController, ResourceController, ChildController,
        ScopedAuthorizationController, FixturePlatformController,
        ConcealmentController, SupportPlatformController,
      ],
      providers: [
        Database, Resources, ScopedAuthorization, SupportHarness, TestAuthenticationGuard, OrganizationGuard,
        { provide: TEST_IDENTITIES, useValue: tokens },
      ],
    };
  }
}

export async function startTestApi(port = 0) {
  if (process.env.NODE_ENV !== 'test') throw new Error('The fixture API is available only in test mode');
  const entries = identities.map((identity) => [identity, randomBytes(32).toString('base64url')]);
  const tokens = Object.fromEntries(entries) as Record<(typeof identities)[number], string>;
  const tokenMap = new Map(identities.map((identity) => [tokens[identity], identity]));
  const app = await NestFactory.create(TestOnlyModule.forIdentities(tokenMap), { logger: false });
  app.useGlobalPipes(new ValidationPipe({
    transform: true, whitelist: true, forbidNonWhitelisted: true, forbidUnknownValues: true,
    validationError: { target: false, value: false },
  }));
  app.useGlobalFilters(new SafeExceptionFilter());
  try {
    await app.listen(port, '127.0.0.1');
    return { app, tokens, url: await app.getUrl(), database: app.get(Database) };
  } catch (error) {
    await app.close();
    throw error;
  }
}
