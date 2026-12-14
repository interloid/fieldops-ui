'use client';

import { useMemo } from 'react';
import type { EChartsOption } from 'echarts';

import { Chart, chartTooltip, useChartTheme } from '@/components/charts';
import type { RevenueDatum } from './revenue.types';

type Props = Readonly<{
  data: RevenueDatum[];
}>;

/** Monthly revenue gradient bar chart with smoothed pace trend line. */
export function RevenueChart({ data }: Props) {
  const theme = useChartTheme();

  const paceLine = useMemo(() => {
    return data.map((_, idx) => {
      const start = Math.max(0, idx - 1);
      const slice = data.slice(start, idx + 1);
      const avg =
        slice.reduce((sum, item) => sum + item.value, 0) /
        Math.max(1, slice.length);
      return Math.round(avg * 10) / 10;
    });
  }, [data]);

  const option = useMemo<EChartsOption>(() => {
    return {
      animationDuration: 550,
      grid: { top: 28, right: 16, bottom: 28, left: 48 },
      tooltip: chartTooltip(theme, {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        valueFormatter: (v: unknown) => `$${v}K`,
      }),
      legend: {
        top: 0,
        right: 8,
        itemWidth: 10,
        itemHeight: 10,
        textStyle: { color: theme.text, fontSize: 11 },
      },
      xAxis: {
        type: 'category',
        data: data.map((d) => d.month),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: theme.text, fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: theme.textSecondary,
          fontSize: 11,
          formatter: (v: number) => `$${v}K`,
        },
        splitLine: {
          lineStyle: { color: theme.border, type: 'dashed' },
        },
      },
      series: [
        {
          name: 'Revenue',
          type: 'bar',
          data: data.map((d) => d.value),
          barMaxWidth: 32,
          itemStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: '#00b49d' },
                { offset: 1, color: '#04485a' },
              ],
            },
            borderRadius: [6, 6, 2, 2],
          },
          emphasis: { disabled: true },
        },
        {
          name: 'Pace',
          type: 'line',
          data: paceLine,
          smooth: true,
          symbol: 'none',
          lineStyle: {
            width: 2,
            color: theme.seriesPalette[1],
          },
          itemStyle: {
            color: theme.seriesPalette[1],
          },
        },
      ],
    };
  }, [data, paceLine, theme]);

  return <Chart option={option} height="100%" />;
}
