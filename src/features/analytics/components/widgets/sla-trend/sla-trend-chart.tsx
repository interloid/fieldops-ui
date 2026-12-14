'use client';

import { useMemo } from 'react';
import type { EChartsOption } from 'echarts';

import {
  Chart,
  chartTooltip,
  useChartTheme,
  withAlpha,
} from '@/components/charts';
import type { SlaTrendDatum } from './sla-trend.types';

type Props = Readonly<{
  data: SlaTrendDatum[];
}>;

/** Area/line chart of monthly SLA compliance synced with active theme. */
export function SlaTrendChart({ data }: Props) {
  const theme = useChartTheme();

  const option = useMemo<EChartsOption>(() => {
    return {
      animationDuration: 550,
      grid: { top: 24, right: 16, bottom: 28, left: 46 },
      tooltip: chartTooltip(theme, {
        trigger: 'axis',
        valueFormatter: (v: unknown) => `${String(v)}%`,
      }),
      xAxis: {
        type: 'category',
        data: data.map((d) => d.month),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: theme.text, fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: 100,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: theme.textSecondary,
          fontSize: 11,
          formatter: (v: number) => `${v}%`,
        },
        splitLine: { lineStyle: { color: theme.border, type: 'dashed' } },
      },
      series: [
        {
          name: 'SLA Compliance',
          type: 'line',
          data: data.map((d) => d.value),
          smooth: true,
          showSymbol: true,
          symbol: 'circle',
          symbolSize: 7,
          lineStyle: { width: 2.5, color: theme.seriesPalette[3] },
          itemStyle: { color: theme.seriesPalette[3] },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: withAlpha(theme.seriesPalette[3], 0.28) },
                { offset: 1, color: withAlpha(theme.seriesPalette[3], 0.0) },
              ],
            },
          },
          markLine: {
            silent: true,
            symbol: 'none',
            data: [
              {
                yAxis: 90,
                lineStyle: {
                  type: 'dashed',
                  color: theme.seriesPalette[4],
                  width: 1.4,
                },
                label: {
                  formatter: 'Target 90%',
                  position: 'insideEndTop',
                  color: theme.textSecondary,
                  fontSize: 10,
                },
              },
            ],
          },
        },
      ],
    };
  }, [data, theme]);

  return <Chart option={option} height="100%" notMerge />;
}
