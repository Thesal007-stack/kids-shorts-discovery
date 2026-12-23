/** BullMQ queue names — ARCHITECTURE.md §3.3 */

export const QueueName = {
  Discovery: 'discovery',
  Media: 'media',
  Render: 'render',
  Publish: 'publish',
} as const;

export type QueueName = (typeof QueueName)[keyof typeof QueueName];

export const DiscoveryJob = {
  RunRegionalDiscovery: 'runRegionalDiscovery',
  ScoreTopics: 'scoreTopics',
  DedupeTopics: 'dedupeTopics',
} as const;

export const MediaJob = {
  FetchProviderAsset: 'fetchProviderAsset',
  VerifyLicenseSnapshot: 'verifyLicenseSnapshot',
} as const;

export const RenderJob = {
  ComposeShort: 'composeShort',
  GenerateThumbnail: 'generateThumbnail',
  RunTechnicalChecks: 'runTechnicalChecks',
} as const;

export const PublishJob = {
  UploadToYoutube: 'uploadToYoutube',
  SyncVideoMetrics: 'syncVideoMetrics',
} as const;
