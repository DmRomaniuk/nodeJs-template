import { DataSourceOptions } from 'typeorm';
import { config } from 'dotenv';

config();

export const ormConfig: DataSourceOptions = {
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'simple_app',
  synchronize: process.env.NODE_ENV === 'development', // Auto-sync in dev, migrations in prod
  logging: process.env.NODE_ENV === 'development',
  entities: [__dirname + '/entities/**/*.{ts,js}'],
  migrations: [__dirname + '/migrations/**/*.{ts,js}'],
  subscribers: [__dirname + '/subscribers/**/*.{ts,js}'],
  migrationsRun: process.env.NODE_ENV === 'production', // Auto-run migrations only in production
};
