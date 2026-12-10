import { Module, Global } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { drizzle, NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';
import { DRIZZLE_CONNECTION } from './constants';

export { DRIZZLE_CONNECTION } from './constants';
export type DrizzleDB = NodePgDatabase<typeof schema>;

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: DRIZZLE_CONNECTION,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        // Prefer DATABASE_URL; fall back to the app config default
        // (local Postgres) instead of crashing the whole boot when the
        // variable is missing. The pool connects lazily, so a missing or
        // unreachable database only makes DB-backed endpoints fail and
        // /health report database: down — the server still starts and
        // serves / and /api/debug/runtime.
        const connectionString =
          configService.get<string>('DATABASE_URL') ||
          configService.get<string>('app.databaseUrl');
        if (!connectionString) {
          throw new Error(
            'DATABASE_URL is not defined in the environment variables',
          );
        }
        if (!configService.get<string>('DATABASE_URL')) {
          console.warn(
            '[Database] DATABASE_URL not set — falling back to app.databaseUrl default (local Postgres). Set DATABASE_URL for hosted databases.',
          );
        }
        // Render / Neon / Supabase Postgres require SSL. Localhost does not.
        // Without this the pool cannot complete the TLS handshake and
        // /health reports the database as down.
        const isLocalDb =
          connectionString.includes('localhost') ||
          connectionString.includes('127.0.0.1');
        const pool = new Pool({
          connectionString,
          ssl: isLocalDb ? false : { rejectUnauthorized: false },
          connectionTimeoutMillis: 10000,
        });
        return drizzle(pool, { schema });
      },
    },
  ],
  exports: [DRIZZLE_CONNECTION],
})
export class DatabaseModule {}
