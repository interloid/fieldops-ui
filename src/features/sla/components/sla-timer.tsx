'use client';

import { useEffect, useState } from 'react';

import type { WorkOrder } from '@/features/work-orders/data/work-orders';
import { useSlaStore } from '@/store/sla-store';
import { mergeSlaTargets, useSettingsStore } from '@/store/settings-store';

import {
    computeSla,
    formatDuration,
    slaStateMeta,
} from '../sla-compute';

/** Live resolution-SLA countdown + status pill for a work order. Ticks every second. */
export function SlaTimer({ workOrder }: { workOrder: WorkOrder }) {
    const policyFor = useSlaStore((s) => s.policyFor);
    const customerSla = useSettingsStore((s) => s.customerSla);
    // Apply a per-customer SLA override (Settings → Customer SLA) on top of the
    // global priority policy; undefined override fields inherit the global.
    const override = customerSla[workOrder.customer]?.[workOrder.priority];
    const merged = mergeSlaTargets(policyFor(workOrder.priority), override);
    const policy = merged
        ? { priority: workOrder.priority, ...merged }
        : undefined;
    const [now, setNow] = useState(() => Date.now());

    const isLive = !workOrder.resolvedAt && !workOrder.slaPausedAt;
    useEffect(() => {
        if (!isLive) return;
        const t = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(t);
    }, [isLive]);

    const { state, remainingMs } = computeSla(workOrder, policy, now);
    const meta = slaStateMeta(state);

    if (state === 'none') {
        return <span className="text-xs text-(--text-secondary)">—</span>;
    }

    const timeLabel =
        state === 'met'
            ? 'Resolved'
            : formatDuration(remainingMs);

    return (
        <div className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium tabular-nums font-mono">
            <span
                className="h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: meta.color }}
            />
            <span
                style={{
                    color:
                        state === 'breached'
                            ? 'var(--danger)'
                            : state === 'at_risk'
                                ? 'var(--warning)'
                                : 'var(--text-primary)',
                }}
            >
                {timeLabel}
            </span>
        </div>
    );
}
