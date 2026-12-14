import type { Technician } from '@/features/technicians/data/technicians';
import type { WorkOrder } from '@/features/work-orders/data/work-orders';

/**
 * Assumed number of concurrent jobs a technician can carry before they are
 * considered fully loaded. Used to turn `activeJobs` into a 0..1 utilisation.
 */
export const MAX_CONCURRENT_JOBS = 5;

/** Standard shift the suggested-slot heuristic schedules within (local time). */
export const SHIFT_START_HOUR = 8;
export const SHIFT_END_HOUR = 18;

/** A technician's current load, expressed as utilisation and free headroom. */
export type TechnicianLoad = {
    activeJobs: number;
    /** 0 (idle) .. 1 (at or over capacity). */
    utilisation: number;
    /** Remaining jobs before hitting MAX_CONCURRENT_JOBS (never negative). */
    headroom: number;
    atCapacity: boolean;
};

export function technicianLoad(tech: Technician): TechnicianLoad {
    const activeJobs = Math.max(0, tech.activeJobs);
    const utilisation = Math.min(1, activeJobs / MAX_CONCURRENT_JOBS);
    const headroom = Math.max(0, MAX_CONCURRENT_JOBS - activeJobs);
    return {
        activeJobs,
        utilisation,
        headroom,
        atCapacity: headroom === 0,
    };
}

/**
 * Estimate the next slot a technician could start a job of `estimatedHours`,
 * given how many jobs they already hold. This is a lightweight heuristic (no
 * real calendar yet): each active job pushes the start later within the shift,
 * rolling to the next day when the shift is full.
 */
export function suggestSlot(
    tech: Technician,
    order: WorkOrder,
    now: number,
): { start: Date; end: Date; label: string } {
    const durationH = Math.max(0.5, order.estimatedHours ?? 1);
    const load = technicianLoad(tech);

    const start = new Date(now);
    // Each held job reserves ~2h of the shift ahead of a new one.
    let startHour = SHIFT_START_HOUR + load.activeJobs * 2;
    // If we're already past shift start today, begin from the current hour.
    const nowHour = start.getHours() + start.getMinutes() / 60;
    if (nowHour > startHour) startHour = Math.ceil(nowHour);

    let dayOffset = 0;
    while (startHour + durationH > SHIFT_END_HOUR) {
        dayOffset += 1;
        startHour = SHIFT_START_HOUR;
    }

    start.setDate(start.getDate() + dayOffset);
    start.setHours(Math.floor(startHour), (startHour % 1) * 60, 0, 0);

    const end = new Date(start.getTime() + durationH * 60 * 60 * 1000);

    const time = (d: Date) =>
        d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dayLabel =
        dayOffset === 0
            ? 'Today'
            : dayOffset === 1
              ? 'Tomorrow'
              : start.toLocaleDateString([], {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                });

    return {
        start,
        end,
        label: `${dayLabel} ${time(start)}–${time(end)}`,
    };
}
