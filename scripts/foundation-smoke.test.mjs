import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { createConnection, createServer } from 'node:net';
import { test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';

const host = '127.0.0.1';
const apiDirectory = new URL('../apps/api/', import.meta.url);
const webDirectory = new URL('../apps/web/', import.meta.url);
const next = createRequire(new URL('package.json', webDirectory)).resolve('next/dist/bin/next');
const apiReady = /^Syncora API is accepting health requests\.$/;
const maxAttempts = 3;

class PortCollisionError extends Error {}

async function reservePort(port = 0) {
  const server = createServer();
  const listening = once(server, 'listening');
  server.listen(port, host);
  await listening;
  return {
    port: server.address().port,
    release() {
      return server.listening
        ? new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
        : Promise.resolve();
    },
  };
}

function launch(name, args, cwd, env, readyPattern) {
  const child = spawn(process.execPath, args, {
    cwd,
    env: { ...process.env, NODE_ENV: 'production', NEXT_TELEMETRY_DISABLED: '1', FORCE_COLOR: '0', ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });

  // Keep fixed, allowlisted diagnostics only. Child output may contain local configuration or paths.
  const diagnostics = new Set();
  let collision = false;
  let resolveBound;
  const bound = new Promise((resolve) => { resolveBound = resolve; });
  const patterns = [
    [/^Invalid API configuration\./, 'Invalid API configuration. Check HOST and PORT.'],
    [/^Syncora API could not (?:bind|initialize)/, 'API startup failed.'],
    [/Failed to start server/, 'Next.js could not start its server.'],
    [/Could not find a production build/, 'Next.js production build is missing. Run pnpm build first.'],
    [/\b(?:MODULE_NOT_FOUND|ERR_MODULE_NOT_FOUND)\b/, 'Entry point or required module was not found.'],
    [/\blisten EACCES\b/, 'Permission denied while binding the listener (EACCES).'],
  ];

  function inspect(stream, isError) {
    let pending = '';
    stream.setEncoding('utf8');
    stream.on('data', (chunk) => {
      const lines = (pending + chunk).split(/\r?\n/);
      pending = lines.pop().slice(-1024);
      for (const line of lines) readLine(line, isError);
    });
    stream.on('end', () => readLine(pending, isError));
  }

  function readLine(line, isError) {
    if (isError && /(?:\blisten EADDRINUSE\b|^Syncora API could not bind \(EADDRINUSE\)\.$)/.test(line)) {
      collision = true;
      diagnostics.add('The listener address is already in use (EADDRINUSE).');
    }
    if (!isError && readyPattern.test(line)) resolveBound(true);
    for (const [pattern, message] of patterns) {
      if (pattern.test(line)) diagnostics.add(message);
    }
  }

  inspect(child.stdout, false);
  inspect(child.stderr, true);
  let spawnFailed = false;
  child.once('error', () => {
    spawnFailed = true;
    diagnostics.add('The process could not be launched or signaled.');
  });
  const closed = new Promise((resolve) => child.once('close', () => resolve(true)));

  function describe(message) {
    return name + ' ' + message + ' (exit code: ' + (child.exitCode ?? 'none')
      + ', signal: ' + (child.signalCode ?? 'none') + '). '
      + ([...diagnostics].join(' ') || 'No recognized startup diagnostic was emitted.');
  }

  function checkRunning() {
    if (spawnFailed || child.exitCode !== null || child.signalCode !== null) {
      throw new Error(describe('exited unexpectedly'));
    }
  }

  return {
    checkRunning,
    async waitForBinding() {
      const result = await Promise.race([
        bound.then(() => 'bound'),
        closed.then(() => 'closed'),
        sleep(30000, 'timeout', { ref: false }),
      ]);
      if (result === 'closed' && collision) {
        throw new PortCollisionError(describe('could not bind'));
      }
      if (result !== 'bound') throw new Error(describe(result === 'closed' ? 'exited during startup' : 'did not bind in time'));
      checkRunning();
    },
    async stop() {
      if (child.pid && child.exitCode === null && child.signalCode === null) child.kill();
      if (await Promise.race([closed, sleep(5000, false, { ref: false })])) return;
      child.kill('SIGKILL');
      assert.ok(await Promise.race([closed, sleep(5000, false, { ref: false })]), describe('did not shut down'));
    },
  };
}

function request(url) {
  return fetch(url, {
    headers: { connection: 'close' },
    redirect: 'error',
    signal: globalThis.AbortSignal.timeout(4000),
  });
}

function refused(error) {
  return error?.cause?.code === 'ECONNREFUSED';
}

async function waitForHttp(service, url) {
  await service.waitForBinding();
  const deadline = Date.now() + 10000;
  while (true) {
    service.checkRunning();
    try {
      return await request(url);
    } catch (error) {
      if (!refused(error) || Date.now() >= deadline) throw error;
      await sleep(150);
    }
  }
}

async function checkHealth(api, apiUrl) {
  const live = await waitForHttp(api, apiUrl + '/health/live');
  assert.equal(live.status, 200, 'liveness HTTP status');
  assert.deepEqual(await live.json(), { status: 'ok', service: 'syncora-api' });
  const ready = await request(apiUrl + '/health/ready');
  assert.equal(ready.status, 200, 'readiness HTTP status');
  assert.deepEqual(await ready.json(), { status: 'ok', service: 'syncora-api' });
}

async function checkPreview(response, state, label) {
  assert.equal(response.status, 200, 'foundation preview should still serve HTTP 200');
  const html = await response.text();
  assert.match(html, /Foundation Preview/);

  const backend = [...html.matchAll(/<([a-z][\w-]*)\b([^>]*\sdata-testid="backend-status"[^>]*)>([\s\S]*?)<\/\1\s*>/gi)];
  assert.equal(backend.length, 1, 'expected one backend status element');
  const [, , attributes, markup] = backend[0];
  assert.match(attributes, new RegExp('\\sdata-state="' + state + '"(?:\\s|$)'));
  const visibleText = markup.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  assert.equal(visibleText, label);
  assert.doesNotMatch(html, /ECONNREFUSED|ETIMEDOUT|ENOTFOUND/, 'internal connection errors must stay private');
}

async function runScenario(checkpoint = () => {}) {
  const apiReservation = await reservePort();
  let webReservation;
  let api;
  let web;
  let failure;
  let ports;
  let cleanupErrors;
  try {
    webReservation = await reservePort();
    const apiPort = apiReservation.port;
    const webPort = webReservation.port;
    assert.notEqual(apiPort, webPort);
    ports = { apiPort, webPort };
    const apiUrl = 'http://' + host + ':' + apiPort + '/api/v1';
    const webUrl = 'http://' + host + ':' + webPort + '/';
    const startApi = (env) => launch('NestJS API', ['dist/main.js'], apiDirectory, {
      HOST: host, PORT: String(apiPort), ...env,
    }, apiReady);

    await apiReservation.release();
    api = startApi(await checkpoint('before API start', ports));
    await api.waitForBinding();
    await checkpoint('before initial health assertion', ports);
    await checkHealth(api, apiUrl);

    // Hold the web reservation throughout API startup. Each release-to-bind gap is still non-atomic.
    await webReservation.release();
    await checkpoint('before web start', ports);
    web = launch('Next.js preview', [next, 'start', '--hostname', host, '--port', String(webPort)], webDirectory, {
      SYNCORA_API_BASE_URL: apiUrl,
    }, /\bReady in \d/);
    await checkPreview(await waitForHttp(web, webUrl), 'ready', 'API reachable');

    await api.stop();
    await assert.rejects(() => request(apiUrl + '/health/ready'), refused);
    web.checkRunning();
    await checkpoint('before unavailable assertion', ports);
    await checkPreview(await request(webUrl), 'unavailable', 'API unavailable');

    api = startApi();
    await checkHealth(api, apiUrl);
    web.checkRunning();
    await checkpoint('before recovery assertion', ports);
    await checkPreview(await request(webUrl), 'ready', 'API reachable');
  } catch (error) {
    failure = error;
  } finally {
    const results = await Promise.allSettled([api?.stop(), web?.stop(), apiReservation.release(), webReservation?.release()]);
    cleanupErrors = results.filter((result) => result.status === 'rejected').map((result) => result.reason);
  }
  if (cleanupErrors.length) {
    throw new AggregateError(failure ? [failure, ...cleanupErrors] : cleanupErrors, 'Smoke test cleanup failed');
  }
  if (failure) throw failure;
  return ports;
}

async function retryCollision(run, report = () => {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await run();
    } catch (error) {
      if (!(error instanceof PortCollisionError) || attempt === maxAttempts) throw error;
      report('Confirmed bind collision. Retrying the complete smoke test (' + attempt + '/' + maxAttempts + ').');
    }
  }
}

async function assertPortFree(port) {
  const socket = createConnection({ port, host });
  socket.setTimeout(2000, () => socket.destroy(new Error('Port cleanup check timed out')));
  try {
    await assert.rejects(once(socket, 'connect'), { code: 'ECONNREFUSED' }, 'expected the stopped process to release port ' + port);
  } finally {
    socket.destroy();
  }
}

test('built preview reflects a real API outage and recovery', async (t) => {
  const { apiPort, webPort } = await retryCollision(() => runScenario(), (message) => t.diagnostic(message));
  await Promise.all([assertPortFree(apiPort), assertPortFree(webPort)]);
  t.diagnostic('The same preview served reachable, HTTP 200 unavailable, and recovered states. Both ports closed.');
});

for (const application of ['API', 'web']) {
  test('occupied ' + application + ' port reports a confirmed collision and cleans up the scenario', async () => {
    let occupied;
    let ports;
    const isApi = application === 'API';
    const target = isApi ? 'before API start' : 'before web start';
    const appName = isApi ? 'NestJS API' : 'Next.js preview';
    try {
      await assert.rejects(
        () => runScenario(async (phase, selected) => {
          ports = selected;
          if (phase === target) occupied = await reservePort(isApi ? selected.apiPort : selected.webPort);
        }),
        (error) => error instanceof PortCollisionError && error.message.startsWith(appName)
          && /exit code: 1.+EADDRINUSE/.test(error.message),
      );
      await assertPortFree(isApi ? ports.webPort : ports.apiPort);
      const client = createConnection({ host, port: occupied.port });
      try {
        await once(client, 'connect');
      } finally {
        client.destroy();
      }
    } finally {
      await occupied?.release();
    }
    await assertPortFree(occupied.port);
  });
}

test('invalid API configuration reports a startup failure and releases both ports', async () => {
  let ports;
  await assert.rejects(
    () => runScenario((phase, selected) => {
      ports = selected;
      if (phase === 'before API start') return { PORT: 'invalid' };
    }),
    (error) => !(error instanceof PortCollisionError) && /NestJS API.+exit code: 1.+Invalid API configuration/.test(error.message),
  );
  await Promise.all([assertPortFree(ports.apiPort), assertPortFree(ports.webPort)]);
});

for (const target of ['before initial health assertion', 'before unavailable assertion', 'before recovery assertion']) {
  test('assertion failure releases both ports ' + target, async () => {
    let ports;
    await assert.rejects(() => runScenario((phase, selected) => {
      ports = selected;
      if (phase === target) assert.fail('Controlled assertion failure');
    }), { code: 'ERR_ASSERTION', message: 'Controlled assertion failure' });
    await Promise.all([assertPortFree(ports.apiPort), assertPortFree(ports.webPort)]);
  });
}

test('startup retries are bounded and limited to confirmed collisions', async () => {
  let attempts = 0;
  await assert.rejects(() => retryCollision(() => {
    attempts++;
    throw new PortCollisionError('Controlled collision');
  }), PortCollisionError);
  assert.equal(attempts, maxAttempts);

  attempts = 0;
  await assert.rejects(() => retryCollision(() => {
    attempts++;
    assert.fail('Unrelated assertion');
  }), { code: 'ERR_ASSERTION' });
  assert.equal(attempts, 1);
});
