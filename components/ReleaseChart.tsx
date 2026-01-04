'use client';

/**
 * ReleaseChart Component
 *
 * Displays npm package release timeline with holiday annotations.
 * Features:
 * - Line chart for daily release counts
 * - Holiday annotations with vertical lines and shaded regions
 * - Interactive tooltips showing version details
 */

import { useEffect, useRef, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ScriptableContext,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import annotationPlugin from 'chartjs-plugin-annotation';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { DailyReleaseCount } from '@/lib/npm-data';
import type { Holiday } from '@/lib/holidays';

// Register Chart.js plugins
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  annotationPlugin
);

interface PackageData {
  name: string;
  color: string;
  dailyCounts: DailyReleaseCount[];
}

interface ReleaseChartProps {
  packages: PackageData[];
  holidays: Holiday[];
  isLoading?: boolean;
}

const CLAUDE_COLOR = 'rgb(59, 130, 246)'; // Blue-500
const CLAUDE_GLOW = 'rgba(59, 130, 246, 0.3)';
const CODEX_COLOR = 'rgb(168, 85, 247)'; // Purple-500
const CODEX_GLOW = 'rgba(168, 85, 247, 0.3)';

export function ReleaseChart({ packages, holidays, isLoading }: ReleaseChartProps) {
  const chartRef = useRef<any>(null);

  if (isLoading) {
    return (
      <Card className="p-6 border-neutral-800 bg-gradient-to-br from-neutral-950 to-neutral-900">
        <Skeleton className="h-[500px] w-full bg-neutral-900" />
      </Card>
    );
  }

  if (packages.length === 0) {
    return (
      <Card className="p-6 border-neutral-800 bg-gradient-to-br from-neutral-950 to-neutral-900">
        <p className="text-center text-neutral-500">No data available</p>
      </Card>
    );
  }

  // Combine all dates for x-axis
  const allDates = Array.from(
    new Set(
      packages.flatMap((p) => p.dailyCounts.map((d) => d.date))
    )
  ).sort();

  // Create dataset for line chart (daily counts)
  const datasets: any[] = [];

  packages.forEach((pkg) => {
    const isClaude = pkg.name.includes('claude');
    const baseColor = isClaude ? CLAUDE_COLOR : CODEX_COLOR;
    const glowColor = isClaude ? CLAUDE_GLOW : CODEX_GLOW;

    // Line chart: daily release counts
    datasets.push({
      type: 'line',
      label: pkg.name,
      data: allDates.map((date) => {
        const dayData = pkg.dailyCounts.find((d) => d.date === date);
        return dayData?.count || 0;
      }),
      borderColor: baseColor,
      backgroundColor: (context: ScriptableContext<'line'>) => {
        const ctx = context.chart.ctx;
        const gradient = ctx.createLinearGradient(0, 0, 0, 400);
        gradient.addColorStop(0, glowColor);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        return gradient;
      },
      borderWidth: 2,
      fill: true,
      tension: 0.3,
      pointRadius: 0,
      pointHoverRadius: 6,
      yAxisID: 'y',
    });
  });

  // Holiday annotations
  const annotations: Record<string, any> = {};

  holidays.forEach((holiday, index) => {
    const xMin = holiday.startDate;
    const xMax = holiday.endDate;

    annotations[`holiday-${index}`] = {
      type: 'box',
      xMin,
      xMax,
      yMin: 0,
      yMax: 'max',
      backgroundColor: 'rgba(255, 100, 100, 0.05)',
      borderColor: 'rgba(255, 100, 100, 0.3)',
      borderWidth: 1,
      borderDash: [5, 5],
    };

    annotations[`holiday-line-${index}`] = {
      type: 'line',
      xMin,
      xMax,
      yMin: 0,
      yMax: 'max',
      borderColor: 'rgba(255, 100, 100, 0.2)',
      borderWidth: 1,
    };

    // Add label at top of chart
    annotations[`holiday-label-${index}`] = {
      type: 'label',
      xValue: xMin,
      yValue: 'max',
      backgroundColor: 'rgba(239, 68, 68, 0.8)',
      borderColor: 'rgb(239, 68, 68)',
      borderWidth: 1,
      borderRadius: 4,
      color: '#fff',
      font: {
        size: 10,
        weight: 'bold',
      },
      content: [holiday.name, holiday.humorLabel],
      padding: 6,
      position: {
        x: 'start',
        y: 'end',
      },
      yAdjust: -10,
    };
  });

  const chartData = {
    labels: allDates,
    datasets,
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
        labels: {
          color: 'rgb(156, 163, 175)',
          font: {
            size: 11,
          },
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(17, 24, 39, 0.95)',
        titleColor: 'rgb(229, 231, 235)',
        bodyColor: 'rgb(156, 163, 175)',
        borderColor: 'rgb(55, 65, 81)',
        borderWidth: 1,
        padding: 12,
        displayColors: true,
        callbacks: {
          title: (items: any) => {
            const date = items[0]?.label;
            if (!date) return '';
            const d = new Date(date);
            return d.toLocaleDateString('en-US', {
              weekday: 'short',
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            });
          },
          label: (context: any) => {
            const raw = context.raw as any;
            const dataset = context.dataset;

            if (typeof raw === 'number') {
              return `${dataset.label}: ${raw} release${raw !== 1 ? 's' : ''}`;
            }

            return '';
          },
        },
      },
      annotation: {
        annotations,
      },
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(75, 85, 99, 0.2)',
        },
        ticks: {
          color: 'rgb(107, 114, 128)',
          maxTicksLimit: 12,
          maxRotation: 0,
        },
      },
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(75, 85, 99, 0.2)',
        },
        ticks: {
          color: 'rgb(107, 114, 128)',
          stepSize: 1,
          precision: 0,
        },
        title: {
          display: true,
          text: 'Releases per Day',
          color: 'rgb(107, 114, 128)',
          font: {
            size: 11,
          },
        },
      },
    },
  };

  return (
    <Card className="p-6 border-neutral-800 bg-gradient-to-br from-neutral-950 to-neutral-900 shadow-2xl shadow-black/50">
      <div className="h-[500px]">
        <Line ref={chartRef} data={chartData} options={chartOptions} />
      </div>
    </Card>
  );
}
