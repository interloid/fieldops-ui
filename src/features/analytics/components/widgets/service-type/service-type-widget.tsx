'use client';

import { useMemo } from 'react';

import { DashboardSection } from '@/components/ui/panel/dashboard-section';
import { useMounted } from '@/hooks/use-mounted';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import {
    matchesFilters,
    type DashboardFilters,
} from '@/features/dashboard/components/dashboard-filters';

import { ServiceTypeChart } from './service-type-chart';
import type { ServiceTypeDatum } from './service-type.types';

type Props = Readonly<{
    filters?: DashboardFilters;
}>;

/** Mix of work by service type — a donut showing where field effort goes. */
export function ServiceTypeWidget({ filters }: Props) {
    const mounted = useMounted();
    const items = useWorkOrdersStore((s) => s.items);

    const data = useMemo<ServiceTypeDatum[]>(() => {
        const filtered = filters ? items.filter((o) => matchesFilters(o, filters)) : items;

        const counts = new Map<string, number>();
        for (const order of filtered) {
            const type = order.serviceType ?? 'Other';
            counts.set(type, (counts.get(type) ?? 0) + 1);
        }
        return Array.from(counts, ([name, value]) => ({ name, value })).sort(
            (a, b) => b.value - a.value,
        );
    }, [items, filters]);

    return (
        <DashboardSection
            title="Service Type Mix"
            subtitle="Distribution of work by service type"
        >
            <div className="min-h-0 flex-1">
                {mounted && data.length > 0 ? (
                    <ServiceTypeChart data={data} />
                ) : (
                    mounted && (
                        <div className="flex h-full items-center justify-center text-sm text-(--text-secondary)">
                            No service data matches filters.
                        </div>
                    )
                )}
            </div>
        </DashboardSection>
    );
}
