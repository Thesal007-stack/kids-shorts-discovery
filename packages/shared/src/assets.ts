import type { RightsStatus } from './enums';

export const AssetProvider = {
  Pexels: 'pexels',
  Pixabay: 'pixabay',
} as const;
export type AssetProvider = (typeof AssetProvider)[keyof typeof AssetProvider];

/** Cached provider license payload on `assets.license_snapshot`. */
export interface AssetLicenseSnapshot {
  provider?: string;
  licenseType?: string;
  proofUrl?: string;
  fetchedAt?: string;
  raw?: Record<string, unknown>;
  [key: string]: unknown;
}

/** Registry asset — `GET /assets`, import response. */
export interface AssetDto {
  id: string;
  provider: string;
  providerAssetId: string;
  sourceUrl: string;
  creator: string | null;
  licenseType: string;
  proofUrl: string | null;
  rightsStatus: RightsStatus;
  rightsNotes: string | null;
  recheckAt: string | null;
  createdAt: string;
  updatedAt?: string;
}

/** `GET /assets/search` row (not persisted until import). */
export interface AssetSearchResultDto {
  provider: string;
  providerAssetId: string;
  previewUrl: string;
  sourceUrl: string;
  creator: string | null;
  durationSec: number | null;
  licenseType: string;
}

export interface ImportAssetRequest {
  provider: AssetProvider | string;
  providerAssetId: string;
}

export interface PatchAssetRequest {
  rightsStatus?: RightsStatus;
  rightsNotes?: string | null;
  recheckAt?: string | null;
}
