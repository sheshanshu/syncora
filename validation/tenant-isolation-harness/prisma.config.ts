import { defineConfig } from 'prisma/config';
import database from './config/database.json';
import { resolvePorts } from './config/ports.cjs';

// Deliberately ignore DATABASE_URL. The migration launcher verifies this instance.
const port = resolvePorts().direct;
const url = new URL('postgresql://' + database.host + ':' + port + '/' + database.name);
url.username = database.migratorUser;
url.password = database.migratorPassword;

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: url.href },
});
