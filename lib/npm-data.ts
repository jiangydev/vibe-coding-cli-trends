/**
 * npm Package Data Fetching Utilities
 *
 * Fetches version release data from npm public registry API.
 * Supports filtering pre-release versions and aggregating by date.
 */

export interface NpmPackageVersion {
  version: string;
  publishedAt: string;
}

export interface NpmPackageData {
  name: string;
  versions: NpmPackageVersion[];
}

export interface DailyReleaseCount {
  date: string; // YYYY-MM-DD
  count: number;
}

const NPM_REGISTRY_BASE = 'https://registry.npmjs.org';

/**
 * Check if a version is a pre-release (alpha, beta, rc, etc.)
 */
export function isPreRelease(version: string): boolean {
  return /-alpha\.?\d*|-beta\.?\d*|-rc\.?\d*|-pre\.?\d*/i.test(version);
}

/**
 * Get version type for point sizing: major | minor | patch
 */
export function getVersionType(version: string): 'major' | 'minor' | 'patch' {
  const parts = version.split('-')[0].split('.').map(Number);

  if (parts.length >= 1 && parts[1] === undefined) return 'major'; // 1.x
  if (parts.length >= 2 && parts[2] === undefined) return 'minor'; // 1.0.x
  if (parts.length >= 3 && parts[2] > 0) return 'patch'; // 1.0.1+

  // Default to patch for 1.0.0
  return 'patch';
}

/**
 * Fetch package data from npm registry
 */
export async function fetchNpmPackage(packageName: string): Promise<NpmPackageData> {
  const response = await fetch(`${NPM_REGISTRY_BASE}/${packageName}`);

  if (!response.ok) {
    throw new Error(`Failed to fetch ${packageName}: ${response.statusText}`);
  }

  const data = await response.json();

  // Extract versions with publish times from the 'time' object
  const time = data.time || {};
  const versions: NpmPackageVersion[] = [];

  for (const [version, publishedAt] of Object.entries(time)) {
    // Skip created/modified metadata
    if (version === 'created' || version === 'modified') continue;

    versions.push({
      version,
      publishedAt: publishedAt as string,
    });
  }

  return {
    name: packageName,
    versions,
  };
}

/**
 * Filter out pre-release versions if requested
 */
export function filterPreRelease(
  versions: NpmPackageVersion[],
  includePreRelease: boolean
): NpmPackageVersion[] {
  if (includePreRelease) return versions;
  return versions.filter((v) => !isPreRelease(v.version));
}

/**
 * Filter versions by date range (past 1 year from current date)
 */
export function filterByDateRange(
  versions: NpmPackageVersion[],
  startDate: Date,
  endDate: Date
): NpmPackageVersion[] {
  const start = startDate.getTime();
  const end = endDate.getTime();

  return versions.filter((v) => {
    const time = new Date(v.publishedAt).getTime();
    return time >= start && time <= end;
  });
}

/**
 * Aggregate versions to daily release counts
 */
export function aggregateByDay(versions: NpmPackageVersion[]): DailyReleaseCount[] {
  const dailyMap = new Map<string, number>();

  for (const v of versions) {
    const date = new Date(v.publishedAt).toISOString().split('T')[0];
    dailyMap.set(date, (dailyMap.get(date) || 0) + 1);
  }

  return Array.from(dailyMap.entries())
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));
}
