'use client';

import { useMemo } from 'react';
import type { EChartsOption } from 'echarts';

import { Chart, useChartTheme } from '@/components/charts';
import type { SlaGaugeData } from './sla-gauge.types';

type Props = SlaGaugeData;

/** Large clean semicircle SLA compliance gauge without surrounding text clutter. */
export function SlaGaugeChart({ compliance }: Props) {
  const theme = useChartTheme();

  const option = useMemo<EChartsOption>(() => {
    return {
      animationDuration: 700,
      series: [
        {
          type: 'gauge',
          startAngle: 205,
          endAngle: -25,
          min: 0,
          max: 100,
          radius: '96%',
          center: ['50%', '64%'],
          progress: {
            show: true,
            width: 16,
            roundCap: true,
            itemStyle: {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 1,
                y2: 0,
                colorStops: [
                  { offset: 0, color: '#ef4444' },
                  { offset: 0.5, color: '#ee6731' },
                  { offset: 1, color: theme.success },
                ],
              },
            },
          },
          axisLine: {
            roundCap: true,
            lineStyle: {
              width: 16,
              color: [[1, theme.surfaceSecondary]],
            },
          },
          pointer: { show: false },
          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: { show: false },
          anchor: { show: false },
          title: { show: false },
          detail: {
            valueAnimation: true,
            formatter: '{value}%',
            color: theme.textPrimary,
            fontSize: 34,
            fontWeight: 700,
            offsetCenter: [0, '-4%'],
          },
          data: [{ value: compliance }],
        },
      ],
    };
  }, [compliance, theme]);

  return <Chart option={option} height="100%" />;
}
