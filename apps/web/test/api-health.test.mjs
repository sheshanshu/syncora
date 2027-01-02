import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { apiReadinessUrl } from '../src/config/api.ts';
import { isApiReachable } from '../src/lib/api-health.ts';

test('readiness URL allows server configuration without embedded credentials', () => {
  assert.equal(apiReadinessUrl().pathname, '/api/v1/health/ready');
  assert.equal(apiReadinessUrl('http://localhost:3005/api/v1/').pathname, '/api/v1/health/ready');
  assert.throws(() => apiReadinessUrl('http://user:password@localhost'));
});

test('health check reports success only for a healthy Syncora response', async (t) => {
  const server = createServer((request, response) => {
    if (request.url === '/ready') {
      response.end(JSON.stringify({ status: 'ok', service: 'syncora-api' }));
    } else if (request.url === '/different') {
      response.end(JSON.stringify({ status: 'ok', service: 'other' }));
    } else if (request.url === '/invalid') {
      response.end('<html>');
    } else {
      response.writeHead(503).end();
    }
  });
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const address = server.address();
  const base = 'http://127.0.0.1:' + address.port;
  assert.equal(await isApiReachable(new URL(base + '/ready')), true);
  for (const path of ['/different', '/invalid', '/unavailable']) {
    assert.equal(await isApiReachable(new URL(base + path)), false);
  }
});
