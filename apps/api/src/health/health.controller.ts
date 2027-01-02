import { Controller, Get, Header } from '@nestjs/common';
import type { HealthResponse } from '@syncora/shared';
import { HealthService } from './health.service';

@Controller('health')
export class HealthController {
  constructor(private readonly health: HealthService) {}

  @Get('live')
  @Header('Cache-Control', 'no-store')
  live(): HealthResponse {
    return this.health.status();
  }

  @Get('ready')
  @Header('Cache-Control', 'no-store')
  ready(): HealthResponse {
    return this.health.status();
  }
}
