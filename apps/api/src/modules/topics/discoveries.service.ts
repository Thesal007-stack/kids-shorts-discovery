import { DiscoveryRun } from '@kid-shorts/db';
import {
  ApiErrorCode,
  type DiscoveryRunDto,
  type DiscoveryRunParameters,
  JobStatus,
  type RunDiscoveryResponse,
} from '@kid-shorts/shared';
import { HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppHttpException } from '../../common/exceptions/app-http.exception';
import { DiscoveryQueueService } from '../../queue/discovery-queue.service';
import type { RunDiscoveryDto } from './dto/run-discovery.dto';

@Injectable()
export class DiscoveriesService {
  constructor(
    @InjectRepository(DiscoveryRun)
    private readonly runsRepo: Repository<DiscoveryRun>,
    private readonly discoveryQueue: DiscoveryQueueService,
  ) {}

  async startRun(body: RunDiscoveryDto): Promise<RunDiscoveryResponse> {
    try {
      const parameters: DiscoveryRunParameters = {
        regions: body.regions.map((r) => r.toUpperCase()),
        language: body.language,
        ...(body.category ? { category: body.category } : {}),
        ...(body.publishedAfter ? { publishedAfter: body.publishedAfter } : {}),
        ...(body.maxResults !== undefined ? { maxResults: body.maxResults } : {}),
      };

      const run = await this.runsRepo.save(
        this.runsRepo.create({
          parameters,
          status: JobStatus.Queued,
          topicsCreated: 0,
          errorMessage: null,
          completedAt: null,
        }),
      );

      const jobId = await this.discoveryQueue.enqueueRunRegionalDiscovery({
        discoveryRunId: run.id,
        ...parameters,
      });

      return {
        discoveryRunId: run.id,
        jobId: `bull:${jobId}`,
        status: JobStatus.Queued,
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to enqueue discovery';
      if (message.includes('REDIS_URL')) {
        throw new AppHttpException(
          HttpStatus.SERVICE_UNAVAILABLE,
          'Job queue unavailable',
          'QUEUE_UNAVAILABLE',
        );
      }
      throw err;
    }
  }

  async getRun(runId: string): Promise<DiscoveryRunDto> {
    const run = await this.runsRepo.findOne({ where: { id: runId } });
    if (!run) {
      throw new NotFoundException('Discovery run not found');
    }
    return toDiscoveryRunDto(run);
  }
}

export function toDiscoveryRunDto(run: DiscoveryRun): DiscoveryRunDto {
  return {
    id: run.id,
    status: run.status,
    parameters: run.parameters,
    topicsCreated: run.topicsCreated,
    startedAt: run.startedAt.toISOString(),
    completedAt: run.completedAt?.toISOString() ?? null,
    errorMessage: run.errorMessage,
  };
}

/** Exposed for worker when marking quota failures (stable code in message). */
export function discoveryFailureMessage(code: string, detail: string): string {
  if (code === ApiErrorCode.YoutubeQuotaExceeded) {
    return `${ApiErrorCode.YoutubeQuotaExceeded}: ${detail}`;
  }
  return detail;
}
