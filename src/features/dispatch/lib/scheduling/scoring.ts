import type { Technician } from '@/features/technicians/data/technicians';
import type {
    ServiceType,
    WorkOrder,
} from '@/features/work-orders/data/work-orders';

import { technicianLoad } from './capacity';

/**
 * Which technician skills are relevant to each service type. Used to gauge how
 * well a technician's skill set fits the work required. Emergency work accepts
 * any skilled hand, so it maps to an empty (wildcard) list.
 */
const SERVICE_SKILL_MAP: Record<ServiceType, string[]> = {
    Installation: ['Installation', 'HVAC', 'Electrical', 'Mechanical'],
    Repair: ['Diagnostics', 'Electrical', 'Plumbing', 'Mechanical', 'HVAC'],
    Maintenance: ['HVAC', 'Mechanical', 'Plumbing', 'Electrical'],
    Inspection: ['Diagnostics', 'Inspection'],
    Emergency: [],
};

/** Relative importance of each scoring factor; weights sum to 100. */
export const SCORE_WEIGHTS = {
    skill: 35,
    availability: 25,
    capacity: 25,
    rating: 15,
} as const;

export type ScoreFactor = {
    key: keyof typeof SCORE_WEIGHTS;
    label: string;
    /** 0..1 quality of the match on this factor. */
    ratio: number;
    /** Weighted points contributed (ratio × weight), rounded. */
    points: number;
    max: number;
    /** Short human explanation shown in the breakdown. */
    detail: string;
};

export type Candidate = {
    technician: Technician;
    /** 0..100 overall fit. */
    score: number;
    factors: ScoreFactor[];
    /**
     * Eligible = can realistically take the job now (on duty, has headroom).
     * Ineligible candidates are still scored so dispatchers see why.
     */
    eligible: boolean;
    /** Reasons the candidate is ineligible, if any. */
    blockers: string[];
};

function availabilityRatio(tech: Technician): number {
    switch (tech.status) {
        case 'Available':
            return 1;
        case 'On Job':
            return 0.5;
        default:
            return 0; // Off Duty
    }
}

function skillMatch(
    tech: Technician,
    serviceType: ServiceType | undefined,
): { ratio: number; detail: string } {
    if (!serviceType) {
        return { ratio: 0.5, detail: 'No service type specified' };
    }
    const relevant = SERVICE_SKILL_MAP[serviceType];

    // Emergency (wildcard): any skilled technician qualifies.
    if (relevant.length === 0) {
        const ratio = tech.skills.length > 0 ? 1 : 0.4;
        return {
            ratio,
            detail: tech.skills.length
                ? 'Emergency — any skilled hand'
                : 'No listed skills',
        };
    }

    const matched = tech.skills.filter((s) => relevant.includes(s));
    if (matched.length === 0) {
        return { ratio: 0.25, detail: `No ${serviceType} skills` };
    }
    // One relevant skill is a solid fit; extra relevant skills nudge it up.
    const ratio = Math.min(1, 0.7 + 0.15 * (matched.length - 1));
    return { ratio, detail: `Skills: ${matched.join(', ')}` };
}

/** Score a single technician against a work order. */
export function scoreTechnician(
    order: WorkOrder,
    tech: Technician,
): Candidate {
    const load = technicianLoad(tech);

    const skill = skillMatch(tech, order.serviceType);
    const availability = availabilityRatio(tech);
    const capacityRatio = 1 - load.utilisation;
    const ratingRatio = Math.max(0, Math.min(1, tech.rating / 5));

    const factors: ScoreFactor[] = [
        {
            key: 'skill',
            label: 'Skill fit',
            ratio: skill.ratio,
            points: Math.round(skill.ratio * SCORE_WEIGHTS.skill),
            max: SCORE_WEIGHTS.skill,
            detail: skill.detail,
        },
        {
            key: 'availability',
            label: 'Availability',
            ratio: availability,
            points: Math.round(availability * SCORE_WEIGHTS.availability),
            max: SCORE_WEIGHTS.availability,
            detail: tech.status,
        },
        {
            key: 'capacity',
            label: 'Capacity',
            ratio: capacityRatio,
            points: Math.round(capacityRatio * SCORE_WEIGHTS.capacity),
            max: SCORE_WEIGHTS.capacity,
            detail: load.atCapacity
                ? 'At capacity'
                : `${load.headroom} slot${load.headroom === 1 ? '' : 's'} free`,
        },
        {
            key: 'rating',
            label: 'Rating',
            ratio: ratingRatio,
            points: Math.round(ratingRatio * SCORE_WEIGHTS.rating),
            max: SCORE_WEIGHTS.rating,
            detail: `${tech.rating.toFixed(1)} / 5`,
        },
    ];

    const score = factors.reduce((sum, f) => sum + f.points, 0);

    const blockers: string[] = [];
    if (tech.status === 'Off Duty') blockers.push('Off duty');
    if (load.atCapacity) blockers.push('At capacity');

    return {
        technician: tech,
        score,
        factors,
        eligible: blockers.length === 0,
        blockers,
    };
}

/**
 * Rank every technician for a work order, best first. Eligible candidates are
 * always ordered above ineligible ones, then by score.
 */
export function rankTechnicians(
    order: WorkOrder,
    technicians: Technician[],
): Candidate[] {
    return technicians
        .map((tech) => scoreTechnician(order, tech))
        .sort((a, b) => {
            if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
            return b.score - a.score;
        });
}
