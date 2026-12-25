import { buildYoutubeWatchUrl } from '@kid-shorts/shared';
import { quotaExceededError, YoutubeApiError, YoutubeConfigError } from './youtube.errors';

export type YoutubeDiscoveredVideo = {
  videoId: string;
  title: string;
  publishedAt: Date;
  viewCount: number;
  likeCount: number;
  commentCount: number;
};

export type RegionalSearchParams = {
  region: string;
  language: string;
  category?: string;
  publishedAfter?: string;
  maxResults: number;
};

const SEARCH_URL = 'https://www.googleapis.com/youtube/v3/search';
const VIDEOS_URL = 'https://www.googleapis.com/youtube/v3/videos';

function buildSearchQueries(category?: string): string[] {
  const base = category?.trim() || 'animals';
  return [
    `kids ${base} learning`,
    `preschool ${base} educational`,
    `children ${base} short`,
  ];
}

export class YoutubeClient {
  constructor(private readonly apiKey: string) {}

  static fromEnv(): YoutubeClient {
    const apiKey = process.env.YOUTUBE_API_KEY?.trim();
    if (!apiKey) {
      throw new YoutubeConfigError('YOUTUBE_API_KEY is not configured');
    }
    return new YoutubeClient(apiKey);
  }

  async searchRegionalTopics(params: RegionalSearchParams): Promise<YoutubeDiscoveredVideo[]> {
    const perQuery = Math.max(3, Math.ceil(params.maxResults / buildSearchQueries(params.category).length));
    const videoIds = new Set<string>();

    for (const q of buildSearchQueries(params.category)) {
      const ids = await this.searchVideoIds({
        q,
        regionCode: params.region,
        relevanceLanguage: params.language,
        publishedAfter: params.publishedAfter,
        maxResults: Math.min(perQuery, 25),
      });
      for (const id of ids) {
        videoIds.add(id);
        if (videoIds.size >= params.maxResults) {
          break;
        }
      }
      if (videoIds.size >= params.maxResults) {
        break;
      }
    }

    if (videoIds.size === 0) {
      return [];
    }

    return this.fetchVideoDetails([...videoIds].slice(0, params.maxResults));
  }

  private async searchVideoIds(input: {
    q: string;
    regionCode: string;
    relevanceLanguage: string;
    publishedAfter?: string;
    maxResults: number;
  }): Promise<string[]> {
    const url = new URL(SEARCH_URL);
    url.searchParams.set('part', 'snippet');
    url.searchParams.set('type', 'video');
    url.searchParams.set('safeSearch', 'strict');
    url.searchParams.set('order', 'viewCount');
    url.searchParams.set('maxResults', String(input.maxResults));
    url.searchParams.set('q', input.q);
    url.searchParams.set('regionCode', input.regionCode);
    url.searchParams.set('relevanceLanguage', input.relevanceLanguage);
    url.searchParams.set('key', this.apiKey);
    if (input.publishedAfter) {
      url.searchParams.set('publishedAfter', input.publishedAfter);
    }

    const payload = await this.requestJson<YoutubeSearchResponse>(url);
    return (payload.items ?? [])
      .map((item) => item.id?.videoId)
      .filter((id): id is string => Boolean(id));
  }

  private async fetchVideoDetails(videoIds: string[]): Promise<YoutubeDiscoveredVideo[]> {
    const url = new URL(VIDEOS_URL);
    url.searchParams.set('part', 'snippet,statistics');
    url.searchParams.set('id', videoIds.join(','));
    url.searchParams.set('key', this.apiKey);

    const payload = await this.requestJson<YoutubeVideosResponse>(url);
    return (payload.items ?? []).map((item) => ({
      videoId: item.id,
      title: item.snippet?.title ?? 'Untitled',
      publishedAt: new Date(item.snippet?.publishedAt ?? Date.now()),
      viewCount: Number(item.statistics?.viewCount ?? 0),
      likeCount: Number(item.statistics?.likeCount ?? 0),
      commentCount: Number(item.statistics?.commentCount ?? 0),
    }));
  }

  private async requestJson<T>(url: URL): Promise<T> {
    const response = await fetch(url.toString());
    if (response.ok) {
      return (await response.json()) as T;
    }

    let reason: string | undefined;
    try {
      const body = (await response.json()) as YoutubeErrorResponse;
      reason = body.error?.errors?.[0]?.reason;
    } catch {
      // ignore parse errors
    }

    if (response.status === 403 && reason === 'quotaExceeded') {
      throw quotaExceededError();
    }

    throw new YoutubeApiError(
      `YouTube API error (${response.status})`,
      response.status,
      reason,
    );
  }
}

export function videoToSourceUrl(videoId: string): string {
  return buildYoutubeWatchUrl(videoId);
}

type YoutubeSearchResponse = {
  items?: Array<{ id?: { videoId?: string } }>;
};

type YoutubeVideosResponse = {
  items?: Array<{
    id: string;
    snippet?: { title?: string; publishedAt?: string };
    statistics?: { viewCount?: string; likeCount?: string; commentCount?: string };
  }>;
};

type YoutubeErrorResponse = {
  error?: { errors?: Array<{ reason?: string }> };
};