'use client';

import { useMemo } from 'react';

import { DashboardSection } from '@/components/ui/panel/dashboard-section';
import { useMounted } from '@/hooks/use-mounted';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import {
  SERVICE_TYPES,
  WORK_ORDER_PRIORITIES,
} from '@/features/work-orders/data/work-orders';
import {
  matchesFilters,
  type DashboardFilters,
} from '@/features/dashboard/components/dashboard-filters';

import { RegionStatusChart } from './region-status-chart';
import type { PriorityHeatmapCell } from './region-status.types';

type Props = Readonly<{
  filters?: DashboardFilters;
}>;

/**
 * Service Type × Priority heatmap — highlights which service categories
 * carry the heaviest Critical/High priority workload at a glance.
 */
export function RegionStatusWidget({ filters }: Props) {
  const mounted = useMounted();
  const items = useWorkOrdersStore((s) => s.items);

  const data = useMemo<PriorityHeatmapCell[]>(() => {
    const filtered = filters
      ? items.filter((o) => matchesFilters(o, filters))
      : items;

    const counts = new Map<string, number>();
    for (const order of filtered) {
      const st = order.serviceType ?? 'Other';
      const key = `${st}::${order.priority}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }

    const cells: PriorityHeatmapCell[] = [];
    for (const st of SERVICE_TYPES) {
      for (const prio of WORK_ORDER_PRIORITIES) {
        cells.push({
          serviceType: st,
          priority: prio,
          count: counts.get(`${st}::${prio}`) ?? 0,
        });
      }
    }
    return cells;
  }, [items, filters]);

  const hasData = data.some((d) => d.count > 0);

  return (
    <DashboardSection
      title="Service × Priority Matrix"
      subtitle="Workload intensity across service types and priority"
    >
      <div className="min-h-0 flex-1">
        {mounted && hasData ? (
          <RegionStatusChart data={data} height="100%" />
        ) : (
          mounted && (
            <div className="flex h-full items-center justify-center text-sm text-(--text-secondary)">
              No matrix data matches filters.
            </div>
          )
        )}
      </div>
    </DashboardSection>
  );
}
