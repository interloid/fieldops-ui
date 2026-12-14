'use client';

import { useMemo } from 'react';
import type { EChartsOption } from 'echarts';

import { Chart, chartTooltip, useChartTheme } from '@/components/charts';
import { SERVICE_TYPES } from '@/features/work-orders/data/work-orders';
import type { ServiceTypeDatum } from './service-type.types';

type Props = Readonly<{
  data: ServiceTypeDatum[];
}>;

/** Full-size clean donut chart without inside text, synced with active theme. */
export function ServiceTypeChart({ data }: Props) {
  const theme = useChartTheme();

  const colorFor = useMemo(
    () => (name: string) => {
      const known = SERVICE_TYPES.indexOf(name as never);
      const idx =
        known >= 0
          ? known
          : Math.max(
              0,
              data.findIndex((d) => d.name === name)
            );
      return theme.seriesPalette[idx % theme.seriesPalette.length];
    },
    [data, theme.seriesPalette]
  );

  const option = useMemo<EChartsOption>(() => {
    return {
      animationDuration: 550,
      tooltip: chartTooltip(theme, {
        trigger: 'item',
        formatter: (params: unknown) => {
          const p = params as {
            name?: string;
            value?: number;
            percent?: number;
          };
          return `${p.name}: <b>${p.value ?? 0}</b> (${p.percent ?? 0}%)`;
        },
      }),
      legend: {
        bottom: 0,
        icon: 'circle',
        itemWidth: 8,
        itemHeight: 8,
        textStyle: { color: theme.text, fontSize: 11 },
      },
      series: [
        {
          type: 'pie',
          radius: ['52%', '84%'],
          center: ['50%', '44%'],
          avoidLabelOverlap: true,
          itemStyle: {
            borderRadius: 5,
            borderColor: theme.surface,
            borderWidth: 2,
          },
          label: { show: false },
          labelLine: { show: false },
          emphasis: { scale: true, scaleSize: 4 },
          data: data.map((d) => ({
            value: d.value,
            name: d.name,
            itemStyle: { color: colorFor(d.name) },
          })),
        },
      ],
    };
  }, [data, theme, colorFor]);

  return <Chart option={option} height="100%" />;
}
