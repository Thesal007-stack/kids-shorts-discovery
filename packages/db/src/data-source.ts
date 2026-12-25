import './load-env';
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Asset } from './entities/asset.entity';
import { AuditEvent } from './entities/audit-event.entity';
import { DiscoveryRun } from './entities/discovery-run.entity';
import { Topic } from './entities/topic.entity';
import { User } from './entities/user.entity';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL is required for database CLI');
}

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: databaseUrl,
  entities: [User, AuditEvent, Topic, DiscoveryRun, Asset],
  migrations: ['dist/migrations/*.js'],
  synchronize: false,
  logging: process.env.KID_SHORTS_DB_LOGGING === 'true',
});
