import type { BadgeVariant } from '@/components/ui/badge';

import type { WorkOrderPriority, WorkOrderStatus } from '../data/work-orders';

export const statusVariant: Record<WorkOrderStatus, BadgeVariant> = {
    Open: 'primary',
    'In Progress': 'warning',
    Overdue: 'danger',
    Completed: 'success',
};

export const priorityVariant: Record<WorkOrderPriority, BadgeVariant> = {
    Low: 'neutral',
    Medium: 'primary',
    High: 'warning',
    Critical: 'danger',
};
