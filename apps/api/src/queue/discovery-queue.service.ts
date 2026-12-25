import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { Queue } from 'bullmq';
import { DiscoveryJob, QueueName } from '../workers/queues';
import { createQueueRedisConnection } from './redis-connection';

export type RunRegionalDiscoveryJobPayload = {
  discoveryRunId: string;
  regions: string[];
  language: string;
  category?: string;
  publishedAfter?: string;
  maxResults?: number;
};

@Injectable()
export class DiscoveryQueueService implements OnModuleDestroy {
  private readonly queue: Queue<RunRegionalDiscoveryJobPayload>;

  constructor() {
    this.queue = new Queue<RunRegionalDiscoveryJobPayload>(QueueName.Discovery, {
      connection: createQueueRedisConnection(),
    });
  }

  async enqueueRunRegionalDiscovery(
    payload: RunRegionalDiscoveryJobPayload,
  ): Promise<string> {
    const job = await this.queue.add(DiscoveryJob.RunRegionalDiscovery, payload, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
      removeOnComplete: 200,
      removeOnFail: 100,
    });
    return String(job.id);
  }

  async onModuleDestroy(): Promise<void> {
    await this.queue.close();
  }
}