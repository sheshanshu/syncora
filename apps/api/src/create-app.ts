import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { apiPrefix } from '@syncora/shared';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { SafeExceptionFilter } from './common/safe-exception.filter';

export async function createApp() {
  const app = await NestFactory.create(AppModule, { logger: false, abortOnError: false });
  app.use(helmet());
  app.setGlobalPrefix(apiPrefix.slice(1));
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    forbidUnknownValues: true,
    validationError: { target: false, value: false },
  }));
  app.useGlobalFilters(new SafeExceptionFilter());
  app.enableShutdownHooks();
  return app;
}
