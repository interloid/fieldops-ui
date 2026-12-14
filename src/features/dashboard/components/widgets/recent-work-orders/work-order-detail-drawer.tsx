'use client';

import { useRouter } from 'next/navigation';
import {
    Building2,
    Calendar,
    CheckCircle2,
    Clock,
    ExternalLink,
    FileText,
    Mail,
    MapPin,
    Phone,
    User,
    Wrench,
    AlertTriangle,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Drawer,
    DrawerBody,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
} from '@/components/ui/drawer';
import { cn } from '@/lib/cn';
import { statusVariant, priorityVariant } from '@/features/work-orders/lib/badges';
import { WorkOrderLocationPanel } from '@/features/work-orders/components/work-order-location-panel';
import type { WorkOrder } from '@/features/work-orders/data/work-orders';

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Helpers & Subcomponents                                                    */
/* ─────────────────────────────────────────────────────────────────────────── */

function fmt(date: string | Date | undefined): string {
    if (!date) return '—';
    try {
        return new Intl.DateTimeFormat('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        }).format(new Date(date));
    } catch {
        return String(date);
    }
}

const STEPS = ['Open', 'In Progress', 'Completed'] as const;

function stepIndex(status: string): number {
    if (status === 'Completed') return 2;
    if (status === 'In Progress' || status === 'Overdue') return 1;
    return 0;
}

function Stepper({ status }: Readonly<{ status: string }>) {
    const active = stepIndex(status);
    const overdue = status === 'Overdue';

    return (
        <div className="flex items-center">
            {STEPS.map((label, i) => {
                const done = i < active;
                const current = i === active;
                const warn = current && overdue;
                return (
                    <div key={label} className="flex flex-1 items-center last:flex-none">
                        <div className="flex flex-col items-center gap-1.5">
                            <div
                                className={cn(
                                    'flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-semibold transition-colors',
                                    done &&
                                        'border-primary bg-primary text-white',
                                    current &&
                                        !warn &&
                                        'border-primary text-primary ring-4 ring-[color-mix(in_srgb,var(--primary)_18%,transparent)]',
                                    warn &&
                                        'border-danger text-danger ring-4 ring-[color-mix(in_srgb,var(--danger)_18%,transparent)]',
                                    !done &&
                                        !current &&
                                        'border-(--border) text-(--text-secondary)',
                                )}
                            >
                                {done ? <CheckCircle2 size={15} /> : i + 1}
                            </div>
                            <span
                                className={cn(
                                    'text-[11px] font-medium',
                                    current
                                        ? warn
                                            ? 'text-danger font-semibold'
                                            : 'text-(--text-primary) font-semibold'
                                        : 'text-(--text-secondary)',
                                )}
                            >
                                {warn ? 'Overdue' : label}
                            </span>
                        </div>
                        {i < STEPS.length - 1 && (
                            <div
                                className={cn(
                                    'mx-2 h-0.5 flex-1 rounded-full',
                                    i < active
                                        ? 'bg-primary'
                                        : 'bg-(--border)',
                                )}
                            />
                        )}
                    </div>
                );
            })}
        </div>
    );
}

function DetailItem({
    icon: Icon,
    label,
    value,
    className,
}: Readonly<{
    icon: React.ElementType;
    label: string;
    value: React.ReactNode;
    className?: string;
}>) {
    if (!value) return null;
    return (
        <div className="flex items-start gap-2.5 py-1.5">
            <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-primary">
                <Icon size={13} />
            </div>
            <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium text-(--text-muted)">
                    {label}
                </p>
                <div className={cn('text-sm font-medium text-(--text-primary) break-words', className)}>
                    {value}
                </div>
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Work Order Detail Dialog                                                   */
/* ─────────────────────────────────────────────────────────────────────────── */

type Props = Readonly<{
    order: WorkOrder | null;
    onClose: () => void;
}>;

export function WorkOrderDetailDrawer({ order, onClose }: Props) {
    const router = useRouter();

    return (
        <Drawer
            open={!!order}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            {order && (
                <DrawerContent className="max-w-2xl sm:max-w-2xl">
                    <DrawerHeader>
                        <div className="space-y-1.5">
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary shrink-0">
                                    <Wrench size={16} />
                                </div>
                                <div>
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-(--text-muted)">
                                        Work Order Details
                                    </span>
                                    <DrawerTitle className="text-lg font-bold text-(--text-primary)">
                                        {order.workOrderNo}
                                    </DrawerTitle>
                                </div>
                            </div>
                            <DrawerDescription className="sr-only">
                                Details for work order {order.workOrderNo}
                            </DrawerDescription>
                            <div className="flex flex-wrap items-center gap-2 pt-0.5">
                                <Badge dot variant={statusVariant[order.status]}>
                                    {order.status}
                                </Badge>
                                <Badge dot variant={priorityVariant[order.priority]}>
                                    {order.priority}
                                </Badge>
                                {order.serviceType && (
                                    <Badge variant="neutral">{order.serviceType}</Badge>
                                )}
                                <Badge variant={order.accepted ? 'success' : 'warning'}>
                                    {order.accepted ? 'Accepted' : 'Pending Acceptance'}
                                </Badge>
                            </div>
                        </div>
                    </DrawerHeader>

                    <DrawerBody className="space-y-4">
                        {/* Overdue alert */}
                        {order.status === 'Overdue' && (
                            <div className="flex items-center gap-2.5 rounded-xl border border-[color-mix(in_srgb,var(--danger)_30%,transparent)] bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] px-4 py-3 text-sm font-medium text-danger">
                                <AlertTriangle size={16} className="shrink-0" />
                                <span>This work order is overdue and requires immediate attention.</span>
                            </div>
                        )}

                        {/* Progress Stepper */}
                        <div className="rounded-xl border border-(--border-subtle) bg-[color-mix(in_srgb,var(--text-secondary)_4%,var(--surface))] p-4 shadow-xs">
                            <Stepper status={order.status} />
                        </div>

                        {/* 2-Column Grid of Detail Cards */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {/* Customer Card */}
                            <div className="rounded-xl border border-(--border-subtle) bg-surface p-4 shadow-xs space-y-2.5">
                                <div className="flex items-center gap-2 border-b border-(--border-subtle) pb-2">
                                    <Building2 size={14} className="text-primary" />
                                    <h4 className="text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                                        Customer
                                    </h4>
                                </div>
                                <div className="space-y-1">
                                    <DetailItem icon={User} label="Customer" value={order.customer} />
                                    {order.contactName && (
                                        <DetailItem icon={User} label="Contact" value={order.contactName} />
                                    )}
                                    {order.contactPhone && (
                                        <DetailItem
                                            icon={Phone}
                                            label="Phone"
                                            value={
                                                <a
                                                    href={`tel:${order.contactPhone}`}
                                                    className="text-primary hover:underline"
                                                >
                                                    {order.contactPhone}
                                                </a>
                                            }
                                        />
                                    )}
                                    {order.contactEmail && (
                                        <DetailItem
                                            icon={Mail}
                                            label="Email"
                                            value={
                                                <a
                                                    href={`mailto:${order.contactEmail}`}
                                                    className="text-primary hover:underline truncate block"
                                                >
                                                    {order.contactEmail}
                                                </a>
                                            }
                                        />
                                    )}
                                </div>
                            </div>

                            {/* Assignment & Schedule Card */}
                            <div className="rounded-xl border border-(--border-subtle) bg-surface p-4 shadow-xs space-y-2.5">
                                <div className="flex items-center gap-2 border-b border-(--border-subtle) pb-2">
                                    <Calendar size={14} className="text-primary" />
                                    <h4 className="text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                                        Assignment & Schedule
                                    </h4>
                                </div>
                                <div className="space-y-1">
                                    <DetailItem icon={User} label="Technician" value={order.technician ?? 'Unassigned'} />
                                    <DetailItem
                                        icon={Clock}
                                        label="Estimated Hours"
                                        value={order.estimatedHours != null ? `${order.estimatedHours}h` : undefined}
                                    />
                                    <DetailItem icon={Calendar} label="Scheduled" value={fmt(order.scheduledDate)} />
                                    <DetailItem
                                        icon={Calendar}
                                        label="Due Date"
                                        value={
                                            <span className={order.status === 'Overdue' ? 'text-danger font-semibold' : ''}>
                                                {fmt(order.due)}
                                            </span>
                                        }
                                    />
                                    {order.resolvedAt && (
                                        <DetailItem icon={Calendar} label="Resolved" value={fmt(order.resolvedAt)} />
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Location Details */}
                        <div className="rounded-xl border border-(--border-subtle) bg-surface p-4 shadow-xs space-y-2.5">
                            <div className="flex items-center gap-2 border-b border-(--border-subtle) pb-2">
                                <MapPin size={14} className="text-primary" />
                                <h4 className="text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                                    Location
                                </h4>
                            </div>
                            <WorkOrderLocationPanel order={order} />
                        </div>

                        {/* Description */}
                        {order.description && (
                            <div className="rounded-xl border border-(--border-subtle) bg-surface p-4 shadow-xs space-y-2">
                                <div className="flex items-center gap-2 border-b border-(--border-subtle) pb-2">
                                    <FileText size={14} className="text-primary" />
                                    <h4 className="text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                                        Description
                                    </h4>
                                </div>
                                <p className="text-sm leading-relaxed text-(--text-primary)">
                                    {order.description}
                                </p>
                            </div>
                        )}
                    </DrawerBody>

                    <DrawerFooter className="flex-row items-center justify-between">
                        <div className="text-xs text-(--text-muted)">
                            <span>Work Order: {order.workOrderNo || order.id}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={onClose}
                            >
                                Close
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                onClick={() => {
                                    onClose();
                                    router.push('/work-orders');
                                }}
                                rightIcon={<ExternalLink size={14} />}
                            >
                                Open in Work Orders
                            </Button>
                        </div>
                    </DrawerFooter>
                </DrawerContent>
            )}
        </Drawer>
    );
}
