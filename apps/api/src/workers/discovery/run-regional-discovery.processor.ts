import { DiscoveryRun } from '@kid-shorts/db';
import { ApiErrorCode, JobStatus, type DiscoveryRunParameters } from '@kid-shorts/shared';
import type { Job } from 'bullmq';
import type { DataSource, Repository } from 'typeorm';
import { discoveryFailureMessage } from '../../modules/topics/discoveries.service';
import type { RunRegionalDiscoveryJobPayload } from '../../queue/discovery-queue.service';
import { DiscoveryJob } from '../queues';
import { upsertDiscoveredTopic } from './topic-upsert';
import { YoutubeClient } from './youtube.client';
import {
  mapYoutubeFailure,
  YoutubeApiError,
  YoutubeConfigError,
} from './youtube.errors';

export function createRunRegionalDiscoveryProcessor(dataSource: DataSource) {
  return async (job: Job<RunRegionalDiscoveryJobPayload>): Promise<void> => {
    if (job.name !== DiscoveryJob.RunRegionalDiscovery) {
      return;
    }

    const runsRepo = dataSource.getRepository(DiscoveryRun);
    const run = await runsRepo.findOne({ where: { id: job.data.discoveryRunId } });
    if (!run) {
      throw new Error(`Discovery run ${job.data.discoveryRunId} not found`);
    }

    await runsRepo.update(run.id, { status: JobStatus.Active });

    const parameters: DiscoveryRunParameters = {
      ...run.parameters,
      discoveryRunId: run.id,
    };
    const warnings: string[] = [];
    let topicsCreated = 0;

    let client: YoutubeClient;
    try {
      client = YoutubeClient.fromEnv();
    } catch (err: unknown) {
      if (err instanceof YoutubeConfigError) {
        await failRun(runsRepo, run.id, err.message, topicsCreated);
        throw err;
      }
      throw err;
    }

    const maxResults = job.data.maxResults ?? run.parameters.maxResults ?? 25;
    const regions = job.data.regions ?? run.parameters.regions;
    const language = job.data.language ?? run.parameters.language;
    const category = job.data.category ?? run.parameters.category;
    const publishedAfter = job.data.publishedAfter ?? run.parameters.publishedAfter;

    try {
      for (const region of regions) {
        try {
          const videos = await client.searchRegionalTopics({
            region,
            language,
            category,
            publishedAfter,
            maxResults,
          });

          for (const video of videos) {
            const outcome = await upsertDiscoveredTopic(dataSource, {
              region,
              language,
              category: category ?? null,
              video,
            });
            if (outcome === 'created') {
              topicsCreated += 1;
            }
          }
        } catch (err: unknown) {
          if (err instanceof YoutubeApiError && err.isQuotaExceeded) {
            const mapped = mapYoutubeFailure(err);
            await failRun(runsRepo, run.id, mapped.message, topicsCreated);
            throw err;
          }
          if (err instanceof YoutubeApiError) {
            warnings.push(`${region}: ${err.message}`);
            continue;
          }
          throw err;
        }
      }

      if (warnings.length > 0) {
        parameters.warnings = warnings;
      }

      await runsRepo.update(run.id, {
        status: JobStatus.Completed,
        topicsCreated,
        parameters,
        completedAt: new Date(),
        errorMessage: null,
      });
    } catch (err: unknown) {
      if (!(err instanceof YoutubeApiError && err.isQuotaExceeded)) {
        const message = err instanceof Error ? err.message : 'Discovery failed';
        await failRun(runsRepo, run.id, message, topicsCreated);
      }
      throw err;
    }
  };
}

async function failRun(
  runsRepo: Repository<DiscoveryRun>,
  runId: string,
  message: string,
  topicsCreated: number,
): Promise<void> {
  await runsRepo.update(runId, {
    status: JobStatus.Failed,
    topicsCreated,
    errorMessage: message.includes(ApiErrorCode.YoutubeQuotaExceeded)
      ? message
      : discoveryFailureMessage('DISCOVERY_FAILED', message),
    completedAt: new Date(),
  });
}