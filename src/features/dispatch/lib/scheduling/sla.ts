import type { WorkOrder } from '@/features/work-orders/data/work-orders';

/**
 * SLA risk tiers, ordered by urgency (most urgent first). Drives both the
 * scheduling order of the backlog and the colour treatment in the UI.
 */
export const SLA_RISK_TIERS = [
    'breached',
    'critical',
    'atRisk',
    'onTrack',
    'none',
] as const;

export type SlaRiskTier = (typeof SLA_RISK_TIERS)[number];

export type SlaRisk = {
    tier: SlaRiskTier;
    /** Milliseconds until the SLA due moment. Negative once breached. */
    msRemaining: number | null;
    /** Human label, e.g. "1h 50m left" or "3h overdue". */
    label: string;
    /** Rank used for sorting — lower is more urgent. */
    rank: number;
};

/** Thresholds (in hours) that separate the risk tiers. */
const CRITICAL_HOURS = 2;
const AT_RISK_HOURS = 8;

const HOUR_MS = 60 * 60 * 1000;

/** Parse a work order `due` value into a timestamp, tolerating date-only. */
function parseDue(due: string | undefined): number | null {
    if (!due) return null;
    const ts = Date.parse(due);
    return Number.isNaN(ts) ? null : ts;
}

function formatDelta(ms: number): string {
    const abs = Math.abs(ms);
    const h = Math.floor(abs / HOUR_MS);
    const m = Math.floor((abs % HOUR_MS) / (60 * 1000));
    const parts = h > 0 ? `${h}h ${m}m` : `${m}m`;
    return ms < 0 ? `${parts} overdue` : `${parts} left`;
}

/**
 * Classify a work order's SLA position relative to `now`. Completed orders and
 * orders with no due date carry no risk.
 */
export function slaRisk(order: WorkOrder, now: number): SlaRisk {
    if (order.status === 'Completed') {
        return { tier: 'none', msRemaining: null, label: 'Met', rank: 99 };
    }

    const dueTs = parseDue(order.due);
    if (dueTs === null) {
        return { tier: 'none', msRemaining: null, label: 'No SLA', rank: 90 };
    }

    const msRemaining = dueTs - now;
    const hours = msRemaining / HOUR_MS;
    const label = formatDelta(msRemaining);

    if (msRemaining < 0) {
        return { tier: 'breached', msRemaining, label, rank: 0 };
    }
    if (hours <= CRITICAL_HOURS) {
        return { tier: 'critical', msRemaining, label, rank: 1 };
    }
    if (hours <= AT_RISK_HOURS) {
        return { tier: 'atRisk', msRemaining, label, rank: 2 };
    }
    return { tier: 'onTrack', msRemaining, label, rank: 3 };
}
