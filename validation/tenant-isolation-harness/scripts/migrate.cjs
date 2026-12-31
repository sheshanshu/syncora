const { execFileSync } = require('node:child_process');
const { dirname, join } = require('node:path');
const { Client } = require('pg');
const database = require('../config/database.json');

async function migrate() {
  const port = process.env.SYNCORA_HARNESS_POSTGRES === 'portable' ? database.portablePort : database.port;
  const client = new Client({
    host: database.host, port, database: database.name,
    user: database.migratorUser, password: database.migratorPassword,
    connectionTimeoutMillis: 3000,
  });
  try {
    await client.connect();
    const { rows } = await client.query(
      "SELECT current_database() AS name, current_user AS role, " +
      "shobj_description(oid, 'pg_database') AS marker FROM pg_database WHERE datname = current_database()"
    );
    const target = rows[0];
    if (target?.name !== database.name || target.role !== database.migratorUser ||
        target.marker !== database.marker) {
      throw new Error('Refusing migrations. The dedicated local database marker or role does not match.');
    }
  } finally {
    await client.end();
  }
  const prismaDirectory = dirname(require.resolve('prisma/package.json'));
  execFileSync(process.execPath, [join(prismaDirectory, 'build/index.js'), 'migrate', 'deploy'], { stdio: 'inherit' });
}

migrate().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
