'use client';

import { useMemo } from 'react';

import { DashboardSection } from '@/components/ui/panel/dashboard-section';
import { useMounted } from '@/hooks/use-mounted';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import {
    matchesFilters,
    type DashboardFilters,
} from '@/features/dashboard/components/dashboard-filters';

import { SlaTrendChart } from './sla-trend-chart';
import type { SlaTrendDatum } from './sla-trend.types';

type Props = Readonly<{
    filters?: DashboardFilters;
}>;

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function SlaTrendWidget({ filters }: Props) {
    const mounted = useMounted();
    const items = useWorkOrdersStore((s) => s.items);

    const data = useMemo<SlaTrendDatum[]>(() => {
        // Multi-month trend requires historical months, so ignore day-based range truncation
        // while preserving search, status, priority, region, and service type filters.
        const trendFilters: DashboardFilters | undefined = filters
            ? { ...filters, range: 'all' }
            : undefined;

        const filtered = trendFilters
            ? items.filter((o) => matchesFilters(o, trendFilters))
            : items;

        const anchor = new Date();
        for (const order of filtered) {
            const dateStr = order.due || order.scheduledDate || order.createdAt;
            if (dateStr) {
                const date = new Date(dateStr);
                if (!Number.isNaN(date.getTime()) && date > anchor) {
                    anchor.setTime(date.getTime());
                }
            }
        }

        const months: { ym: string; label: string }[] = [];
        for (let i = 5; i >= 0; i--) {
            const d = new Date(anchor.getFullYear(), anchor.getMonth() - i, 1);
            months.push({
                ym: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
                label: MONTH_NAMES[d.getMonth()],
            });
        }

        const totalMap = new Map<string, number>();
        const metMap = new Map<string, number>();

        for (const order of filtered) {
            // SLA compliance is measured against the SLA due date (falling back to scheduled / created)
            const dateStr = order.due || order.scheduledDate || order.createdAt;
            if (!dateStr) continue;
            const date = new Date(dateStr);
            if (Number.isNaN(date.getTime())) continue;

            const ym = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            totalMap.set(ym, (totalMap.get(ym) ?? 0) + 1);
            if (order.status !== 'Overdue') {
                metMap.set(ym, (metMap.get(ym) ?? 0) + 1);
            }
        }

        return months.map((m) => {
            const total = totalMap.get(m.ym) ?? 0;
            const met = metMap.get(m.ym) ?? 0;
            return {
                month: m.label,
                value: total > 0 ? Math.round((met / total) * 100) : 100,
            };
        });
    }, [items, filters]);

    return (
        <DashboardSection
            title="SLA Compliance Trend"
            subtitle="Monthly on-time performance"
        >
            <div className="min-h-0 flex-1">
                {mounted && <SlaTrendChart data={data} />}
            </div>
        </DashboardSection>
    );
}
