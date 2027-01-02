const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { Client } = require('pg');
const database = require('../config/database.json');

function connect(name) {
  return new Client({
    host: database.host,
    port: database.portablePort,
    database: name,
    user: database.migratorUser,
    password: database.migratorPassword,
    connectionTimeoutMillis: 3000,
  });
}

async function initialize() {
  const maintenance = connect('postgres');
  try {
    await maintenance.connect();
    const { rowCount } = await maintenance.query('SELECT 1 FROM pg_database WHERE datname = $1', [database.name]);
    if (rowCount !== 0) {
      throw new Error('The fixture database already exists. Initialization requires a fresh portable cluster.');
    }
    await maintenance.query('CREATE DATABASE syncora_validation');
  } finally {
    await maintenance.end();
  }

  const fixture = connect(database.name);
  try {
    await fixture.connect();
    await fixture.query(readFileSync(join(__dirname, '../infrastructure/init.sql'), 'utf8'));
    const { rows } = await fixture.query('SHOW server_version');
    console.log('Initialized the portable fixture database on PostgreSQL ' + rows[0].server_version + '.');
  } finally {
    await fixture.end();
  }
}

initialize().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
