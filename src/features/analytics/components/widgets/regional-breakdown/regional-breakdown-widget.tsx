'use client';

import { useMemo } from 'react';

import { DashboardSection } from '@/components/ui/panel/dashboard-section';
import { useMounted } from '@/hooks/use-mounted';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import {
  matchesFilters,
  type DashboardFilters,
} from '@/features/dashboard/components/dashboard-filters';

import { RegionalBreakdownChart } from './regional-breakdown-chart';
import type { LifecycleStageDatum } from './regional-breakdown.types';

type Props = Readonly<{
  filters?: DashboardFilters;
}>;

/** Work-order execution funnel from intake through on-time completion. */
export function RegionalBreakdownWidget({ filters }: Props) {
  const mounted = useMounted();
  const items = useWorkOrdersStore((s) => s.items);

  const data = useMemo<LifecycleStageDatum[]>(() => {
    const filtered = filters
      ? items.filter((o) => matchesFilters(o, filters))
      : items;

    if (filtered.length === 0) return [];

    const total = filtered.length;
    const assigned = filtered.filter((o) =>
      Boolean(o.technician?.trim())
    ).length;
    const activeOrDone = filtered.filter(
      (o) => o.status === 'In Progress' || o.status === 'Completed'
    ).length;
    const completed = filtered.filter((o) => o.status === 'Completed').length;

    return [
      { name: 'Total Intake', value: total },
      { name: 'Dispatched', value: assigned },
      { name: 'Active / Resolved', value: activeOrDone },
      { name: 'Completed', value: completed },
    ];
  }, [items, filters]);

  return (
    <DashboardSection
      title="Execution Funnel"
      subtitle="Conversion from intake to completion"
    >
      <div className="min-h-0 flex-1">
        {mounted && data.length > 0 ? (
          <RegionalBreakdownChart data={data} height="100%" />
        ) : (
          mounted && (
            <div className="flex h-full items-center justify-center text-sm text-(--text-secondary)">
              No execution data matches filters.
            </div>
          )
        )}
      </div>
    </DashboardSection>
  );
}
