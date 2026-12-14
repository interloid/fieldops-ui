'use client';

import { useMemo } from 'react';
import { AlertTriangle, ClipboardList, Clock, Loader } from 'lucide-react';

import { StatCard } from '@/components/ui/stat-card';
import { FadeItem, Stagger } from '@/components/ui/motion';
import { autoGridStyle } from '@/components/ui/auto-grid';
import { useMounted } from '@/hooks/use-mounted';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import { compute7DayTrend } from '@/components/ui/sparkline';

export function WorkOrdersKpis() {
    const mounted = useMounted();
    const items = useWorkOrdersStore((s) => s.items);

    const totalTrend = useMemo(
        () => compute7DayTrend(items, (wo) => wo.createdAt, { cumulative: true }),
        [items],
    );
    const openTrend = useMemo(
        () => compute7DayTrend(items, (wo) => wo.createdAt, { filterFn: (wo) => wo.status === 'Open' }),
        [items],
    );
    const inProgressTrend = useMemo(
        () => compute7DayTrend(items, (wo) => wo.createdAt, { filterFn: (wo) => wo.status === 'In Progress' }),
        [items],
    );
    const overdueTrend = useMemo(
        () => compute7DayTrend(items, (wo) => wo.createdAt, { filterFn: (wo) => wo.status === 'Overdue' }),
        [items],
    );

    const count = (status: string) =>
        mounted ? String(items.filter((wo) => wo.status === status).length) : '—';

    const kpis = [
        {
            title: 'Total Work Orders',
            value: mounted ? String(items.length) : '—',
            icon: ClipboardList,
            tone: 'primary' as const,
            chartData: mounted ? totalTrend : undefined,
        },
        {
            title: 'Open',
            value: count('Open'),
            icon: Clock,
            tone: 'info' as const,
            chartData: mounted ? openTrend : undefined,
        },
        {
            title: 'In Progress',
            value: count('In Progress'),
            icon: Loader,
            tone: 'warning' as const,
            chartData: mounted ? inProgressTrend : undefined,
        },
        {
            title: 'Overdue',
            value: count('Overdue'),
            icon: AlertTriangle,
            tone: 'danger' as const,
            chartData: mounted ? overdueTrend : undefined,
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
