'use client';

import { useMemo } from 'react';

import { DashboardSection } from '@/components/ui/panel/dashboard-section';
import { useMounted } from '@/hooks/use-mounted';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import {
    matchesFilters,
    type DashboardFilters,
} from '@/features/dashboard/components/dashboard-filters';

import { RevenueChart } from './revenue-chart';
import type { RevenueDatum } from './revenue.types';

type Props = Readonly<{
    filters?: DashboardFilters;
}>;

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const PRIORITY_BONUS = {
    Critical: 500,
    High: 300,
    Medium: 200,
    Low: 150,
} as const;

export function RevenueWidget({ filters }: Props) {
    const mounted = useMounted();
    const items = useWorkOrdersStore((s) => s.items);

    const data = useMemo<RevenueDatum[]>(() => {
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

        const map = new Map<string, number>();
        for (const order of filtered) {
            const dateStr = order.due || order.scheduledDate || order.createdAt;
            if (!dateStr) continue;
            const date = new Date(dateStr);
            if (Number.isNaN(date.getTime())) continue;

            const ym = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            const estHours = order.estimatedHours ?? 3;
            const priorityBonus = PRIORITY_BONUS[order.priority] ?? 150;
            const rev = (estHours * 120 + priorityBonus) / 1000;
            map.set(ym, (map.get(ym) ?? 0) + rev);
        }

        return months.map((m) => ({
            month: m.label,
            value: Number((map.get(m.ym) ?? 0).toFixed(1)),
        }));
    }, [items, filters]);

    return (
        <DashboardSection
            title="Revenue"
            subtitle="Estimated monthly revenue (in thousands)"
        >
            <div className="min-h-0 flex-1">
                {mounted && <RevenueChart data={data} />}
            </div>
        </DashboardSection>
    );
}
