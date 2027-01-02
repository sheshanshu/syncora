import { rm } from 'node:fs/promises';

const outputs = [
  'apps/api/dist/',
  'apps/web/.next/',
  'apps/web/tsconfig.tsbuildinfo',
  'packages/shared/dist/',
];
await Promise.all(outputs.map((path) => rm(new URL('../' + path, import.meta.url), { force: true, recursive: true })));
