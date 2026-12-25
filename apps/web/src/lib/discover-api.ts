import type {
  DiscoveryRunDto,
  PaginatedResponse,
  RunDiscoveryRequest,
  RunDiscoveryResponse,
  TopicDto,
} from '@kid-shorts/shared';
import { apiFetch } from './api-client';

export type TopicListParams = {
  region?: string;
  language?: string;
  category?: string;
  from?: string;
  to?: string;
  q?: string;
  sort?: 'score' | 'discovered_at';
  order?: 'asc' | 'desc';
  include_ignored?: boolean;
  page?: number;
  limit?: number;
};

function toQuery(params: TopicListParams): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === '') {
      continue;
    }
    search.set(key, String(value));
  }
  const q = search.toString();
  return q ? `?${q}` : '';
}

export function fetchTopics(params: TopicListParams): Promise<PaginatedResponse<TopicDto>> {
  return apiFetch(`/topics${toQuery(params)}`);
}

export function runDiscovery(body: RunDiscoveryRequest): Promise<RunDiscoveryResponse> {
  return apiFetch('/discoveries/run', { method: 'POST', json: body });
}

export function fetchDiscoveryRun(runId: string): Promise<DiscoveryRunDto> {
  return apiFetch(`/discoveries/${runId}`);
}

export function ignoreTopic(id: string, reason?: string): Promise<TopicDto> {
  return apiFetch(`/topics/${id}/ignore`, {
    method: 'POST',
    json: reason ? { reason } : {},
  });
}
