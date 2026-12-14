import { useMemo } from 'react';

import { DashboardFilters, matchesFilters } from '../dashboard-filters';
import { DashboardKpis } from '../dashboard-kpis';
import { ResizableTile } from '../resizable-tile';

import { RecentWorkOrdersWidget } from '../widgets/recent-work-orders';
import { WorkOrderStatusWidget } from '../widgets/work-order-status';
import { NeedsAttentionWidget } from '../widgets/needs-attention-widget';
import { SlaPerformanceWidget } from '../widgets/sla-performance';

import { useWorkOrdersStore } from '@/store/work-orders-store';
import { getWorkOrderMetrics, WorkOrderMetrics } from '../../analytics';
import { PriorityBreakdownWidget } from '../widgets/priority-breakdown';

type DashboardOverviewProps = Readonly<{
    filters: DashboardFilters;
    metrics: WorkOrderMetrics;
}>;

export function DashboardOverview({
    filters,
}: DashboardOverviewProps) {
    const workOrders = useWorkOrdersStore((state) => state.items);
    const hydrated = useWorkOrdersStore((state) => state.hydrated);
    const loading = !hydrated;

    // Apply active filters to all widgets
    const filtered = useMemo(
        () => workOrders.filter((o) => matchesFilters(o, filters)),
        [workOrders, filters],
    );

    const metrics = useMemo(() => getWorkOrderMetrics(filtered), [filtered]);

    return (
        <>
            <div data-widget="Key Metrics">
                <DashboardKpis filters={filters} />
            </div>

            <div className="grid grid-cols-12 gap-3">
                <ResizableTile id="recent-work-orders">
                    <RecentWorkOrdersWidget
                        filters={filters}
                        loading={loading}
                    />
                </ResizableTile>
                <ResizableTile id="needs-attention">
                    <NeedsAttentionWidget
                        overdue={metrics.overdue}
                        critical={metrics.critical}
                        unaccepted={metrics.unaccepted}
                        dueToday={metrics.scheduledToday}
                        loading={loading}
                    />
                </ResizableTile>
                <ResizableTile id="work-order-status">
                    <WorkOrderStatusWidget metrics={metrics} loading={loading} />
                </ResizableTile>
                <ResizableTile id="sla-performance">
                    <SlaPerformanceWidget />
                </ResizableTile>
                <ResizableTile id="priority-breakdown">
                    <PriorityBreakdownWidget
                        metrics={metrics}
                        loading={loading}
                    />
                </ResizableTile>
            </div>
        </>
    );
}
