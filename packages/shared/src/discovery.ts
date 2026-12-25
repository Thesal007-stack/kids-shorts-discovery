/** MVP discovery regions — PRD.md */
export const DISCOVERY_REGIONS = ['US', 'GB', 'CA', 'AU', 'JP', 'KR'] as const;
export type DiscoveryRegion = (typeof DISCOVERY_REGIONS)[number];

export function isDiscoveryRegion(value: string): value is DiscoveryRegion {
  return (DISCOVERY_REGIONS as readonly string[]).includes(value);
}
