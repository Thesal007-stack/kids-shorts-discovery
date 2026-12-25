import { ApiErrorCode } from '@kid-shorts/shared';

export class YoutubeApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly reason?: string,
  ) {
    super(message);
    this.name = 'YoutubeApiError';
  }

  get isQuotaExceeded(): boolean {
    return this.status === 403 && this.reason === 'quotaExceeded';
  }
}

export class YoutubeConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'YoutubeConfigError';
  }
}

export function quotaExceededError(): YoutubeApiError {
  return new YoutubeApiError(
    'YouTube Data API quota exceeded',
    403,
    'quotaExceeded',
  );
}

export function mapYoutubeFailure(err: YoutubeApiError): {
  code: string;
  message: string;
} {
  if (err.isQuotaExceeded) {
    return {
      code: ApiErrorCode.YoutubeQuotaExceeded,
      message: `${ApiErrorCode.YoutubeQuotaExceeded}: ${err.message}`,
    };
  }
  if (err.status === 401 || err.status === 403) {
    return { code: 'YOUTUBE_AUTH_ERROR', message: err.message };
  }
  return { code: 'YOUTUBE_API_ERROR', message: err.message };
}