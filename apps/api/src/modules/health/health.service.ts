import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { createClient } from 'redis';
import { DataSource } from 'typeorm';

export type DependencyStatus = 'up' | 'down';

export type HealthReport = {
  status: 'ok' | 'error';
  postgres: DependencyStatus;
  redis: DependencyStatus;
  version: string;
};

@Injectable()
export class HealthService {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async check(): Promise<HealthReport> {
    const [postgres, redis] = await Promise.all([this.checkPostgres(), this.checkRedis()]);
    const status = postgres === 'up' && redis === 'up' ? 'ok' : 'error';
    return {
      status,
      postgres,
      redis,
      version: '0.1.0',
    };
  }

  private async checkPostgres(): Promise<DependencyStatus> {
    try {
      if (!this.dataSource.isInitialized) {
        return 'down';
      }
      await this.dataSource.query('SELECT 1');
      return 'up';
    } catch {
      return 'down';
    }
  }

  private async checkRedis(): Promise<DependencyStatus> {
    const url = process.env.REDIS_URL;
    if (!url) {
      return 'down';
    }
    const client = createClient({ url });
    try {
      await client.connect();
      const pong = await client.ping();
      return pong === 'PONG' ? 'up' : 'down';
    } catch {
      return 'down';
    } finally {
      await client.quit().catch(() => undefined);
    }
  }
}
