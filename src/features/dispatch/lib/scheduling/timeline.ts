import type { Technician } from '@/features/technicians/data/technicians';
import type {
    WorkOrder,
    WorkOrderPriority,
} from '@/features/work-orders/data/work-orders';

import {
    SHIFT_END_HOUR,
    SHIFT_START_HOUR,
    type TechnicianLoad,
    technicianLoad,
} from './capacity';
import { isUnassigned } from './engine';
import { type SlaRisk, slaRisk } from './sla';

const PRIORITY_RANK: Record<WorkOrderPriority, number> = {
    Critical: 0,
    High: 1,
    Medium: 2,
    Low: 3,
};

/** A single job block laid out on a technician's lane for the day. */
export type TimelineSegment = {
    order: WorkOrder;
    sla: SlaRisk;
    /** Absolute clock hours within the day (e.g. 8.5 = 08:30). */
    startHour: number;
    endHour: number;
    durationH: number;
    /** True when the block runs past the shift end (over-scheduled). */
    overflow: boolean;
    /** True when the block overlaps another scheduled job on the same lane. */
    overlap?: boolean;
    /** True when positioned at an explicit user/scheduled timestamp rather than auto-packed. */
    pinned?: boolean;
};

export type TimelineLane = {
    technician: Technician;
    load: TechnicianLoad;
    segments: TimelineSegment[];
    /** Total scheduled hours in the lane. */
    bookedHours: number;
    /** True when booked hours exceed the shift length. */
    overbooked: boolean;
};

export type Timeline = {
    lanes: TimelineLane[];
    shiftStart: number;
    shiftEnd: number;
    /** Unassigned backlog to drag onto a lane. */
    backlog: { order: WorkOrder; sla: SlaRisk }[];
};

function jobDuration(order: WorkOrder): number {
    return Math.max(0.5, order.estimatedHours ?? 1);
}

/** Extract an explicit shift hour if present in slot overrides or scheduledDate timestamp. */
function resolveExplicitStartHour(
    order: WorkOrder,
    scheduledSlots?: Record<string, number>,
): number | null {
    const override = scheduledSlots?.[order.id];
    if (typeof override === 'number' && Number.isFinite(override)) {
        return Math.max(
            SHIFT_START_HOUR,
            Math.min(SHIFT_END_HOUR - 0.5, override),
        );
    }

    const raw = order.scheduledDate?.trim();
    if (!raw || !raw.includes('T')) return null;

    // Ignore UTC midnight placeholders (e.g. 2026-10-12T00:00:00.000Z)
    if (/T00:00(:00(\.0+)?)?Z?$/i.test(raw)) return null;

    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return null;

    const hr = d.getHours() + d.getMinutes() / 60;
    if (hr < SHIFT_START_HOUR || hr >= SHIFT_END_HOUR) return null;
    return Math.round(hr * 2) / 2;
}

/** Find the earliest non-overlapping slot starting at or after SHIFT_START_HOUR. */
function findNextOpenHour(
    occupied: { start: number; end: number }[],
    durationH: number,
    minStart: number,
): number {
    let candidate = minStart;
    const sorted = [...occupied].sort((a, b) => a.start - b.start);

    for (const block of sorted) {
        if (candidate + durationH <= block.start + 0.001) {
            break;
        }
        if (candidate < block.end) {
            candidate = block.end;
        }
    }
    return candidate;
}

/**
 * Build a day timeline: one lane per technician with jobs placed at their
 * scheduled time (`scheduledSlots` override or `order.scheduledDate` time),
 * auto-packing remaining untimed jobs into open shift gaps.
 */
export function buildTimeline(
    orders: WorkOrder[],
    technicians: Technician[],
    now: number,
    scheduledSlots?: Record<string, number>,
): Timeline {
    const shiftLength = SHIFT_END_HOUR - SHIFT_START_HOUR;

    const lanes: TimelineLane[] = technicians.map((technician) => {
        const jobs = orders
            .filter(
                (o) =>
                    o.status !== 'Completed' &&
                    !isUnassigned(o) &&
                    o.technician.trim().toLowerCase() ===
                        technician.name.trim().toLowerCase(),
            )
            .map((order) => ({
                order,
                sla: slaRisk(order, now),
                explicitHour: resolveExplicitStartHour(order, scheduledSlots),
            }));

        const pinnedJobs = jobs
            .filter((j) => j.explicitHour !== null)
            .sort((a, b) => (a.explicitHour ?? 0) - (b.explicitHour ?? 0));

        const unpinnedJobs = jobs
            .filter((j) => j.explicitHour === null)
            .sort((a, b) => {
                if (a.sla.rank !== b.sla.rank) return a.sla.rank - b.sla.rank;
                return (
                    PRIORITY_RANK[a.order.priority] -
                    PRIORITY_RANK[b.order.priority]
                );
            });

        const occupied: { start: number; end: number }[] = [];
        const segments: TimelineSegment[] = [];

        // 1. Place explicitly timed jobs at their exact scheduled hour
        for (const { order, sla, explicitHour } of pinnedJobs) {
            const durationH = jobDuration(order);
            const startHour = explicitHour ?? SHIFT_START_HOUR;
            const endHour = startHour + durationH;
            const overlap = occupied.some(
                (occ) => startHour < occ.end - 0.001 && endHour > occ.start + 0.001,
            );
            occupied.push({ start: startHour, end: endHour });
            segments.push({
                order,
                sla,
                startHour,
                endHour,
                durationH,
                overflow: endHour > SHIFT_END_HOUR,
                overlap,
                pinned: true,
            });
        }

        // 2. Pack untimed jobs into open non-overlapping shift gaps
        for (const { order, sla } of unpinnedJobs) {
            const durationH = jobDuration(order);
            const startHour = findNextOpenHour(
                occupied,
                durationH,
                SHIFT_START_HOUR,
            );
            const endHour = startHour + durationH;
            occupied.push({ start: startHour, end: endHour });
            segments.push({
                order,
                sla,
                startHour,
                endHour,
                durationH,
                overflow: endHour > SHIFT_END_HOUR,
                overlap: false,
                pinned: false,
            });
        }

        segments.sort((a, b) => a.startHour - b.startHour);
        const bookedHours = segments.reduce((sum, s) => sum + s.durationH, 0);

        return {
            technician,
            load: technicianLoad(technician),
            segments,
            bookedHours,
            overbooked: bookedHours > shiftLength,
        };
    });

    const backlog = orders
        .filter((o) => o.status !== 'Completed' && isUnassigned(o))
        .map((order) => ({ order, sla: slaRisk(order, now) }))
        .sort((a, b) => a.sla.rank - b.sla.rank);

    return {
        lanes,
        shiftStart: SHIFT_START_HOUR,
        shiftEnd: SHIFT_END_HOUR,
        backlog,
    };
}
