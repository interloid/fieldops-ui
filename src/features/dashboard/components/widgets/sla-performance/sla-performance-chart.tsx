'use client';

import { useMemo } from 'react';
import type { EChartsOption } from 'echarts';

import { Chart, chartTooltip, useChartTheme } from '@/components/charts';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import {
  WORK_ORDER_PRIORITIES,
  type WorkOrderPriority,
} from '@/features/work-orders/data/work-orders';
import type { SlaPerformanceData } from './sla-performance.types';

type Props = Readonly<{
  data: SlaPerformanceData;
}>;

const SLA_ROWS = [
  { key: 'met', label: 'Met' },
  { key: 'onTrack', label: 'On Track' },
  { key: 'atRisk', label: 'At Risk' },
  { key: 'breached', label: 'Breached' },
  { key: 'paused', label: 'Paused' },
] as const;

type SlaKey = (typeof SLA_ROWS)[number]['key'];

/** Stacked horizontal bar chart of SLA status broken down by Priority. */
export function SlaPerformanceChart({ data }: Props) {
  const theme = useChartTheme();
  const workOrders = useWorkOrdersStore((s) => s.items);

  const matrix = useMemo(() => {
    const counts: Record<SlaKey, Record<WorkOrderPriority, number>> = {
      met: { Critical: 0, High: 0, Medium: 0, Low: 0 },
      onTrack: { Critical: 0, High: 0, Medium: 0, Low: 0 },
      atRisk: { Critical: 0, High: 0, Medium: 0, Low: 0 },
      breached: { Critical: 0, High: 0, Medium: 0, Low: 0 },
      paused: { Critical: 0, High: 0, Medium: 0, Low: 0 },
    };

    if (workOrders.length > 0) {
      for (const wo of workOrders) {
        let bucket: SlaKey = 'onTrack';
        if (wo.status === 'Completed') bucket = 'met';
        else if (wo.status === 'Overdue') bucket = 'breached';
        else if (wo.status === 'Open') bucket = 'atRisk';
        else if (!wo.technician) bucket = 'paused';
        counts[bucket][wo.priority] += 1;
      }
    } else {
      for (const seg of data.segments) {
        const key = seg.key as SlaKey;
        if (counts[key]) {
          counts[key].Medium = seg.value;
        }
      }
    }

    return counts;
  }, [workOrders, data.segments]);

  const option = useMemo<EChartsOption>(() => {
    const PRIORITY_COLORS: Record<WorkOrderPriority, string> = {
      Critical: '#ef4444',
      High: '#ee6731',
      Medium: theme.seriesPalette[0],
      Low: theme.success,
    };

    const orderedRows = [...SLA_ROWS].reverse();
    const priorities = [...WORK_ORDER_PRIORITIES].reverse();

    return {
      animationDuration: 550,
      grid: { top: 8, right: 20, bottom: 34, left: 10, containLabel: true },
      tooltip: chartTooltip(theme, {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
      }),
      legend: {
        bottom: 0,
        icon: 'circle',
        itemWidth: 8,
        itemHeight: 8,
        textStyle: { color: theme.text, fontSize: 11 },
      },
      xAxis: {
        type: 'value',
        minInterval: 1,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: theme.textSecondary, fontSize: 11 },
        splitLine: { lineStyle: { color: theme.border, type: 'dashed' } },
      },
      yAxis: {
        type: 'category',
        data: orderedRows.map((r) => r.label),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: theme.text,
          fontSize: 11,
          fontWeight: 500,
        },
      },
      series: priorities.map((priority, idx) => ({
        name: priority,
        type: 'bar' as const,
        stack: 'total',
        barMaxWidth: 28,
        data: orderedRows.map((row) => matrix[row.key][priority]),
        itemStyle: {
          color: PRIORITY_COLORS[priority],
          borderRadius:
            idx === priorities.length - 1 ? [0, 6, 6, 0] : [0, 0, 0, 0],
        },
        emphasis: { disabled: true },
      })),
    };
  }, [matrix, theme]);

  return (
    <div className="min-h-0 flex-1">
      <Chart option={option} height="100%" />
    </div>
  );
}
