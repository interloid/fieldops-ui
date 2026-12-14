import type { Technician } from '@/features/technicians/data/technicians';
import type {
    WorkOrder,
    WorkOrderPriority,
} from '@/features/work-orders/data/work-orders';

import { suggestSlot } from './capacity';
import { type Candidate, rankTechnicians } from './scoring';
import { type SlaRisk, slaRisk } from './sla';

/** Priority weighting used as a secondary sort after SLA urgency. */
const PRIORITY_RANK: Record<WorkOrderPriority, number> = {
    Critical: 0,
    High: 1,
    Medium: 2,
    Low: 3,
};

export type SuggestedSlot = {
    start: Date;
    end: Date;
    label: string;
};

export type ScheduleRecommendation = {
    order: WorkOrder;
    sla: SlaRisk;
    /** Ranked technicians, best first. */
    candidates: Candidate[];
    /** Highest-scoring eligible candidate, if any. */
    best: Candidate | null;
    /** Suggested time slot for the best candidate. */
    slot: SuggestedSlot | null;
    /** True when the order currently has no real technician assigned. */
    unassigned: boolean;
};

const UNASSIGNED_NAMES = new Set(['', 'unassigned', 'unallocated', '—', '-']);

export function isUnassigned(order: WorkOrder): boolean {
    return UNASSIGNED_NAMES.has((order.technician ?? '').trim().toLowerCase());
}

/**
 * A work order belongs in the scheduling backlog when it still needs dispatch
 * attention: open/overdue, or not yet accepted by its technician.
 */
export function needsScheduling(order: WorkOrder): boolean {
    if (order.status === 'Completed') return false;
    return (
        order.status === 'Open' ||
        order.status === 'Overdue' ||
        isUnassigned(order) ||
        order.accepted === false
    );
}

export type BacklogAnalysis = {
    recommendations: ScheduleRecommendation[];
    counts: {
        total: number;
        unassigned: number;
        breached: number;
        critical: number;
        atRisk: number;
    };
};

/**
 * Analyse the schedulable backlog: rank technicians per order, attach SLA risk
 * and a suggested slot, and order the list by urgency (SLA, then priority).
 * Pure — pass `now` (a timestamp) so callers control the reference clock.
 */
export function analyzeBacklog(
    orders: WorkOrder[],
    technicians: Technician[],
    now: number,
    topN = 3,
): BacklogAnalysis {
    const recommendations: ScheduleRecommendation[] = orders
        .filter(needsScheduling)
        .map((order) => {
            const ranked = rankTechnicians(order, technicians);
            const best = ranked.find((c) => c.eligible) ?? null;
            const slot = best
                ? suggestSlot(best.technician, order, now)
                : null;
            return {
                order,
                sla: slaRisk(order, now),
                candidates: ranked.slice(0, topN),
                best,
                slot,
                unassigned: isUnassigned(order),
            };
        })
        .sort((a, b) => {
            if (a.sla.rank !== b.sla.rank) return a.sla.rank - b.sla.rank;
            return (
                PRIORITY_RANK[a.order.priority] - PRIORITY_RANK[b.order.priority]
            );
        });

    const counts = {
        total: recommendations.length,
        unassigned: recommendations.filter((r) => r.unassigned).length,
        breached: recommendations.filter((r) => r.sla.tier === 'breached')
            .length,
        critical: recommendations.filter((r) => r.sla.tier === 'critical')
            .length,
        atRisk: recommendations.filter((r) => r.sla.tier === 'atRisk').length,
    };

    return { recommendations, counts };
}
