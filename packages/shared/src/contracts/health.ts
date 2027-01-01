export const apiHealth = Object.freeze({ status: 'ok', service: 'syncora-api' } as const);

export type HealthResponse = typeof apiHealth;

export function isHealthResponse(value: unknown): value is HealthResponse {
  return typeof value === 'object' && value !== null
    && 'status' in value && value.status === apiHealth.status
    && 'service' in value && value.service === apiHealth.service;
}
