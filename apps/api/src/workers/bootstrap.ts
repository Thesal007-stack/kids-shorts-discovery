import { AppDataSource } from '@kid-shorts/db';
import { Worker } from 'bullmq';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import type { RunRegionalDiscoveryJobPayload } from '../queue/discovery-queue.service';
import { createWorkerRedisConnection } from '../queue/redis-connection';
import { createRunRegionalDiscoveryProcessor } from './discovery/run-regional-discovery.processor';
import { DiscoveryJob, QueueName } from './queues';

const execFileAsync = promisify(execFile);

async function verifyFfmpeg(): Promise<void> {
  const [{ stdout: ffmpegOut }, { stdout: ffprobeOut }] = await Promise.all([
    execFileAsync('ffmpeg', ['-version']),
    execFileAsync('ffprobe', ['-version']),
  ]);
  console.log('[worker] ffmpeg:', ffmpegOut.split('\n')[0]);
  console.log('[worker] ffprobe:', ffprobeOut.split('\n')[0]);
}

export async function startWorkerProcess(): Promise<void> {
  await verifyFfmpeg();

  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
  }

  const connection = createWorkerRedisConnection();
  const processor = createRunRegionalDiscoveryProcessor(AppDataSource);

  const discoveryWorker = new Worker<RunRegionalDiscoveryJobPayload>(
    QueueName.Discovery,
    async (job) => {
      if (job.name === DiscoveryJob.RunRegionalDiscovery) {
        await processor(job);
        return;
      }
      console.warn('[worker] Ignoring unknown discovery job', job.name);
    },
    { connection, concurrency: 1 },
  );

  discoveryWorker.on('completed', (job) => {
    console.log('[worker] discovery job completed', job.id, job.data.discoveryRunId);
  });
  discoveryWorker.on('failed', (job, err) => {
    console.error(
      '[worker] discovery job failed',
      job?.id,
      job?.data?.discoveryRunId,
      err.message,
    );
  });

  console.log('[worker] Listening on queue:', QueueName.Discovery);

  const shutdown = async (signal: string) => {
    console.log(`[worker] ${signal} — closing`);
    await discoveryWorker.close();
    await connection.quit();
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}