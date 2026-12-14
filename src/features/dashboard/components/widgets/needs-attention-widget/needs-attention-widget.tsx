'use client';

import {
    AlertTriangle,
    Clock3,
    ClipboardList,
    UserX,
} from 'lucide-react';

import { DashboardSection } from '../../../../../components/ui/panel/dashboard-section';
import { ListSkeleton } from '../../widget-skeletons';
import { NeedsAttentionItem } from './needs-attention-item';

import type { NeedsAttentionItem as Item } from './needs-attention-widget.types';

type Props = Readonly<{
    overdue: number;
    critical: number;
    unaccepted: number;
    dueToday: number;
    loading?: boolean;
}>;

export function NeedsAttentionWidget({
    overdue,
    critical,
    unaccepted,
    dueToday,
    loading = false,
}: Props) {
    const items: Item[] = [
        {
            id: 'overdue',
            title: 'Overdue Jobs',
            value: overdue,
            description: 'Require immediate action',
            icon: AlertTriangle,
            severity: 'danger',
        },
        {
            id: 'critical',
            title: 'Critical Priority',
            value: critical,
            description: 'High priority work orders',
            icon: ClipboardList,
            severity: 'danger',
        },
        {
            id: 'unaccepted',
            title: 'Unaccepted Jobs',
            value: unaccepted,
            description: 'Awaiting technician acceptance',
            icon: UserX,
            severity: 'warning',
        },
        {
            id: 'today',
            title: 'Due Today',
            value: dueToday,
            description: 'Scheduled for today',
            icon: Clock3,
            severity: 'info',
        },
    ];

    return (
        <DashboardSection
            title="Needs Attention"
            subtitle="Operational issues requiring action"
            className=""
        >
            {loading ? (
                <ListSkeleton rows={items.length} />
            ) : (
                <div className="flex min-h-0 flex-1 flex-col justify-between gap-2 overflow-y-auto pr-0.5">
                    {items.map((item) => (
                        <NeedsAttentionItem
                            key={item.id}
                            item={item}
                        />
                    ))}
                </div>
            )}
        </DashboardSection>
    );
}
