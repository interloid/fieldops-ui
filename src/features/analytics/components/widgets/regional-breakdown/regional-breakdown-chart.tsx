'use client';

import { useMemo } from 'react';
import type { EChartsOption } from 'echarts';

import { Chart, chartTooltip, useChartTheme } from '@/components/charts';
import type { LifecycleStageDatum } from './regional-breakdown.types';

type Props = Readonly<{
  data: LifecycleStageDatum[];
  height?: number | string;
}>;

/** ECharts funnel chart of work-order execution stages with blue-to-teal rounded edges. */
export function RegionalBreakdownChart({ data, height = '100%' }: Props) {
  const theme = useChartTheme();

  const option = useMemo<EChartsOption>(() => {
    const FUNNEL_COLORS = [
      '#1d6fe8', // Royal Blue
      '#0ea5e9', // Sky Blue
      '#06b6d4', // Cyan
      '#0d9488', // Teal Emerald
    ];

    const maxVal = Math.max(1, ...data.map((d) => d.value));

    return {
      animationDuration: 600,
      tooltip: chartTooltip(theme, {
        trigger: 'item',
        formatter: (params: unknown) => {
          const p = params as { name?: string; value?: number };
          const val = p.value ?? 0;
          const pct = Math.round((val / maxVal) * 100);
          return `${p.name}: <b>${val}</b> (${pct}% of intake)`;
        },
      }),
      series: [
        {
          name: 'Execution',
          type: 'funnel',
          left: '12%',
          right: '12%',
          top: 14,
          bottom: 14,
          minSize: '26%',
          maxSize: '100%',
          sort: 'none',
          gap: 14,
          label: {
            show: true,
            position: 'inside',
            color: '#ffffff',
            fontSize: 12,
            fontWeight: 600,
            formatter: '{b}: {c}',
          },
          itemStyle: {
            borderJoin: 'round',
            borderWidth: 10,
          },
          data: data.map((d, i) => {
            const color = FUNNEL_COLORS[i % FUNNEL_COLORS.length];
            return {
              name: d.name,
              value: d.value,
              itemStyle: {
                color,
                borderColor: color,
              },
            };
          }),
        },
      ],
    };
  }, [data, theme]);

  return <Chart option={option} height={height} />;
}
