import type { WorkOrder } from '@/features/work-orders/data/work-orders';
import type { SlaPolicy } from '@/services/sla.service';

export type SlaState =
    | 'met'
    | 'on_track'
    | 'at_risk'
    | 'breached'
    | 'paused'
    | 'none';

const AT_RISK_THRESHOLD = 0.2;

export type SlaStatus = {
    state: SlaState;
    /** ms remaining until the resolution deadline (negative = overdue). */
    remainingMs: number;
    targetMs: number;
};

/** Paused-adjusted elapsed ms between createdAt and `until`. Mirrors the API. */
function elapsedMs(wo: WorkOrder, until: number, now: number): number {
    const created = wo.createdAt ? new Date(wo.createdAt).getTime() : now;
    const pausedNow =
        wo.slaPausedAt && !wo.resolvedAt
            ? now - new Date(wo.slaPausedAt).getTime()
            : 0;
    return until - created - (wo.slaPausedMs ?? 0) - pausedNow;
}

/**
 * Live resolution-SLA status for a work order given its priority policy.
 * `now` is passed in so a ticking component recomputes every second.
 */
export function computeSla(
    wo: WorkOrder,
    policy: SlaPolicy | undefined,
    now: number,
): SlaStatus {
    if (!policy || !wo.createdAt) {
        return { state: 'none', remainingMs: 0, targetMs: 0 };
    }
    const targetMs = policy.resolutionMinutes * 60_000;

    if (wo.resolvedAt) {
        const spent = elapsedMs(wo, new Date(wo.resolvedAt).getTime(), now);
        return {
            state: spent <= targetMs ? 'met' : 'breached',
            remainingMs: targetMs - spent,
            targetMs,
        };
    }
    if (wo.slaPausedAt) {
        const spent = elapsedMs(wo, now, now);
        return { state: 'paused', remainingMs: targetMs - spent, targetMs };
    }
    const spent = elapsedMs(wo, now, now);
    const remainingMs = targetMs - spent;
    let state: SlaState = 'on_track';
    if (remainingMs <= 0) state = 'breached';
    else if (remainingMs <= targetMs * AT_RISK_THRESHOLD) state = 'at_risk';
    return { state, remainingMs, targetMs };
}

const STATE_META: Record<SlaState, { label: string; color: string }> = {
    met: { label: 'Met', color: 'var(--success, #16a34a)' },
    on_track: { label: 'On track', color: 'var(--success, #16a34a)' },
    at_risk: { label: 'At risk', color: 'var(--warning, #d97706)' },
    breached: { label: 'Breached', color: 'var(--danger)' },
    paused: { label: 'Paused', color: 'var(--text-secondary)' },
    none: { label: 'No SLA', color: 'var(--text-secondary)' },
};

export function slaStateMeta(state: SlaState) {
    return STATE_META[state];
}

/** Formats a duration (ms) as "2d 3h", "4h 12m", "9m 30s", or "—". */
export function formatDuration(ms: number): string {
    const overdue = ms < 0;
    let s = Math.floor(Math.abs(ms) / 1000);
    const d = Math.floor(s / 86400);
    s -= d * 86400;
    const h = Math.floor(s / 3600);
    s -= h * 3600;
    const m = Math.floor(s / 60);
    s -= m * 60;

    let out: string;
    if (d > 0) out = `${d}d ${h}h`;
    else if (h > 0) out = `${h}h ${m}m`;
    else out = `${m}m ${s}s`;
    return overdue ? `${out} over` : out;
}
