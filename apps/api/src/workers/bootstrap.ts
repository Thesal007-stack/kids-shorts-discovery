import { AppDataSource } from '@kid-shorts/db';
import { trace } from '@opentelemetry/api';
import { Worker } from 'bullmq';
import { shutdownOtel } from '../otel';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import type { RunRegionalDiscoveryJobPayload } from '../queue/discovery-queue.service';
import { createWorkerRedisConnection } from '../queue/redis-connection';
import { createRunRegionalDiscoveryProcessor } from './discovery/run-regional-discovery.processor';
import { DiscoveryJob, QueueName } from './queues';

const execFileAsync = promisify(execFile);

async function logFfmpegAvailability(): Promise<void> {
  try {
    const [{ stdout: ffmpegOut }, { stdout: ffprobeOut }] = await Promise.all([
      execFileAsync('ffmpeg', ['-version']),
      execFileAsync('ffprobe', ['-version']),
    ]);
    console.log('[worker] ffmpeg:', ffmpegOut.split('\n')[0]);
    console.log('[worker] ffprobe:', ffprobeOut.split('\n')[0]);
  } catch {
    console.warn(
      '[worker] ffmpeg/ffprobe not on PATH — discovery still runs; install FFmpeg before render jobs.',
    );
  }
}

export async function startWorkerProcess(): Promise<void> {
  await logFfmpegAvailability();

  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
  }

  const connection = createWorkerRedisConnection();
  const processor = createRunRegionalDiscoveryProcessor(AppDataSource);

  const jobTracer = trace.getTracer('kid-shorts-worker');

  const discoveryWorker = new Worker<RunRegionalDiscoveryJobPayload>(
    QueueName.Discovery,
    async (job) => {
      if (job.name !== DiscoveryJob.RunRegionalDiscovery) {
        console.warn('[worker] Ignoring unknown discovery job', job.name);
        return;
      }
      await jobTracer.startActiveSpan(`bullmq.${job.name}`, async (span) => {
        span.setAttribute('messaging.system', 'bullmq');
        span.setAttribute('messaging.destination', QueueName.Discovery);
        span.setAttribute('job.id', String(job.id));
        span.setAttribute('job.name', job.name);
        if (job.data.discoveryRunId) {
          span.setAttribute('discovery.run_id', job.data.discoveryRunId);
        }
        try {
          await processor(job);
        } catch (error) {
          span.recordException(error instanceof Error ? error : new Error(String(error)));
          throw error;
        } finally {
          span.end();
        }
      });
    },
    { connection, concurrency: 1 },
  );

  discoveryWorker.on('completed', (job) => {
    console.log('[worker] discovery job completed', job.id, job.data.discoveryRunId);
  });
  discoveryWorker.on('failed', (job, err) => {
    console.error('[worker] discovery job failed', job?.id, job?.data?.discoveryRunId, err.message);
  });

  console.log('[worker] Listening on queue:', QueueName.Discovery);

  const shutdown = async (signal: string) => {
    console.log(`[worker] ${signal} — closing`);
    await discoveryWorker.close();
    await connection.quit();
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
    await shutdownOtel();
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}
