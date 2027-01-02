const database = require('./database.json');

/** @param {string | undefined} value @param {number} fallback @param {string} name */
function port(value, fallback, name) {
  if (value === undefined) return fallback;
  const number = Number(value);
  if (!/^[1-9][0-9]{0,4}$/.test(value) || number > 65535) {
    throw new Error(name + ' must be a decimal port between 1 and 65535.');
  }
  return number;
}

/** @param {NodeJS.ProcessEnv} env */
function resolvePorts(env = process.env) {
  const postgres = port(env.SYNCORA_HARNESS_POSTGRES_PORT, database.port, 'SYNCORA_HARNESS_POSTGRES_PORT');
  const pgbouncer = port(env.SYNCORA_HARNESS_PGBOUNCER_PORT, database.pgbouncerPort, 'SYNCORA_HARNESS_PGBOUNCER_PORT');
  if (postgres === pgbouncer) throw new Error('Harness Compose ports must be different.');
  return { postgres, pgbouncer, direct: env.SYNCORA_HARNESS_POSTGRES === 'portable' ? database.portablePort : postgres };
}

module.exports = { resolvePorts };
