import type { JobStatus } from './enums';

/** Stored on `topics.metrics` (jsonb). */
export interface TopicMetrics {
  viewCount?: number;
  likeCount?: number;
  commentCount?: number;
  publishedAt?: string;
  velocity?: number;
  warnings?: string[];
  [key: string]: unknown;
}

/** API response shape — `GET /topics`, ignore action. */
export interface TopicDto {
  id: string;
  region: string;
  language: string;
  category: string | null;
  title: string | null;
  sourceUrl: string;
  sourcePlatform: string | null;
  externalId: string | null;
  score: number | null;
  metrics: TopicMetrics | null;
  discoveredAt: string;
  ignoredAt?: string | null;
}

export interface RunDiscoveryRequest {
  regions: string[];
  language: string;
  category?: string;
  publishedAfter?: string;
  maxResults?: number;
}

export interface DiscoveryRunParameters extends RunDiscoveryRequest {
  discoveryRunId?: string;
  warnings?: string[];
}

/** `GET /discoveries/:runId` */
export interface DiscoveryRunDto {
  id: string;
  status: JobStatus;
  parameters: DiscoveryRunParameters;
  topicsCreated: number;
  startedAt: string;
  completedAt: string | null;
  errorMessage: string | null;
}

export interface RunDiscoveryResponse {
  discoveryRunId: string;
  jobId: string;
  status: JobStatus;
}
