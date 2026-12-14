'use client';

import { ShieldCheck, Timer, ClipboardCheck, Users } from 'lucide-react';
import { useEffect, useMemo } from 'react';

import { StatCard } from '@/components/ui/stat-card';
import { FadeItem, Stagger } from '@/components/ui/motion';
import { autoGridStyle } from '@/components/ui/auto-grid';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import { useSlaStore } from '@/store/sla-store';
import { getWorkOrderMetrics } from '@/features/dashboard/analytics';
import {
    matchesFilters,
    type DashboardFilters,
} from '@/features/dashboard/components/dashboard-filters';

type Props = Readonly<{
    filters?: DashboardFilters;
}>;

export function AnalyticsKpisWidget({ filters }: Props) {
    const rawWorkOrders = useWorkOrdersStore((s) => s.items);
    const summary = useSlaStore((s) => s.summary);
    const fetchSummary = useSlaStore((s) => s.fetchSummary);

    useEffect(() => {
        void fetchSummary();
    }, [fetchSummary]);

    const workOrders = useMemo(() => {
        return filters
            ? rawWorkOrders.filter((o) => matchesFilters(o, filters))
            : rawWorkOrders;
    }, [rawWorkOrders, filters]);

    const metrics = getWorkOrderMetrics(workOrders);

    // Average resolution time: estimate from completed orders with resolvedAt
    const completed = workOrders.filter((o) => o.resolvedAt && o.createdAt);
    const avgResolutionMs =
        completed.length > 0
            ? completed.reduce((sum, o) => {
                  const diff =
                      new Date(o.resolvedAt!).getTime() -
                      new Date(o.createdAt).getTime();
                  return sum + diff;
              }, 0) / completed.length
            : null;
    const avgResolutionHrs =
        avgResolutionMs !== null
            ? (avgResolutionMs / 3_600_000).toFixed(1)
            : '—';

    // Active technicians count
    const techCount = new Set(
        workOrders.map((o) => o.technician).filter(Boolean),
    ).size;

    const slaCompliance = summary && !filters ? summary.compliance : metrics.slaPercentage;

    const kpis = [
        {
            title: 'Total Work Orders',
            value: String(metrics.total),
            change: `${metrics.completed} completed`,
            icon: ClipboardCheck,
        },
        {
            title: 'Avg Resolution',
            value: `${avgResolutionHrs}h`,
            change: metrics.overdue > 0 ? `-${metrics.overdue} overdue` : 'On track',
            icon: Timer,
        },
        {
            title: 'SLA Compliance',
            value: `${slaCompliance.toFixed(1)}%`,
            change: slaCompliance >= 90 ? '+On target' : '-Below target',
            icon: ShieldCheck,
        },
        {
            title: 'Active Technicians',
            value: String(techCount),
            change: `${metrics.inProgress} in progress`,
            icon: Users,
        },
    ];

    return (
        <Stagger style={autoGridStyle(230)}>
            {kpis.map((kpi) => (
                <FadeItem key={kpi.title}>
                    <StatCard {...kpi} />
                </FadeItem>
            ))}
        </Stagger>
    );
}
