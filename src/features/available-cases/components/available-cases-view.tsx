'use client';

import { useEffect, useState } from 'react';
import { Check, Clock, Link2, MapPin } from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useMounted } from '@/hooks/use-mounted';
import { useAvailableCasesStore } from '@/store/available-cases-store';
import { priorityVariant } from '@/features/work-orders/lib/badges';
import type { WorkOrderPriority } from '@/features/work-orders/data/work-orders';
import type { AvailableCase } from '@/services/available-cases.service';

function CaseMeta({ c }: Readonly<{ c: AvailableCase }>) {
    return (
        <>
            <p className="line-clamp-2 text-sm text-(--text-secondary)">
                {c.description}
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-(--text-secondary)">
                <span className="flex items-center gap-1">
                    <MapPin size={13} />
                    {c.location}
                </span>
                <span className="flex items-center gap-1">
                    <Clock size={13} />
                    {c.createdAt}
                </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                {c.category && <Badge variant="neutral">{c.category}</Badge>}
                <Badge variant="neutral">{c.serviceType}</Badge>
                {c.customerName && (
                    <span className="text-xs text-(--text-secondary)">
                        {c.customerName}
                    </span>
                )}
            </div>
        </>
    );
}

function CardHead({ c }: Readonly<{ c: AvailableCase }>) {
    return (
        <div className="flex items-start justify-between gap-2">
            <div>
                {c.caseNo && (
                    <span className="text-xs font-medium text-(--text-secondary) block">
                        #{c.caseNo}
                    </span>
                )}
                <h3 className="font-semibold text-(--text-primary)">
                    {c.subject}
                </h3>
            </div>
            <Badge
                variant={
                    priorityVariant[c.priority as WorkOrderPriority] ?? 'neutral'
                }
            >
                {c.priority}
            </Badge>
        </div>
    );
}

export function AvailableCasesView() {
    const mounted = useMounted();
    const items = useAvailableCasesStore((s) => s.items);
    const assigned = useAvailableCasesStore((s) => s.assigned);
    const loading = useAvailableCasesStore((s) => s.loading);
    const hydrated = useAvailableCasesStore((s) => s.hydrated);
    const interested = useAvailableCasesStore((s) => s.interested);
    const fetch = useAvailableCasesStore((s) => s.fetch);
    const expressInterest = useAvailableCasesStore((s) => s.expressInterest);

    const [busy, setBusy] = useState<string | null>(null);

    useEffect(() => {
        if (!hydrated) void fetch();
    }, [hydrated, fetch]);

    const onInterest = async (id: string) => {
        setBusy(id);
        try {
            await expressInterest(id);
        } finally {
            setBusy(null);
        }
    };

    if (!mounted || loading) {
        return (
            <div style={autoGridStyle(340)}>
                {Array.from({ length: 3 }).map((_, i) => (
                    <Card key={i}>
                        <Skeleton className="h-32 w-full" />
                    </Card>
                ))}
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Assigned to this operator (any status) */}
            {assigned.length > 0 && (
                <section className="space-y-3">
                    <h2 className="text-sm font-semibold uppercase tracking-wide text-(--text-secondary)">
                        Assigned to you ({assigned.length})
                    </h2>
                    <div style={autoGridStyle(340)}>
                        {assigned.map((c) => (
                            <Card
                                key={c.id}
                                className="flex flex-col gap-3 border-l-4 border-l-primary"
                            >
                                <CardHead c={c} />
                                <CaseMeta c={c} />
                                <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
                                    <Badge variant="primary">{c.status}</Badge>
                                    {(c.workOrderNo || c.workOrderId) && (
                                        <span className="flex items-center gap-1 text-xs text-success">
                                            <Link2 size={12} />
                                            Work order #{c.workOrderNo || c.workOrderId}
                                        </span>
                                    )}
                                </div>
                            </Card>
                        ))}
                    </div>
                </section>
            )}

            {/* Open, region-matched cases the operator can opt into */}
            <section className="space-y-3">
                {assigned.length > 0 && (
                    <h2 className="text-sm font-semibold uppercase tracking-wide text-(--text-secondary)">
                        Available in your region ({items.length})
                    </h2>
                )}

                {items.length === 0 ? (
                    <Card>
                        <div className="py-10 text-center text-sm text-(--text-secondary)">
                            No open cases match your coverage area right now. New
                            matching requests will appear here.
                        </div>
                    </Card>
                ) : (
                    <div style={autoGridStyle(340)}>
                        {items.map((c) => {
                            const opted = interested.includes(c.id);
                            return (
                                <Card key={c.id} className="flex flex-col gap-3">
                                    <CardHead c={c} />
                                    <CaseMeta c={c} />
                                    <div className="mt-auto pt-1">
                                        {opted ? (
                                            <Button variant="ghost" disabled>
                                                <Check size={16} />
                                                Interest sent
                                            </Button>
                                        ) : (
                                            <Button
                                                onClick={() =>
                                                    void onInterest(c.id)
                                                }
                                                loading={busy === c.id}
                                            >
                                                Express interest
                                            </Button>
                                        )}
                                    </div>
                                </Card>
                            );
                        })}
                    </div>
                )}
            </section>
        </div>
    );
}
