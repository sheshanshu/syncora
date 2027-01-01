const assert = require('node:assert/strict');
const { test } = require('node:test');
const { apiHealth, isHealthResponse } = require('..');

test('the shared health guard distinguishes Syncora from unrelated responses', () => {
  assert.equal(isHealthResponse(apiHealth), true);
  assert.equal(isHealthResponse({ status: 'ok', service: 'unrelated' }), false);
  assert.equal(isHealthResponse({ status: 'ok' }), false);
  assert.equal(isHealthResponse(null), false);
});
