import { execFileSync } from 'node:child_process';
import { performance } from 'node:perf_hooks';

const compose = ['compose', '-f', 'infrastructure/compose.yaml', 'exec', '-T'];
const recovery = ['recovery-postgres', 'psql', '-X', '-qAt', '-v', 'ON_ERROR_STOP=1',
  '-U', 'syncora_recovery_owner', '-d', 'syncora_validation_recovery'];

function docker(args: string[], input?: Buffer | string) {
  return execFileSync('docker', [...compose, ...args], { input, timeout: 20000, maxBuffer: 4 * 1024 * 1024 });
}

export function queryRecovery(sql: string, variables: Record<string, string> = {}) {
  return docker([...recovery, ...Object.entries(variables).flatMap(([name, value]) => ['-v', name + '=' + value]),
    '-f', '-'], sql).toString('utf8').trim();
}

export function captureSnapshot() {
  const source = docker(['postgres', 'psql', '-XAt', '-U', 'syncora_harness_migrator', '-d', 'syncora_validation',
    '-c', "SELECT shobj_description(oid, 'pg_database') FROM pg_database WHERE datname = current_database()"])
    .toString('utf8').trim();
  if (source !== 'syncora-tenant-isolation-harness-v1') throw new Error('V-06 snapshot source mismatch');
  const start = performance.now();
  const backup = docker(['postgres', 'pg_dump', '-Fc', '--schema=v06', '--no-owner', '--no-acl',
    '-U', 'syncora_harness_migrator', '-d', 'syncora_validation']);
  return { backup, elapsedMs: performance.now() - start };
}

export function restoreSnapshot(backup: Buffer) {
  const marker = queryRecovery(`
    SELECT shobj_description(oid, 'pg_database') || ':' || current_setting('listen_addresses')
    FROM pg_database WHERE datname = current_database();
  `);
  if (marker !== 'syncora-v06-quarantine:') throw new Error('V-06 quarantine target mismatch');
  const start = performance.now();
  docker(['recovery-postgres', 'pg_restore', '--clean', '--if-exists', '--single-transaction', '--no-owner', '--no-acl',
    '-U', 'syncora_recovery_owner', '-d', 'syncora_validation_recovery'], backup);
  return performance.now() - start;
}

export function reconcileSnapshot(revocation: { id: string; owner: string; generation: number; status: string },
  completed: { id: string; owner: string }) {
  if (revocation.status !== 'revoked') throw new Error('Expected a verified post-snapshot revocation');
  return queryRecovery(`
    BEGIN;
    WITH revoked AS (
      UPDATE v06.authority SET status = 'revoked', generation = :'generation'::integer
      WHERE id = :'authority' AND owner = :'owner' AND generation < :'generation'::integer
      RETURNING id, owner
    )
    INSERT INTO v06.audit (event, owner, authority, subject, actor)
    SELECT 'reconciled-revocation', owner, id, id, 'recovery-reviewer' FROM revoked;

    WITH blocked AS (
      UPDATE v06.jobs AS job SET state = 'blocked'
      FROM v06.authority AS scope
      WHERE job.authority = scope.id AND job.owner = scope.owner AND scope.id = :'authority'
        AND scope.owner = :'owner' AND scope.status = 'revoked' AND job.state = 'pending'
      RETURNING job.owner, job.authority, job.id
    )
    INSERT INTO v06.audit (event, owner, authority, subject, actor)
    SELECT 'reconciled-blocked', owner, authority, id, 'recovery-reviewer' FROM blocked;

    WITH completed AS (
      UPDATE v06.jobs SET state = 'completed' WHERE id = :'job' AND owner = :'job_owner' AND state = 'pending'
      RETURNING id, owner, authority
    ), receipt AS (
      INSERT INTO v06.effects (job, owner) SELECT id, owner FROM completed ON CONFLICT (job) DO NOTHING
      RETURNING job
    )
    INSERT INTO v06.audit (event, owner, authority, subject, actor)
    SELECT 'reconciled-receipt', owner, authority, id, 'recovery-reviewer'
    FROM completed JOIN receipt ON receipt.job = completed.id;
    COMMIT;
  `, { authority: revocation.id, owner: revocation.owner, generation: String(revocation.generation),
    job: completed.id, job_owner: completed.owner });
}
