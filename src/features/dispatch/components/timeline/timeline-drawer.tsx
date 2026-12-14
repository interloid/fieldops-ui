'use client';

import { useMemo } from 'react';
import {
    CalendarPlus,
    CheckCircle2,
    Clock,
    MapPin,
    Minus,
    Plus,
    Sparkles,
    UserCheck,
    Wrench,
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
import { OrgAvatar } from '@/components/ui/org-avatar';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { UserAvatar } from '@/components/ui/user-avatar';
import { getCustomerLogo } from '@/features/customers/data/customers';
import type { Technician } from '@/features/technicians/data/technicians';
import {
    WORK_ORDER_STATUSES,
    type WorkOrder,
    type WorkOrderStatus,
} from '@/features/work-orders/data/work-orders';
import {
    priorityVariant,
    statusVariant,
} from '@/features/work-orders/lib/badges';
import { cn } from '@/lib/cn';

import {
    rankTechnicians,
    slaRisk,
    suggestSlot,
    type SlaRisk,
    type TimelineLane,
} from '../../lib/scheduling';
import { SlaRiskChip } from '../sla-risk-badge';
import {
    buildShiftTimeOptions,
    hourLabel,
    PRIORITY_STYLE,
} from './timeline.constants';

export type SlotPickerTarget = {
    technician: Technician;
    hour: number;
};

type TimelineDrawerProps = Readonly<{
    selectedOrder: WorkOrder | null;
    selectedStartHour: number | null;
    slotPicker: SlotPickerTarget | null;
    lanes: TimelineLane[];
    backlog: { order: WorkOrder; sla: SlaRisk }[];
    technicians: Technician[];
    shiftStart: number;
    shiftEnd: number;
    now: number;
    busyAction: boolean;
    onClose: () => void;
    onAssign: (
        orderId: string,
        technicianName: string,
        targetHour?: number,
    ) => void;
    onStatusChange: (orderId: string, status: WorkOrderStatus) => void;
    onAdjustHours: (order: WorkOrder, nextHours: number) => void;
    onChangeStartTime: (order: WorkOrder, startHour: number | null) => void;
    onInspectOrder: (orderId: string) => void;
}>;

/**
 * Unified right-side Drawer for inspecting/smart-scheduling an existing work
 * order (including exact start time & duration) OR picking a backlog job from
 * an open timeline slot.
 */
export function TimelineDrawer({
    selectedOrder,
    selectedStartHour,
    slotPicker,
    lanes,
    backlog,
    technicians,
    shiftStart,
    shiftEnd,
    now,
    busyAction,
    onClose,
    onAssign,
    onStatusChange,
    onAdjustHours,
    onChangeStartTime,
    onInspectOrder,
}: TimelineDrawerProps) {
    const open = Boolean(selectedOrder || slotPicker);
    const shiftSpan = Math.max(1, shiftEnd - shiftStart);

    const timeOptions = useMemo(
        () => buildShiftTimeOptions(shiftStart, shiftEnd),
        [shiftStart, shiftEnd],
    );

    const rankedCandidates = useMemo(() => {
        if (!selectedOrder) return [];
        return rankTechnicians(selectedOrder, technicians);
    }, [selectedOrder, technicians]);

    const laneLookup = useMemo(() => {
        const map = new Map<string, TimelineLane>();
        for (const lane of lanes) {
            map.set(lane.technician.id, lane);
        }
        return map;
    }, [lanes]);

    const scoredBacklogForSlot = useMemo(() => {
        if (!slotPicker) return [];
        return backlog
            .map(({ order, sla }) => {
                const candidate = rankTechnicians(order, [slotPicker.technician])[0];
                return { order, sla, score: candidate?.score ?? 0 };
            })
            .sort((a, b) => b.score - a.score);
    }, [backlog, slotPicker]);

    const slotLane = slotPicker ? laneLookup.get(slotPicker.technician.id) : undefined;

    return (
        <Drawer
            open={open}
            onOpenChange={(nextOpen) => {
                if (!nextOpen) onClose();
            }}
        >
            <DrawerContent>
                {/* Mode A: Order Inspection & Smart Reassignment */}
                {selectedOrder && (
                    <>
                        <DrawerHeader>
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                                    <Wrench size={18} />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <DrawerTitle className="truncate">
                                        {selectedOrder.workOrderNo}
                                    </DrawerTitle>
                                    <DrawerDescription className="truncate">
                                        {selectedOrder.customer} ·{' '}
                                        {selectedOrder.serviceType ?? 'Field Service'}
                                    </DrawerDescription>
                                </div>
                            </div>
                        </DrawerHeader>

                        <DrawerBody className="space-y-5">
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge dot variant={statusVariant[selectedOrder.status]}>
                                    {selectedOrder.status}
                                </Badge>
                                <Badge dot variant={priorityVariant[selectedOrder.priority]}>
                                    {selectedOrder.priority} Priority
                                </Badge>
                                <SlaRiskChip risk={slaRisk(selectedOrder, now)} showTime />
                            </div>

                            {/* Metadata, Start Time & Duration Control */}
                            <div className="space-y-3 rounded-xl border border-(--border-subtle) bg-(--surface-muted) p-4 text-sm">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-(--text-secondary)">
                                        Assigned Technician
                                    </span>
                                    <span className="font-semibold text-(--text-primary)">
                                        {selectedOrder.technician || 'Unassigned'}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between gap-3">
                                    <span className="text-xs text-(--text-secondary)">
                                        Start Time
                                    </span>
                                    <Select
                                        value={
                                            selectedStartHour !== null
                                                ? String(selectedStartHour)
                                                : 'auto'
                                        }
                                        onValueChange={(val) =>
                                            onChangeStartTime(
                                                selectedOrder,
                                                val === 'auto' ? null : Number(val),
                                            )
                                        }
                                        disabled={busyAction}
                                    >
                                        <SelectTrigger className="h-8 w-36 border border-(--border-subtle) bg-surface px-2.5 text-xs shadow-none">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="auto">
                                                Auto-pack
                                            </SelectItem>
                                            {timeOptions.map((opt) => (
                                                <SelectItem
                                                    key={opt.value}
                                                    value={String(opt.value)}
                                                >
                                                    {opt.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-(--text-secondary)">
                                        Estimated Duration
                                    </span>
                                    <div className="inline-flex items-center gap-1.5 rounded-lg border border-(--border-subtle) bg-surface px-1.5 py-0.5">
                                        <button
                                            type="button"
                                            disabled={
                                                busyAction ||
                                                (selectedOrder.estimatedHours ?? 1) <= 0.5
                                            }
                                            onClick={() =>
                                                onAdjustHours(
                                                    selectedOrder,
                                                    Math.max(
                                                        0.5,
                                                        (selectedOrder.estimatedHours ?? 1) -
                                                            0.5,
                                                    ),
                                                )
                                            }
                                            className="rounded p-0.5 text-(--text-secondary) hover:bg-(--surface-hover) hover:text-(--text-primary) disabled:opacity-35"
                                            title="Decrease duration by 0.5h"
                                        >
                                            <Minus size={12} />
                                        </button>
                                        <span className="min-w-10 text-center text-xs font-bold tabular-nums text-(--text-primary)">
                                            {selectedOrder.estimatedHours ?? 1}h
                                        </span>
                                        <button
                                            type="button"
                                            disabled={busyAction}
                                            onClick={() =>
                                                onAdjustHours(
                                                    selectedOrder,
                                                    (selectedOrder.estimatedHours ?? 1) + 0.5,
                                                )
                                            }
                                            className="rounded p-0.5 text-(--text-secondary) hover:bg-(--surface-hover) hover:text-(--text-primary) disabled:opacity-35"
                                            title="Increase duration by 0.5h"
                                        >
                                            <Plus size={12} />
                                        </button>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-(--text-secondary)">
                                        SLA Due Date
                                    </span>
                                    <span className="font-medium text-(--text-primary)">
                                        {selectedOrder.due || '—'}
                                    </span>
                                </div>

                                {selectedOrder.location && (
                                    <div className="flex items-start gap-2 border-t border-(--border-subtle) pt-2.5 text-xs text-(--text-secondary)">
                                        <MapPin size={14} className="mt-0.5 shrink-0 text-primary" />
                                        <span>{selectedOrder.location}</span>
                                    </div>
                                )}
                            </div>

                            {selectedOrder.description && (
                                <div className="rounded-xl border border-(--border-subtle) p-4">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                                        Scope of Work
                                    </p>
                                    <p className="mt-1.5 text-sm leading-relaxed text-(--text-primary)">
                                        {selectedOrder.description}
                                    </p>
                                </div>
                            )}

                            {/* Ranked Technician Matches */}
                            <div className="space-y-2.5">
                                <div className="flex items-center justify-between">
                                    <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                                        <Sparkles size={13} className="text-primary" />
                                        Smart Technician Match
                                    </p>
                                    <span className="text-[11px] text-(--text-muted)">
                                        Ranked by skill &amp; load
                                    </span>
                                </div>

                                <div className="space-y-2">
                                    {rankedCandidates.map((cand) => {
                                        const lane = laneLookup.get(cand.technician.id);
                                        const isCurrent =
                                            selectedOrder.technician
                                                .trim()
                                                .toLowerCase() ===
                                            cand.technician.name.trim().toLowerCase();
                                        const slot = suggestSlot(
                                            cand.technician,
                                            selectedOrder,
                                            now,
                                        );

                                        return (
                                            <div
                                                key={cand.technician.id}
                                                className={cn(
                                                    'flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-colors',
                                                    isCurrent
                                                        ? 'border-primary bg-[color-mix(in_srgb,var(--primary)_8%,var(--surface))]'
                                                        : 'border-(--border-subtle) hover:bg-(--surface-hover)',
                                                )}
                                            >
                                                <div className="flex min-w-0 items-center gap-2.5">
                                                    <UserAvatar
                                                        name={cand.technician.name}
                                                        src={cand.technician.avatarUrl}
                                                        size={30}
                                                    />
                                                    <div className="min-w-0">
                                                        <div className="flex items-center gap-1.5">
                                                            <p className="truncate text-sm font-medium text-(--text-primary)">
                                                                {cand.technician.name}
                                                            </p>
                                                            <span
                                                                className={cn(
                                                                    'rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums',
                                                                    cand.eligible
                                                                        ? 'bg-[color-mix(in_srgb,var(--success)_14%,transparent)] text-success'
                                                                        : 'bg-(--surface-secondary) text-(--text-muted)',
                                                                )}
                                                            >
                                                                {cand.score}% fit
                                                            </span>
                                                        </div>
                                                        <p className="truncate text-[11px] text-(--text-secondary)">
                                                            {lane
                                                                ? `${lane.bookedHours}h/${shiftSpan}h`
                                                                : cand.technician.status}{' '}
                                                            · Est. {slot.label}
                                                        </p>
                                                    </div>
                                                </div>

                                                {isCurrent ? (
                                                    <Badge variant="primary">Assigned</Badge>
                                                ) : (
                                                    <Button
                                                        size="sm"
                                                        variant={
                                                            cand.eligible ? 'outline' : 'ghost'
                                                        }
                                                        disabled={busyAction}
                                                        leftIcon={<UserCheck size={13} />}
                                                        onClick={() =>
                                                            onAssign(
                                                                selectedOrder.id,
                                                                cand.technician.name,
                                                                selectedStartHour ?? undefined,
                                                            )
                                                        }
                                                    >
                                                        Assign
                                                    </Button>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Status Transition */}
                            <div className="space-y-2">
                                <p className="text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                                    Workflow Status
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {WORK_ORDER_STATUSES.map((st) => (
                                        <Button
                                            key={st}
                                            size="sm"
                                            disabled={busyAction || selectedOrder.status === st}
                                            variant={
                                                selectedOrder.status === st
                                                    ? 'primary'
                                                    : 'outline'
                                            }
                                            onClick={() =>
                                                onStatusChange(selectedOrder.id, st)
                                            }
                                        >
                                            {st}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        </DrawerBody>

                        <DrawerFooter className="flex-row items-center justify-end">
                            <Button variant="outline" size="sm" onClick={onClose}>
                                Close
                            </Button>
                        </DrawerFooter>
                    </>
                )}

                {/* Mode B: Slot Click Quick-Assign Picker */}
                {!selectedOrder && slotPicker && (
                    <>
                        <DrawerHeader>
                            <div className="flex items-center gap-3">
                                <UserAvatar
                                    name={slotPicker.technician.name}
                                    src={slotPicker.technician.avatarUrl}
                                    size={40}
                                />
                                <div className="min-w-0 flex-1">
                                    <DrawerTitle className="truncate">
                                        Schedule · {slotPicker.technician.name}
                                    </DrawerTitle>
                                    <DrawerDescription className="flex items-center gap-1.5">
                                        <Clock size={12} className="text-primary" />
                                        <span>
                                            Starting at {hourLabel(slotPicker.hour)} ·{' '}
                                            {slotLane
                                                ? `${slotLane.bookedHours}h/${shiftSpan}h booked`
                                                : slotPicker.technician.status}
                                        </span>
                                    </DrawerDescription>
                                </div>
                            </div>
                        </DrawerHeader>

                        <DrawerBody className="space-y-4">
                            <p className="text-xs text-(--text-secondary)">
                                Pick an unassigned job below to place it on{' '}
                                <span className="font-semibold text-(--text-primary)">
                                    {slotPicker.technician.name}
                                </span>
                                ’s timeline at{' '}
                                <span className="font-semibold text-primary">
                                    {hourLabel(slotPicker.hour)}
                                </span>
                                .
                            </p>

                            {scoredBacklogForSlot.length === 0 ? (
                                <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-(--border) bg-(--surface-muted) px-4 py-10 text-center text-xs text-(--text-secondary)">
                                    <CheckCircle2 size={20} className="text-success" />
                                    <p className="font-semibold text-(--text-primary)">
                                        No unassigned jobs available
                                    </p>
                                    <p>All active work orders are already scheduled.</p>
                                </div>
                            ) : (
                                <div className="space-y-2.5">
                                    {scoredBacklogForSlot.map(({ order, sla, score }) => {
                                        const pStyle = PRIORITY_STYLE[order.priority];
                                        return (
                                            <div
                                                key={order.id}
                                                className={cn(
                                                    'relative flex items-center justify-between gap-3 overflow-hidden rounded-xl border p-3 transition-colors',
                                                    pStyle.cardBg,
                                                    pStyle.border,
                                                )}
                                            >
                                                <span
                                                    className="absolute inset-y-0 left-0 w-1"
                                                    style={{
                                                        backgroundColor: pStyle.accentVar,
                                                    }}
                                                    aria-hidden
                                                />
                                                <div
                                                    onClick={() => onInspectOrder(order.id)}
                                                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 pl-1"
                                                >
                                                    <OrgAvatar
                                                        name={order.customer}
                                                        logoUrl={getCustomerLogo(order.customer)}
                                                        size={28}
                                                        className="shrink-0"
                                                    />
                                                    <div className="min-w-0">
                                                        <div className="flex flex-wrap items-center gap-1.5">
                                                            <span className="text-xs font-bold text-(--text-primary)">
                                                                {order.workOrderNo}
                                                            </span>
                                                            <span className="rounded bg-surface/85 px-1.5 py-0.5 text-[10px] font-semibold text-(--text-secondary)">
                                                                {order.estimatedHours ?? 1}h
                                                            </span>
                                                            <span className="rounded-full bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] px-1.5 py-0.5 text-[10px] font-bold text-primary">
                                                                {score}% match
                                                            </span>
                                                        </div>
                                                        <p className="truncate text-[11px] text-(--text-secondary)">
                                                            {order.customer} ·{' '}
                                                            {order.serviceType ?? 'Service'}
                                                        </p>
                                                        <div className="mt-1">
                                                            <SlaRiskChip risk={sla} />
                                                        </div>
                                                    </div>
                                                </div>

                                                <Button
                                                    size="sm"
                                                    variant="primary"
                                                    disabled={busyAction}
                                                    leftIcon={<CalendarPlus size={13} />}
                                                    onClick={() => {
                                                        onAssign(
                                                            order.id,
                                                            slotPicker.technician.name,
                                                            slotPicker.hour,
                                                        );
                                                        onClose();
                                                    }}
                                                >
                                                    Schedule
                                                </Button>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </DrawerBody>

                        <DrawerFooter className="flex-row items-center justify-end">
                            <Button variant="outline" size="sm" onClick={onClose}>
                                Close
                            </Button>
                        </DrawerFooter>
                    </>
                )}
            </DrawerContent>
        </Drawer>
    );
}
