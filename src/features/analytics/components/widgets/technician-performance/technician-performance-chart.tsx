'use client';

import { useMemo } from 'react';
import type { EChartsOption } from 'echarts';

import { Chart, chartTooltip, useChartTheme } from '@/components/charts';
import type { TechnicianDatum } from './technician-performance.types';

type Props = Readonly<{
  data: TechnicianDatum[];
  height?: number | string;
}>;

/** Vertical bar chart for jobs per technician with teal-to-navy top-down gradient. */
export function TechnicianPerformanceChart({ data, height = '100%' }: Props) {
  const theme = useChartTheme();

  const option = useMemo<EChartsOption>(() => {
    const sorted = [...data].sort((a, b) => a.value - b.value);

    return {
      animationDuration: 550,
      grid: { top: 28, right: 16, bottom: 26, left: 16, containLabel: true },
      tooltip: chartTooltip(theme, {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        valueFormatter: (v: unknown) => `${String(v)} jobs`,
      }),
      xAxis: {
        type: 'category',
        data: sorted.map((d) => d.name.split(' ')[0]),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: theme.text,
          fontSize: 11,
          interval: 0,
          width: 44,
          overflow: 'truncate',
          ellipsis: '...',
        },
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        max: (val) => Math.max(1, Math.ceil(val.max * 1.18)),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: theme.textSecondary, fontSize: 11 },
        splitLine: { lineStyle: { color: theme.border, type: 'dashed' } },
      },
      dataZoom:
        sorted.length > 10
          ? [
              {
                type: 'inside',
                xAxisIndex: 0,
                startValue: 0,
                endValue: 9,
                zoomOnMouseWheel: false,
                moveOnMouseMove: true,
                moveOnMouseWheel: true,
              },
              {
                type: 'slider',
                xAxisIndex: 0,
                height: 6,
                bottom: 2,
                borderColor: 'transparent',
                fillerColor: theme.primary,
                handleSize: 0,
                showDetail: false,
                showDataShadow: false,
                startValue: 0,
                endValue: 9,
              },
            ]
          : undefined,
      series: [
        {
          type: 'bar',
          barMaxWidth: 32,
          barCategoryGap: '35%',
          showBackground: true,
          backgroundStyle: {
            color: theme.surfaceSecondary,
            borderRadius: [6, 6, 2, 2],
          },
          label: {
            show: true,
            position: 'top',
            color: theme.textPrimary,
            fontSize: 11,
            fontWeight: 600,
          },
          data: sorted.map((d) => ({
            value: d.value,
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
          })),
          emphasis: { disabled: true },
        },
      ],
    };
  }, [data, theme]);

  return <Chart option={option} height={height} />;
}
