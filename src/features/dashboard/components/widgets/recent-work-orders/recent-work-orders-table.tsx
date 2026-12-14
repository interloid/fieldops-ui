'use client';

import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useMounted } from '@/hooks/use-mounted';
import { statusVariant, priorityVariant } from '@/features/work-orders/lib/badges';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import type { WorkOrder } from '@/features/work-orders/data/work-orders';

import type { DashboardFilters } from '../../dashboard-filters';
import { matchesFilters } from '../../dashboard-filters';

import { WorkOrderDetailDrawer } from './work-order-detail-drawer';
import { ChevronRight, MapPin } from 'lucide-react';
import { cn } from '@/lib/cn';

export function RecentWorkOrdersTable({ filters }: Readonly<{ filters: DashboardFilters }>) {
    const mounted = useMounted();
    const orders = useWorkOrdersStore((s) => s.items);
    const [selected, setSelected] = useState<WorkOrder | null>(null);

    const visible = orders.filter((o) => matchesFilters(o, filters)).slice(0, 5);

    return (
        <>
            {!mounted ? (
                <div className="space-y-2">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <Skeleton key={i} className="h-14 w-full" />
                    ))}
                </div>
            ) : visible.length === 0 ? (
                <p className="py-8 text-center text-sm text-(--text-secondary)">
                    No work orders match these filters.
                </p>
            ) : (
                <div className="space-y-1.5">
                    {visible.map((order) => (
                        <button
                            key={order.id}
                            type="button"
                            onClick={() => setSelected(order)}
                            className={cn(
                                'group flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left',
                                'transition-all duration-150',
                                order.status === 'Overdue'
                                    ? 'border-[color-mix(in_srgb,var(--danger)_35%,transparent)] bg-[color-mix(in_srgb,var(--danger)_12%,var(--surface))] hover:bg-[color-mix(in_srgb,var(--danger)_18%,var(--surface))]'
                                    : 'border-(--border-subtle) bg-(--surface-muted) hover:border-primary hover:bg-(--primary-soft)',
                            )}
                        >
                            {/* Status dot */}
                            <span
                                className={cn(
                                    'h-2 w-2 shrink-0 rounded-full',
                                    order.status === 'Open'        && 'bg-(--chart-open)',
                                    order.status === 'In Progress' && 'bg-warning',
                                    order.status === 'Overdue'     && 'bg-danger',
                                    order.status === 'Completed'   && 'bg-success',
                                )}
                            />

                            {/* Main info */}
                            <div className="min-w-0 flex-1">
                                <div className="flex items-baseline gap-2">
                                    <span className="text-sm font-semibold text-(--text-primary)">
                                        {order.workOrderNo || order.id}
                                    </span>
                                    <span className="truncate text-xs text-(--text-secondary)">
                                        {order.customer}
                                    </span>
                                </div>
                                <div className="mt-0.5 flex items-center gap-2 text-xs text-(--text-muted)">
                                    {order.location && (
                                        <span className="flex items-center gap-0.5 truncate">
                                            <MapPin size={10} />
                                            {order.location.split(',').slice(-1)[0]?.trim()}
                                        </span>
                                    )}
                                    {order.technician && (
                                        <>
                                            <span>·</span>
                                            <span className="truncate">{order.technician}</span>
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* Right side */}
                            <div className="flex shrink-0 items-center gap-2">
                                <Badge dot variant={priorityVariant[order.priority]} className="text-[10px]">
                                    {order.priority}
                                </Badge>
                                <Badge dot variant={statusVariant[order.status]} className="hidden sm:inline-flex">
                                    {order.status}
                                </Badge>
                                <ChevronRight
                                    size={14}
                                    className="text-(--text-muted) transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary"
                                />
                            </div>
                        </button>
                    ))}
                </div>
            )}

            <WorkOrderDetailDrawer
                order={selected}
                onClose={() => setSelected(null)}
            />
        </>
    );
}

export function formatDateTime(date: Date | string) {
    return new Intl.DateTimeFormat('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    }).format(new Date(date));
}
