'use client';

import { useMemo } from 'react';
import {
    ClipboardList,
    Timer,
    Users,
    CheckCircle2,
} from 'lucide-react';

import { FadeItem } from '@/components/ui/motion';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import { compute7DayTrend } from '@/components/ui/sparkline';

import { DashboardKpiCard } from '../../../components/ui/metric-card/dashboard-kpi-card';
import { DashboardKpiGrid } from './dashboard-kpi-grid/dashboard-kpi-grid';
import { KpiGridSkeleton } from './widget-skeletons';
import { getWorkOrderMetrics } from '../analytics';
import type { DashboardFilters } from './dashboard-filters';
import { matchesFilters } from './dashboard-filters';

type Props = Readonly<{
    filters?: DashboardFilters;
}>;

export function DashboardKpis({ filters }: Props) {
    const workOrders = useWorkOrdersStore((state) => state.items);
    const hydrated = useWorkOrdersStore((state) => state.hydrated);

    const filtered = filters
        ? workOrders.filter((o) => matchesFilters(o, filters))
        : workOrders;

    const metrics = getWorkOrderMetrics(filtered);

    // Compute technician count from filtered set
    const technicianCount = new Set(filtered.map((o) => o.technician).filter(Boolean)).size;

    // Completion rate
    const completionRate = metrics.total > 0 ? Math.round((metrics.completed / metrics.total) * 100) : 0;

    // 7-day trend series computed directly from filtered work order items
    const totalTrend = useMemo(
        () => compute7DayTrend(filtered, (wo) => wo.createdAt, { cumulative: true }),
        [filtered],
    );

    const overdueTrend = useMemo(
        () => compute7DayTrend(filtered, (wo) => wo.createdAt, { filterFn: (wo) => wo.status === 'Overdue' }),
        [filtered],
    );

    const kpis = [
        {
            title: 'Total Work Orders',
            value: metrics.total,
            icon: ClipboardList,
            variant: 'default' as const,
            chartData: totalTrend,
        },
        {
            title: 'Overdue Jobs',
            value: metrics.overdue,
            icon: Timer,
            variant: metrics.overdue > 0 ? ('danger' as const) : ('success' as const),
            trendDirection: metrics.overdue > 0 ? ('down' as const) : ('up' as const),
            chartData: overdueTrend,
        },
        {
            title: 'Active Technicians',
            value: technicianCount,
            icon: Users,
            variant: 'default' as const,
            chartType: 'bar' as const,
            chartLabel: 'Activity',
        },
        {
            title: 'Completion Rate',
            value: `${completionRate}%`,
            icon: CheckCircle2,
            variant: completionRate >= 80 ? ('success' as const) : completionRate >= 60 ? ('warning' as const) : ('danger' as const),
            trendDirection: completionRate >= 60 ? ('up' as const) : ('down' as const),
            chartType: 'pie' as const,
            chartLabel: 'Completion',
        },
    ];

    if (!hydrated) {
        return <KpiGridSkeleton cards={kpis.length} />;
    }

    return (
        <DashboardKpiGrid>
            {kpis.map((kpi) => (
                <FadeItem key={kpi.title}>
                    <DashboardKpiCard {...kpi} />
                </FadeItem>
            ))}
        </DashboardKpiGrid>
    );
}
