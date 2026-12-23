/** Stable API error codes — see API_SPEC.md */

export const ApiErrorCode = {
  RightsBlocked: 'RIGHTS_BLOCKED',
  ProjectNotApproved: 'PROJECT_NOT_APPROVED',
  RenderNotReady: 'RENDER_NOT_READY',
  InvalidStatusTransition: 'INVALID_STATUS_TRANSITION',
  OAuthChannelRequired: 'OAUTH_CHANNEL_REQUIRED',
  YoutubeQuotaExceeded: 'YOUTUBE_QUOTA_EXCEEDED',
} as const;
export type ApiErrorCode = (typeof ApiErrorCode)[keyof typeof ApiErrorCode];
