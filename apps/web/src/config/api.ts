import { apiPrefix } from '@syncora/shared';

export function apiReadinessUrl(configuredBase?: string): URL {
  const url = new URL(configuredBase ?? ('http://127.0.0.1:3001' + apiPrefix));
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error('Invalid API base URL.');
  }
  url.pathname = url.pathname.replace(/\/+$/, '') + '/health/ready';
  return url;
}
