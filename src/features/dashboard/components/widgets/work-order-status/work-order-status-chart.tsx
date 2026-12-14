'use client';

import { useMemo } from 'react';
import type { EChartsOption } from 'echarts';

import {
  Chart,
  chartTooltip,
  useChartTheme,
  withAlpha,
} from '@/components/charts';
import type { WorkOrderStatusChartData } from './work-order-status.types';

type Props = Readonly<{
  data: WorkOrderStatusChartData[];
}>;

export function WorkOrderStatusChart({ data }: Props) {
  const theme = useChartTheme();
  const hasData = data.some((d) => d.value > 0);
  const total = data.reduce((sum, d) => sum + d.value, 0);

  const option = useMemo<EChartsOption>(() => {
    const STATUS_COLORS: Record<string, string> = {
      Open: theme.seriesPalette[0],
      'In Progress': theme.seriesPalette[4],
      Overdue: theme.seriesPalette[1],
      Completed: theme.seriesPalette[2],
    };

    return {
      animationDuration: 550,
      grid: {
        top: 28,
        right: 16,
        bottom: 28,
        left: 34,
      },
      tooltip: chartTooltip(theme, {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        valueFormatter: (v: unknown) => {
          const count = Number(v ?? 0);
          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
          return `${count} orders (${pct}%)`;
        },
      }),
      xAxis: {
        type: 'category',
        data: data.map((item) => item.name),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: theme.text,
          fontSize: 11,
          fontWeight: 500,
        },
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: theme.textSecondary,
          fontSize: 11,
        },
        splitLine: {
          lineStyle: {
            color: theme.border,
            type: 'dashed',
          },
        },
      },
      series: [
        {
          name: 'Work Orders',
          type: 'bar',
          barMaxWidth: 44,
          showBackground: true,
          backgroundStyle: {
            color: withAlpha(theme.primary, 0.05),
            borderRadius: [8, 8, 4, 4],
          },
          label: {
            show: true,
            position: 'top',
            color: theme.textPrimary,
            fontSize: 11,
            fontWeight: 600,
            formatter: (params) => {
              const val = Number(params.value ?? 0);
              return val > 0 ? `${val}` : '';
            },
          },
          data: data.map((item) => {
            const baseColor = STATUS_COLORS[item.name] ?? theme.primary;
            return {
              value: item.value,
              name: item.name,
              itemStyle: {
                color: {
                  type: 'linear',
                  x: 0,
                  y: 0,
                  x2: 0,
                  y2: 1,
                  colorStops: [
                    { offset: 0, color: baseColor },
                    { offset: 1, color: withAlpha(baseColor, 0.5) },
                  ],
                },
                borderRadius: [8, 8, 2, 2],
              },
            };
          }),
          markLine:
            total > 0
              ? {
                  silent: true,
                  symbol: 'none',
                  lineStyle: {
                    type: 'dashed',
                    color: theme.textSecondary,
                    width: 1.2,
                  },
                  label: {
                    formatter: 'Avg',
                    position: 'insideEndTop',
                    color: theme.textSecondary,
                    fontSize: 10,
                  },
                  data: [{ type: 'average' }],
                }
              : undefined,
          emphasis: { disabled: true },
        },
      ],
    };
  }, [data, total, theme]);

  return (
    <div className="min-h-0 flex-1">
      {hasData ? (
        <Chart option={option} height="100%" />
      ) : (
        <div className="flex h-full items-center justify-center text-sm text-(--text-secondary)">
          No work orders match these filters.
        </div>
      )}
    </div>
  );
}
