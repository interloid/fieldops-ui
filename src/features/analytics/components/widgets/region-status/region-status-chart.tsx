'use client';

import { useMemo } from 'react';
import type { EChartsOption } from 'echarts';

import {
  Chart,
  chartTooltip,
  useChartTheme,
  withAlpha,
} from '@/components/charts';
import {
  SERVICE_TYPES,
  WORK_ORDER_PRIORITIES,
} from '@/features/work-orders/data/work-orders';
import type { PriorityHeatmapCell } from './region-status.types';

type Props = Readonly<{
  data: PriorityHeatmapCell[];
  height?: number | string;
}>;

/** Service Type × Priority heatmap with Prism violet-to-magenta color scale. */
export function RegionStatusChart({ data, height = '100%' }: Props) {
  const theme = useChartTheme();

  const option = useMemo<EChartsOption>(() => {
    const serviceTypes = [...SERVICE_TYPES];
    const priorities = [...WORK_ORDER_PRIORITIES];
    const maxCount = Math.max(1, ...data.map((d) => d.count));

    const seriesData = data.map((cell) => [
      serviceTypes.indexOf(cell.serviceType as (typeof SERVICE_TYPES)[number]),
      priorities.indexOf(
        cell.priority as (typeof WORK_ORDER_PRIORITIES)[number]
      ),
      cell.count,
    ]);

    return {
      animationDuration: 550,
      grid: { top: 10, right: 16, bottom: 32, left: 68 },
      tooltip: chartTooltip(theme, {
        position: 'top',
        formatter: (params: unknown) => {
          const p = params as { value?: [number, number, number] };
          const [sx, py, val] = p.value ?? [0, 0, 0];
          return `${serviceTypes[sx]} · ${priorities[py]}: <b>${val}</b> orders`;
        },
      }),
      xAxis: {
        type: 'category',
        data: serviceTypes,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: theme.text, fontSize: 11 },
        splitArea: { show: false },
      },
      yAxis: {
        type: 'category',
        data: priorities,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: theme.text, fontSize: 11 },
        splitArea: { show: false },
      },
      visualMap: {
        min: 0,
        max: maxCount,
        show: false,
        inRange: {
          color: [
            theme.surfaceSecondary,
            '#01b39c',
            '#47c0bc',
          ],
        },
      },
      series: [
        {
          name: 'Workload',
          type: 'heatmap',
          data: seriesData,
          label: {
            show: true,
            color: theme.textPrimary,
            fontSize: 11,
            fontWeight: 600,
            formatter: (params: unknown) => {
              const p = params as { value?: [number, number, number] };
              const val = p.value?.[2] ?? 0;
              return val > 0 ? String(val) : '·';
            },
          },
          itemStyle: {
            borderRadius: 6,
            borderColor: theme.surface,
            borderWidth: 3,
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 8,
              shadowColor: withAlpha(theme.seriesPalette[1], 0.35),
            },
          },
        },
      ],
    };
  }, [data, theme]);

  return <Chart option={option} height={height} />;
}
