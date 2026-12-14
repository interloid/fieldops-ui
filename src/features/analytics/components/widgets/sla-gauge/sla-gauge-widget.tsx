'use client';

import { useMemo } from 'react';

import { DashboardSection } from '@/components/ui/panel/dashboard-section';
import { useMounted } from '@/hooks/use-mounted';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import {
    matchesFilters,
    type DashboardFilters,
} from '@/features/dashboard/components/dashboard-filters';

import { SlaGaugeChart } from './sla-gauge-chart';

type Props = Readonly<{
    filters?: DashboardFilters;
}>;

/**
 * Overall SLA compliance as a radial gauge — the single headline health
 * number for the analytics view, colour-graded against the 90% target.
 */
export function SlaGaugeWidget({ filters }: Props) {
    const mounted = useMounted();
    const items = useWorkOrdersStore((s) => s.items);

    const compliance = useMemo(() => {
        const filtered = filters ? items.filter((o) => matchesFilters(o, filters)) : items;
        if (filtered.length === 0) return 100;
        const met = filtered.filter((o) => o.status !== 'Overdue').length;
        return Math.round((met / filtered.length) * 100);
    }, [items, filters]);

    return (
        <DashboardSection
            title="SLA Compliance"
            subtitle="On-time completion rate"
        >
            <div className="min-h-0 flex-1">
                {mounted && <SlaGaugeChart compliance={compliance} />}
            </div>
        </DashboardSection>
    );
}
