import { PrismaPg } from '@prisma/adapter-pg';
import config from '../config/database.json';
import { organizationScope, requirePermission, resolveOrganizationContext, type OrganizationContext } from './context.js';
import type { Database } from './database.js';
import { PrismaClient, type Prisma } from './generated/prisma/client.js';

export class RlsCandidate extends PrismaClient {
  constructor(maxConnections: number, transport: 'direct' | 'pgbouncer' = 'direct') {
    const directPort = process.env.SYNCORA_HARNESS_POSTGRES === 'portable' ? config.portablePort : config.port;
    const adapter = new PrismaPg({
      host: config.host,
      port: transport === 'pgbouncer' ? config.pgbouncerPort : directPort,
      database: config.name,
      user: config.rlsUser,
      password: config.rlsPassword,
      application_name: 'syncora-v04-' + transport,
      max: maxConnections,
      connectionTimeoutMillis: 5000,
    });
    super({ adapter });
  }

  async verifyTarget() {
    const [target] = await this.$queryRaw<Array<{
      name: string; role: string; marker: string | null; elevated: boolean;
    }>>`
      SELECT current_database() AS name, current_user AS role,
             shobj_description(db.oid, 'pg_database') AS marker,
             roles.rolsuper OR roles.rolbypassrls OR roles.rolcreaterole OR roles.rolcreatedb AS elevated
      FROM pg_database db JOIN pg_roles roles ON roles.rolname = current_user
      WHERE db.datname = current_database()
    `;
    if (target?.name !== config.name || target.role !== config.rlsUser ||
        target.marker !== config.marker || target.elevated) {
      throw new Error('V-04 requires the marked harness database and the restricted RLS role.');
    }
  }

  withOrganization<T>(context: OrganizationContext, work: (tx: Prisma.TransactionClient) => Promise<T>) {
    const { organizationId } = organizationScope(context);
    return this.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT set_config('syncora.organization_id', ${organizationId}, true)`;
      return work(tx);
    }, { maxWait: 5000, timeout: 10000 });
  }

  async readFixtureJob(database: Database, job: { actor: string; organizationId: string; resourceId: string }) {
    const context = await resolveOrganizationContext(database, job.actor, job.organizationId);
    requirePermission(context, 'READ');
    return this.withOrganization(context, (tx) => tx.$queryRaw<Array<{ id: string; name: string }>>`
      SELECT id, name FROM v04.resources
      WHERE organization_id = ${context.organizationId} AND id = ${job.resourceId}
    `);
  }
}
