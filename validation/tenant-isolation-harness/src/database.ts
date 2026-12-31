import { Injectable, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import config from '../config/database.json';
import { PrismaClient } from './generated/prisma/client.js';

@Injectable()
export class Database extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    super({
      adapter: new PrismaPg({
        host: config.host,
        port: process.env.SYNCORA_HARNESS_POSTGRES === 'portable' ? config.portablePort : config.port,
        database: config.name,
        user: config.appUser,
        password: config.appPassword,
        connectionTimeoutMillis: 3000,
      }),
    });
  }

  async onModuleInit() {
    await this.$connect();
    await this.verifyTarget();
  }

  async verifyTarget() {
    const [target] = await this.$queryRaw<
      Array<{ name: string; role: string; marker: string | null; privileged: boolean }>
    >`
      SELECT current_database() AS name, current_user AS role,
             shobj_description(d.oid, 'pg_database') AS marker,
             (r.rolsuper OR r.rolbypassrls) AS privileged
      FROM pg_database d CROSS JOIN pg_roles r
      WHERE d.datname = current_database() AND r.rolname = current_user
    `;
    if (target?.name !== config.name || target.role !== config.appUser ||
        target.marker !== config.marker || target.privileged) {
      throw new Error('The connection does not identify the dedicated harness database and runtime role.');
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
