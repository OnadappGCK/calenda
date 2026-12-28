import 'dotenv/config';
import { join } from 'path';
import { DataSource } from 'typeorm';

/**
 * DataSource TypeORM dédiée aux migrations (PostgreSQL uniquement).
 * Utilisée par les scripts `db:migrate`, `db:generate`, `db:revert`.
 * Les globs s'appuient sur `__dirname` : entités .ts sous src via ts-node,
 * .js sous dist après compilation.
 */
export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USER ?? 'postgres',
  password: process.env.DB_PASS ?? '',
  database: process.env.DB_NAME ?? 'calenda',
  entities: [join(__dirname, '/**/*.entity.{ts,js}')],
  migrations: [join(__dirname, '/migrations/*{.ts,.js}')],
  uuidExtension: 'pgcrypto',
});
