'use client';

import { Badge, type BadgeVariant } from '@/components/ui/badge';

import { type SlaRisk, type SlaRiskTier } from '../lib/scheduling';

export const SLA_RISK_VARIANT: Record<SlaRiskTier, BadgeVariant> = {
    breached: 'danger',
    critical: 'danger',
    atRisk: 'warning',
    onTrack: 'success',
    none: 'neutral',
};

export const SLA_RISK_LABEL: Record<SlaRiskTier, string> = {
    breached: 'Breached',
    critical: 'Critical',
    atRisk: 'At risk',
    onTrack: 'On track',
    none: 'No SLA',
};

/** Ordered tier labels for enum filters / legends (most urgent first). */
export const SLA_RISK_ORDER: SlaRiskTier[] = [
    'breached',
    'critical',
    'atRisk',
    'onTrack',
    'none',
];

/**
 * Compact SLA risk-tier chip. Pure — the caller computes `risk` (via slaRisk)
 * with its own stable clock so the badge itself does nothing impure.
 */
export function SlaRiskChip({
    risk,
    showTime = false,
}: {
    risk: SlaRisk;
    showTime?: boolean;
}) {
    return (
        <Badge dot variant={SLA_RISK_VARIANT[risk.tier]} className="whitespace-nowrap">
            {SLA_RISK_LABEL[risk.tier]}
            {showTime && risk.tier !== 'none' && ` · ${risk.label}`}
        </Badge>
    );
}
