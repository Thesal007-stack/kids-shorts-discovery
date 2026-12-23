/** Align with DATABASE.md PostgreSQL enums */

export const UserRole = {
  Admin: 'admin',
  Editor: 'editor',
  Reviewer: 'reviewer',
} as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const RightsStatus = {
  Unknown: 'unknown',
  Cleared: 'cleared',
  Blocked: 'blocked',
  NeedsReview: 'needs_review',
} as const;
export type RightsStatus = (typeof RightsStatus)[keyof typeof RightsStatus];

export const ProjectStatus = {
  Draft: 'draft',
  InReview: 'in_review',
  Approved: 'approved',
  Rejected: 'rejected',
  Published: 'published',
} as const;
export type ProjectStatus = (typeof ProjectStatus)[keyof typeof ProjectStatus];

export const JobStatus = {
  Queued: 'queued',
  Active: 'active',
  Completed: 'completed',
  Failed: 'failed',
} as const;
export type JobStatus = (typeof JobStatus)[keyof typeof JobStatus];

export const UploadStatus = {
  Pending: 'pending',
  Uploading: 'uploading',
  Published: 'published',
  Failed: 'failed',
} as const;
export type UploadStatus = (typeof UploadStatus)[keyof typeof UploadStatus];

export const AudienceSetting = {
  MadeForKids: 'made_for_kids',
  NotMadeForKids: 'not_made_for_kids',
  MixedReviewNeeded: 'mixed_review_needed',
} as const;
export type AudienceSetting = (typeof AudienceSetting)[keyof typeof AudienceSetting];
