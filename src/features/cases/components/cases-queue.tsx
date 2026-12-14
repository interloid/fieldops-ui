'use client';

import { useMounted } from '@/hooks/use-mounted';
import { useCasesStore } from '@/store/cases-store';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { priorityVariant } from '@/features/work-orders/lib/badges';
import { cn } from '@/lib/cn';
import type { ServiceCase } from '../data/cases';
import { caseStatusVariant } from '../lib/badges';
import { CaseRowActions } from './case-row-actions';
import { CasesTable } from './cases-table';

/** Most recent case first (falls back to id order when dates tie). */
function byRecency(a: ServiceCase, b: ServiceCase) {
    return (
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() ||
        b.id.localeCompare(a.id)
    );
}

function FeaturedCase({
    c,
    primary,
}: Readonly<{
    c: ServiceCase;
    primary: boolean;
}>) {
    return (
        <Card
            className={cn(
                'p-4',
                primary
                    ? 'border-l-4 border-l-primary'
                    : 'border-l-4 border-l-(--border)',
            )}
        >
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-medium text-(--text-secondary)">
                            #{c.caseNo}
                        </span>
                        <Badge variant={caseStatusVariant[c.status]}>
                            {c.status}
                        </Badge>
                        <Badge variant={priorityVariant[c.priority]}>
                            {c.priority}
                        </Badge>
                    </div>
                    <p className="truncate font-semibold text-(--text-primary)">
                        {c.subject}
                    </p>
                    <p className="truncate text-sm text-(--text-secondary)">
                        {c.customerName} · {c.serviceType} · {c.location}
                    </p>
                </div>
                <CaseRowActions serviceCase={c} />
            </div>
        </Card>
    );
}

export function CasesQueue() {
    const mounted = useMounted();
    const cases = useCasesStore((s) => s.items);
    const loading = useCasesStore((s) => s.loading);

    const sorted = [...cases].sort(byRecency);
    const featured = sorted
        .filter((c) => c.status === 'New' || c.status === 'In Review')
        .slice(0, 3);

    if (!mounted || (loading && cases.length === 0)) {
        return (
            <div className="space-y-4">
                <Card>
                    <Skeleton className="h-24 w-full" />
                </Card>
                <Card>
                    <Skeleton className="h-64 w-full" />
                </Card>
            </div>
        );
    }

    return (
        <div className="space-y-5">
            {featured.length > 0 && (
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-(--text-primary)">
                            Recent open cases
                        </h3>
                        <span className="text-xs text-(--text-secondary)">
                            {featured.length} shown
                        </span>
                    </div>
                    {featured.map((c, i) => (
                        <FeaturedCase key={c.id} c={c} primary={i === 0} />
                    ))}
                </div>
            )}

            <CasesTable />
        </div>
    );
}
