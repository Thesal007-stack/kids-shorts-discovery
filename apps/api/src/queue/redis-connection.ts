import Redis from 'ioredis';

export function requireRedisUrl(): string {
  const url = process.env.REDIS_URL;
  if (!url) {
    throw new Error('REDIS_URL is required');
  }
  return url;
}

/** BullMQ worker connection — maxRetriesPerRequest must be null. */
export function createWorkerRedisConnection(): Redis {
  return new Redis(requireRedisUrl(), {
    maxRetriesPerRequest: null,
  });
}

/** Shared queue connection options for BullMQ Queue. */
export function createQueueRedisConnection(): Redis {
  return new Redis(requireRedisUrl(), {
    maxRetriesPerRequest: null,
  });
}
