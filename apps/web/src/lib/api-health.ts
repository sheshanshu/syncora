import { isHealthResponse } from '@syncora/shared';

export async function isApiReachable(readinessUrl: URL) {
  try {
    const response = await fetch(readinessUrl, {
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(2500),
    });
    return response.ok && isHealthResponse(await response.json());
  } catch {
    return false;
  }
}
