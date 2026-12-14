'use client';

import { useMemo } from 'react';

import { DashboardSection } from '@/components/ui/panel/dashboard-section';
import { useMounted } from '@/hooks/use-mounted';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import {
  matchesFilters,
  type DashboardFilters,
} from '@/features/dashboard/components/dashboard-filters';

import { TechnicianPerformanceChart } from './technician-performance-chart';
import type { TechnicianDatum } from './technician-performance.types';

type Props = Readonly<{
  filters?: DashboardFilters;
}>;

export function TechnicianPerformanceWidget({ filters }: Props) {
  const mounted = useMounted();
  const items = useWorkOrdersStore((s) => s.items);

  const data = useMemo<TechnicianDatum[]>(() => {
    const filtered = filters
      ? items.filter((o) => matchesFilters(o, filters))
      : items;

    const counts = new Map<string, number>();
    for (const order of filtered) {
      const tech = order.technician?.trim();
      if (!tech) continue;
      counts.set(tech, (counts.get(tech) ?? 0) + 1);
    }
    return Array.from(counts, ([name, value]) => ({ name, value })).sort(
      (a, b) => a.value - b.value
    );
  }, [items, filters]);

  return (
    <DashboardSection
      title="Jobs by Technician"
      subtitle="Workload distribution across the team"
    >
      <div className="min-h-0 flex-1">
        {mounted && data.length > 0 ? (
          <TechnicianPerformanceChart data={data} height="100%" />
        ) : (
          mounted && (
            <div className="flex h-full items-center justify-center text-sm text-(--text-secondary)">
              No technician jobs match filters.
            </div>
          )
        )}
      </div>
    </DashboardSection>
  );
}
