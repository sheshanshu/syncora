import { Injectable } from '@nestjs/common';
import { apiHealth, type HealthResponse } from '@syncora/shared';

@Injectable()
export class HealthService {
  status(): HealthResponse {
    return apiHealth;
  }
}
