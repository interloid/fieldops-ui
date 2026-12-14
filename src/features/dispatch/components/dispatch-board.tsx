'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, GripVertical, User } from 'lucide-react';

import { Card } from '@/components/ui/card';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { OrgAvatar } from '@/components/ui/org-avatar';
import { UserAvatar } from '@/components/ui/user-avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/cn';
import { useMounted } from '@/hooks/use-mounted';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import { useTechniciansStore } from '@/store/technicians-store';
import { getCustomerLogo } from '@/features/customers/data/customers';
import { getTechnicianAvatar } from '@/features/technicians/data/technicians';

import {
    WORK_ORDER_STATUSES,
    type WorkOrder,
    type WorkOrderStatus,
} from '@/features/work-orders/data/work-orders';
import {
    priorityVariant,
    statusVariant,
} from '@/features/work-orders/lib/badges';
import { slaRisk } from '../lib/scheduling';
import { SlaRiskChip } from './sla-risk-badge';

const STATUS_COLUMN_STYLES: Record<
    WorkOrderStatus,
    {
        badgeVariant: BadgeVariant;
        dotClass: string;
        bg: string;
        border: string;
        headerBg: string;
        headerBorder: string;
        dragOverClass: string;
        emptyBorder: string;
    }
> = {
    Open: {
        badgeVariant: 'primary',
        dotClass: 'bg-primary shadow-[0_0_6px_rgba(15,118,110,0.45)]',
        bg: 'bg-[color-mix(in_srgb,var(--primary)_5%,var(--surface))]',
        border: 'border-[color-mix(in_srgb,var(--primary)_26%,var(--border))]',
        headerBg: 'bg-[color-mix(in_srgb,var(--primary)_9%,var(--surface))]',
        headerBorder: 'border-b border-[color-mix(in_srgb,var(--primary)_20%,var(--border))]',
        dragOverClass: 'border-primary bg-[color-mix(in_srgb,var(--primary)_14%,var(--surface))] shadow-[0_0_24px_rgba(15,118,110,0.18)]',
        emptyBorder: 'border-[color-mix(in_srgb,var(--primary)_35%,var(--border))] text-primary',
    },
    'In Progress': {
        badgeVariant: 'warning',
        dotClass: 'bg-warning shadow-[0_0_6px_rgba(245,158,11,0.45)]',
        bg: 'bg-[color-mix(in_srgb,var(--warning)_5%,var(--surface))]',
        border: 'border-[color-mix(in_srgb,var(--warning)_26%,var(--border))]',
        headerBg: 'bg-[color-mix(in_srgb,var(--warning)_9%,var(--surface))]',
        headerBorder: 'border-b border-[color-mix(in_srgb,var(--warning)_20%,var(--border))]',
        dragOverClass: 'border-warning bg-[color-mix(in_srgb,var(--warning)_14%,var(--surface))] shadow-[0_0_24px_rgba(245,158,11,0.18)]',
        emptyBorder: 'border-[color-mix(in_srgb,var(--warning)_35%,var(--border))] text-warning',
    },
    Overdue: {
        badgeVariant: 'danger',
        dotClass: 'bg-danger shadow-[0_0_6px_rgba(239,68,68,0.45)]',
        bg: 'bg-[color-mix(in_srgb,var(--danger)_5%,var(--surface))]',
        border: 'border-[color-mix(in_srgb,var(--danger)_26%,var(--border))]',
        headerBg: 'bg-[color-mix(in_srgb,var(--danger)_9%,var(--surface))]',
        headerBorder: 'border-b border-[color-mix(in_srgb,var(--danger)_20%,var(--border))]',
        dragOverClass: 'border-danger bg-[color-mix(in_srgb,var(--danger)_14%,var(--surface))] shadow-[0_0_24px_rgba(239,68,68,0.18)]',
        emptyBorder: 'border-[color-mix(in_srgb,var(--danger)_35%,var(--border))] text-danger',
    },
    Completed: {
        badgeVariant: 'success',
        dotClass: 'bg-success shadow-[0_0_6px_rgba(34,197,94,0.45)]',
        bg: 'bg-[color-mix(in_srgb,var(--success)_5%,var(--surface))]',
        border: 'border-[color-mix(in_srgb,var(--success)_26%,var(--border))]',
        headerBg: 'bg-[color-mix(in_srgb,var(--success)_9%,var(--surface))]',
        headerBorder: 'border-b border-[color-mix(in_srgb,var(--success)_20%,var(--border))]',
        dragOverClass: 'border-success bg-[color-mix(in_srgb,var(--success)_14%,var(--surface))] shadow-[0_0_24px_rgba(34,197,94,0.18)]',
        emptyBorder: 'border-[color-mix(in_srgb,var(--success)_35%,var(--border))] text-success',
    },
};

function DispatchCard({
    job,
    now,
    onDragStart,
    onDragEnd,
    dragging,
}: {
    job: WorkOrder;
    now: number;
    onDragStart: () => void;
    onDragEnd: () => void;
    dragging: boolean;
}) {
    const setStatus = useWorkOrdersStore((s) => s.setStatus);
    const assign = useWorkOrdersStore((s) => s.assign);
    const technicians = useTechniciansStore((s) => s.items);
    const targets = WORK_ORDER_STATUSES.filter((s) => s !== job.status);

    return (
        <div
            draggable
            onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', job.id);
                e.dataTransfer.effectAllowed = 'move';
                onDragStart();
            }}
            onDragEnd={onDragEnd}
            className={cn(
                'cursor-grab active:cursor-grabbing transition-opacity',
                dragging && 'opacity-40',
            )}
        >
            <Card hover className="p-3.5 shadow-[var(--shadow-md)] hover:shadow-[var(--shadow-hover)] transition-shadow">
                <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 font-semibold text-(--text-primary)">
                            <GripVertical
                                size={14}
                                className="text-(--text-secondary) opacity-60"
                            />
                            {job.workOrderNo}
                        </span>
                        <Badge variant={priorityVariant[job.priority]}>
                            {job.priority}
                        </Badge>
                    </div>

                    {/* Organization / Customer with Org Avatar */}
                    <div className="flex items-center gap-2.5 rounded-lg border border-(--border-subtle) bg-[color-mix(in_srgb,var(--surface)_85%,var(--border-subtle))] p-2">
                        <OrgAvatar
                            name={job.customer}
                            logoUrl={getCustomerLogo(job.customer)}
                            size={30}
                            className="shrink-0 shadow-2xs"
                        />
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-(--text-primary)">
                                {job.customer}
                            </p>
                            {job.serviceType && (
                                <p className="truncate text-[11px] text-(--text-secondary)">
                                    {job.serviceType}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Technician with Tech Avatar */}
                    <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                            {job.technician ? (
                                <UserAvatar
                                    name={job.technician}
                                    src={technicians.find((t) => t.name === job.technician)?.avatarUrl || getTechnicianAvatar(job.technician)}
                                    size={24}
                                    className="shrink-0 shadow-2xs"
                                />
                            ) : (
                                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-dashed border-(--border) bg-(--surface-muted) text-(--text-muted)">
                                    <User size={12} />
                                </div>
                            )}
                            <span className={cn('truncate', job.technician ? 'font-medium text-(--text-primary)' : 'text-(--text-secondary) italic')}>
                                {job.technician || 'Unassigned'}
                            </span>
                        </div>
                        {job.accepted && <Badge variant="success" className="text-[10px] px-1.5 py-0.5">Accepted</Badge>}
                    </div>

                    {now > 0 && job.status !== 'Completed' && (
                        <div className="pt-0.5">
                            <SlaRiskChip risk={slaRisk(job, now)} showTime />
                        </div>
                    )}

                    <div className="flex items-center justify-between border-t border-(--border-subtle) pt-2">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    className="
                                        inline-flex items-center gap-1 rounded-lg
                                        px-2 py-1 text-xs font-medium text-primary
                                        transition-colors
                                        hover:bg-[color-mix(in_srgb,var(--primary)_12%,transparent)]
                                    "
                                >
                                    Actions <ArrowRight size={12} />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start">
                                <DropdownMenuLabel>Move to</DropdownMenuLabel>
                                {targets.map((status) => (
                                    <DropdownMenuItem
                                        key={status}
                                        onSelect={() => setStatus(job.id, status)}
                                    >
                                        {status}
                                    </DropdownMenuItem>
                                ))}
                                <DropdownMenuSeparator />
                                <DropdownMenuLabel>Assign technician</DropdownMenuLabel>
                                {technicians.slice(0, 6).map((tech) => (
                                    <DropdownMenuItem
                                        key={tech.id}
                                        onSelect={() => assign(job.id, tech.name)}
                                    >
                                        {tech.name}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>

                        {job.estimatedHours && (
                            <span className="text-[11px] text-(--text-secondary)">
                                {job.estimatedHours}h est.
                            </span>
                        )}
                    </div>
                </div>
            </Card>
        </div>
    );
}

export function DispatchBoard() {
    const mounted = useMounted();
    const items = useWorkOrdersStore((s) => s.items);
    const setStatus = useWorkOrdersStore((s) => s.setStatus);

    const [draggingId, setDraggingId] = useState<string | null>(null);
    const [overStatus, setOverStatus] = useState<WorkOrderStatus | null>(null);

    // Stable reference clock for SLA-risk chips, captured once after mount.
    const [now, setNow] = useState(0);
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot clock capture after mount
        setNow(Date.now());
    }, []);

    const drop = (status: WorkOrderStatus, jobId: string) => {
        const job = items.find((wo) => wo.id === jobId);
        if (job && job.status !== status) void setStatus(jobId, status);
        setDraggingId(null);
        setOverStatus(null);
    };

    return (
        <div className="flex h-[calc(100vh-12rem)] min-h-115 gap-4 overflow-x-auto pb-2">
            {WORK_ORDER_STATUSES.map((status) => {
                const cfg = STATUS_COLUMN_STYLES[status];
                const jobs = items.filter((wo) => wo.status === status);
                const isOver = overStatus === status;
                return (
                    <div
                        key={status}
                        onDragOver={(e) => {
                            e.preventDefault();
                            e.dataTransfer.dropEffect = 'move';
                            if (overStatus !== status) setOverStatus(status);
                        }}
                        onDragLeave={(e) => {
                            if (
                                !e.currentTarget.contains(
                                    e.relatedTarget as Node | null,
                                )
                            ) {
                                setOverStatus((s) => (s === status ? null : s));
                            }
                        }}
                        onDrop={(e) => {
                            e.preventDefault();
                            const id = e.dataTransfer.getData('text/plain');
                            if (id) drop(status, id);
                        }}
                        className={cn(
                            'flex min-w-[17rem] flex-1 flex-col rounded-2xl border shadow-xs transition-all duration-200',
                            cfg.border,
                            cfg.bg,
                            isOver && cfg.dragOverClass,
                        )}
                    >
                        {/* Status Header Band with Transparency Tint */}
                        <div
                            className={cn(
                                'flex items-center justify-between rounded-t-2xl px-4 py-3',
                                cfg.headerBg,
                                cfg.headerBorder,
                            )}
                        >
                            <div className="flex items-center gap-2">
                                <span
                                    className={cn(
                                        'h-2.5 w-2.5 rounded-full ring-2 ring-surface',
                                        cfg.dotClass,
                                    )}
                                />
                                <h3 className="text-sm font-bold text-(--text-primary)">
                                    {status}
                                </h3>
                            </div>
                            <Badge variant={cfg.badgeVariant}>
                                {mounted ? jobs.length : 0}
                            </Badge>
                        </div>

                        {/* Cards Stream */}
                        <div className="flex-1 space-y-3 overflow-y-auto p-3">
                            {!mounted && (
                                <Card className="p-4">
                                    <Skeleton className="h-16 w-full" />
                                </Card>
                            )}
                            {mounted &&
                                jobs.map((job) => (
                                    <DispatchCard
                                        key={job.id}
                                        job={job}
                                        now={now}
                                        dragging={draggingId === job.id}
                                        onDragStart={() => setDraggingId(job.id)}
                                        onDragEnd={() => {
                                            setDraggingId(null);
                                            setOverStatus(null);
                                        }}
                                    />
                                ))}
                            {mounted && jobs.length === 0 && (
                                <div
                                    className={cn(
                                        'rounded-xl border border-dashed py-10 text-center text-xs font-medium transition-colors',
                                        cfg.emptyBorder,
                                    )}
                                >
                                    {isOver ? 'Drop here to update' : 'No jobs in this column'}
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
