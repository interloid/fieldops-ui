import type { WorkOrder } from '@/features/work-orders/data/work-orders';

export type WorkOrderMetrics = {
    total: number;
    active: number;
    open: number;
    inProgress: number;
    overdue: number;
    completed: number;

    low: number;
    medium: number;
    high: number;
    critical: number;

    accepted: number;
    unaccepted: number;
    scheduledToday: number;

    slaPercentage: number;
};

export function getWorkOrderMetrics(
    workOrders: WorkOrder[],
): WorkOrderMetrics {
    const today = new Date().toISOString().split('T')[0];

    return workOrders.reduce<WorkOrderMetrics>(
        (metrics, workOrder) => {
            metrics.total++;

            switch (workOrder.status) {
                case 'Open':
                    metrics.open++;
                    metrics.active++;
                    break;

                case 'In Progress':
                    metrics.inProgress++;
                    metrics.active++;
                    break;

                case 'Overdue':
                    metrics.overdue++;
                    metrics.active++;
                    break;

                case 'Completed':
                    metrics.completed++;
                    break;
            }

            switch (workOrder.priority) {
                case 'Low':
                    metrics.low++;
                    break;

                case 'Medium':
                    metrics.medium++;
                    break;

                case 'High':
                    metrics.high++;
                    break;

                case 'Critical':
                    metrics.critical++;
                    break;
            }

            if (
                workOrder.priority === 'Critical' &&
                workOrder.status !== 'Completed'
            ) {
                metrics.critical++;
            }

            if (workOrder.accepted) {
                metrics.accepted++;
            } else {
                metrics.unaccepted++;
            }

            if (
                workOrder.scheduledDate?.startsWith(today)
            ) {
                metrics.scheduledToday++;
            }

            return metrics;
        },
        {
            total: 0,
            active: 0,
            open: 0,
            inProgress: 0,
            overdue: 0,
            completed: 0,

            low: 0,
            medium: 0,
            high: 0,
            critical: 0,

            accepted: 0,
            unaccepted: 0,
            scheduledToday: 0,

            slaPercentage: 0
        },
    );
}
