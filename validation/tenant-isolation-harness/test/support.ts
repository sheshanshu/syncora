import { startTestApi } from '../src/app.js';
import { type Identity, resetFixtures, seedFixtures } from '../src/fixtures.js';

type Harness = Awaited<ReturnType<typeof startTestApi>>;
type Call = {
  user?: Identity | null;
  organization?: string | null;
  headers?: Record<string, string>;
  method?: string;
  body?: unknown;
};

export function useHarness() {
  let harness: Harness | undefined;

  function instance() {
    if (!harness) throw new Error('Test API has not started');
    return harness;
  }

  beforeAll(async () => {
    harness = await startTestApi();
  });

  beforeEach(async () => {
    await seedFixtures(instance().database);
  });

  afterAll(async () => {
    if (harness) {
      try {
        await resetFixtures(harness.database);
      } finally {
        await harness.app.close();
      }
    }
  });

  async function request(path: string, options: Call = {}) {
    const { user = 'x', organization = 'org-a', method = 'GET', body } = options;
    const { url, tokens } = instance();
    const headers = new Headers(options.headers);
    if (user !== null) headers.set('Authorization', 'Bearer ' + tokens[user]);
    if (organization !== null) headers.set('X-Organization-Id', organization);
    if (body !== undefined) headers.set('Content-Type', 'application/json');
    return fetch(url + path, {
      method, headers, body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
  }

  async function call(path: string, options: Call = {}) {
    const response = await request(path, options);
    const data: unknown = response.status === 204 ? undefined : await response.json();
    return { status: response.status, data };
  }

  return { call, request, instance };
}
