'use client';

/**
 * Main Page Component
 *
 * Displays npm package release timeline chart with:
 * - Real-time data fetching from npm registry
 * - Holiday annotations showing release gaps
 * - Interactive controls for filtering pre-release versions
 * - Time range selection (3 months, 6 months, 1 year)
 */

import { useEffect, useState, useMemo } from 'react';
import { ReleaseChart } from '@/components/ReleaseChart';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  fetchNpmPackage,
  filterPreRelease,
  filterByDateRange,
  aggregateByDay,
  type NpmPackageVersion,
  type DailyReleaseCount,
} from '@/lib/npm-data';
import { getHolidaysInRange, US_HOLIDAYS_2025 } from '@/lib/holidays';

const PACKAGES = [
  '@anthropic-ai/claude-code',
  '@openai/codex',
];

// Current date (2026-01-05)
const CURRENT_DATE = new Date('2026-01-05');

type TimeRange = '1m' | '3m' | '6m' | '1y';

const TIME_RANGE_LABELS: Record<TimeRange, string> = {
  '1m': 'Past 1 Month',
  '3m': 'Past 3 Months',
  '6m': 'Past 6 Months',
  '1y': 'Past 1 Year',
};

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [includePreRelease, setIncludePreRelease] = useState(false);
  const [timeRange, setTimeRange] = useState<TimeRange>('1m');
  const [packageData, setPackageData] = useState<{
    claude: NpmPackageVersion[];
    codex: NpmPackageVersion[];
  }>({
    claude: [],
    codex: [],
  });

  // Fetch data from npm on mount
  useEffect(() => {
    async function fetchData() {
      try {
        setIsLoading(true);
        setError(null);

        const [claudeData, codexData] = await Promise.all([
          fetchNpmPackage(PACKAGES[0]),
          fetchNpmPackage(PACKAGES[1]),
        ]);

        setPackageData({
          claude: claudeData.versions,
          codex: codexData.versions,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch data');
      } finally {
        setIsLoading(false);
      }
    }

    fetchData();
  }, []);

  // Filter and aggregate data based on settings
  const chartData = useMemo(() => {
    // Calculate start date based on time range
    const startDate = new Date(CURRENT_DATE);
    switch (timeRange) {
      case '1m':
        startDate.setMonth(startDate.getMonth() - 1);
        break;
      case '3m':
        startDate.setMonth(startDate.getMonth() - 3);
        break;
      case '6m':
        startDate.setMonth(startDate.getMonth() - 6);
        break;
      case '1y':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
    }

    // Filter pre-release versions
    const claudeFiltered = filterPreRelease(packageData.claude, includePreRelease);
    const codexFiltered = filterPreRelease(packageData.codex, includePreRelease);

    // Filter by date range
    const claudeInRange = filterByDateRange(claudeFiltered, startDate, CURRENT_DATE);
    const codexInRange = filterByDateRange(codexFiltered, startDate, CURRENT_DATE);

    // Aggregate by day
    const claudeDaily = aggregateByDay(claudeInRange);
    const codexDaily = aggregateByDay(codexInRange);

    // Get holidays in range
    const holidaysInRange = getHolidaysInRange(startDate, CURRENT_DATE, US_HOLIDAYS_2025);

    return {
      packages: [
        {
          name: PACKAGES[0],
          color: 'rgb(59, 130, 246)',
          dailyCounts: claudeDaily,
        },
        {
          name: PACKAGES[1],
          color: 'rgb(168, 85, 247)',
          dailyCounts: codexDaily,
        },
      ],
      holidays: holidaysInRange,
    };
  }, [packageData, includePreRelease, timeRange]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-950 via-neutral-900 to-neutral-950">
      {/* Header */}
      <header className="border-b border-neutral-800 bg-neutral-950/50 backdrop-blur-sm relative">
        {/* Social Icons - Top Right */}
        <div className="absolute top-4 right-4 flex items-center gap-3">
          <a
            href="https://x.com/jiangydev"
            target="_blank"
            rel="noopener noreferrer"
            className="text-neutral-400 hover:text-blue-400 transition-colors"
            aria-label="X (Twitter)"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </a>
          <a
            href="https://github.com/jiangydev/vibe-coding-cli-trends"
            target="_blank"
            rel="noopener noreferrer"
            className="text-neutral-400 hover:text-blue-400 transition-colors"
            aria-label="GitHub"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
            </svg>
          </a>
        </div>

        <div className="container mx-auto px-4 py-8">
          <h1 className="font-display text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 text-center">
            Holidays Halt AI Progress
          </h1>
          <p className="mt-4 text-center text-neutral-400 text-lg">
            Claude Code vs OpenAI Codex Release Timeline
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Controls */}
        <Card className="mb-8 p-6 border-neutral-800 bg-neutral-900/50 backdrop-blur-sm">
          <div className="flex flex-col gap-4">
            {/* Time Range Selection */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-neutral-400 mr-2">Time Range:</span>
                {(Object.keys(TIME_RANGE_LABELS) as TimeRange[]).map((range) => (
                  <Button
                    key={range}
                    variant={timeRange === range ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTimeRange(range)}
                    className={
                      timeRange === range
                        ? 'bg-blue-600 hover:bg-blue-700 text-white'
                        : 'border-neutral-700 text-neutral-400 hover:bg-neutral-800'
                    }
                  >
                    {TIME_RANGE_LABELS[range]}
                  </Button>
                ))}
              </div>

              {/* Pre-release Toggle */}
              <div className="flex items-center space-x-2">
                <Switch
                  id="pre-release"
                  checked={includePreRelease}
                  onCheckedChange={setIncludePreRelease}
                />
                <Label
                  htmlFor="pre-release"
                  className="cursor-pointer text-neutral-300"
                >
                  Include Alpha/Pre-release
                </Label>
              </div>
            </div>

            <div className="text-sm text-neutral-500">
              Data from npm public registry
            </div>
          </div>
        </Card>

        {/* Error State */}
        {error && (
          <Card className="mb-8 p-6 border-red-900/50 bg-red-950/20">
            <p className="text-red-400 text-center">Error: {error}</p>
          </Card>
        )}

        {/* Chart */}
        <ReleaseChart
          packages={chartData.packages}
          holidays={chartData.holidays}
          isLoading={isLoading}
        />

        {/* Stats */}
        {!isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
            <Card className="p-6 border-neutral-800 bg-neutral-900/50 backdrop-blur-sm text-center">
              <div className="text-3xl font-display font-bold text-blue-400">
                {chartData.packages[0]?.dailyCounts.reduce((sum, d) => sum + d.count, 0) || 0}
              </div>
              <div className="text-sm text-neutral-400 mt-2">
                Claude Code Releases ({TIME_RANGE_LABELS[timeRange]})
              </div>
            </Card>
            <Card className="p-6 border-neutral-800 bg-neutral-900/50 backdrop-blur-sm text-center">
              <div className="text-3xl font-display font-bold text-purple-400">
                {chartData.packages[1]?.dailyCounts.reduce((sum, d) => sum + d.count, 0) || 0}
              </div>
              <div className="text-sm text-neutral-400 mt-2">
                OpenAI Codex Releases ({TIME_RANGE_LABELS[timeRange]})
              </div>
            </Card>
          </div>
        )}

        {/* Conclusion Card */}
        <Card className="mt-8 p-8 border-neutral-800 bg-gradient-to-br from-neutral-900/80 to-neutral-800/80 backdrop-blur-sm shadow-glow">
          <h2 className="font-display text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 mb-4">
            Data Shows: Even Frontier AI Tools Pause During Holidays
          </h2>
          <p className="text-neutral-300 leading-relaxed">
            The release timeline clearly shows gaps during major US holidays like Thanksgiving,
            Christmas, and New Year. Engineers need rest too – even when building the AI that will
            eventually replace us.
          </p>
          <p className="text-neutral-500 text-sm mt-4">
            Hover over data points to see daily release counts.
            Red shaded regions indicate US federal holidays.
          </p>
        </Card>

        {/* Footer */}
        <footer className="mt-16 text-center text-neutral-600 text-sm">
          <p>Built with Next.js, Chart.js, and shadcn/ui</p>
          <p className="mt-2">
            Data fetched live from{' '}
            <a
              href="https://registry.npmjs.org"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 transition-colors"
            >
              npm public registry
            </a>
          </p>
        </footer>
      </main>
    </div>
  );
}
