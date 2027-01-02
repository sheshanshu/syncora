const assert = require('node:assert/strict');
const { test } = require('node:test');
const { createApp } = require('../dist/create-app');
const { readApiConfig } = require('../dist/config');

test('API starts and serves only safe public health responses', async (t) => {
  const app = await createApp();
  t.after(() => app.close());
  await app.listen(0, '127.0.0.1');
  const base = await app.getUrl();
  const expected = { status: 'ok', service: 'syncora-api' };

  for (const route of ['live', 'ready']) {
    await t.test(route, async () => {
      const response = await fetch(base + '/api/v1/health/' + route);
      assert.equal(response.status, 200);
      assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
      assert.equal(response.headers.get('cache-control'), 'no-store');
      assert.deepEqual(await response.json(), expected);
    });
  }
  const missing = await fetch(base + '/api/v1/unknown-sensitive-input', {
    headers: { origin: 'https://example.com' },
  });
  assert.equal(missing.status, 404);
  assert.equal(missing.headers.get('access-control-allow-origin'), null);
  assert.deepEqual(await missing.json(), {
    statusCode: 404, code: 'NOT_FOUND', message: 'Resource not found.',
  });
});

test('API configuration validates host and port without echoing inputs', () => {
  assert.deepEqual(readApiConfig({}), { host: '127.0.0.1', port: 3001 });
  assert.throws(() => readApiConfig({ PORT: '65536' }), /^Error: PORT must/);
  assert.throws(() => readApiConfig({ HOST: 'http://example.com' }), /^Error: HOST must/);
});
