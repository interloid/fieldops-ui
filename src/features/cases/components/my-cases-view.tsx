'use client';

import { Pencil } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { priorityVariant } from '@/features/work-orders/lib/badges';
import { useMounted } from '@/hooks/use-mounted';
import { useAuthStore } from '@/store/auth-store';
import { useCasesStore } from '@/store/cases-store';

import { caseStatusVariant } from '../lib/badges';
import { EditCaseDrawer } from './edit-case-drawer';

export function MyCasesView() {
    const mounted = useMounted();
    const user = useAuthStore((s) => s.user);
    const cases = useCasesStore((s) => s.items);

    const customerName = user?.customerName ?? '';
    const myCases = cases.filter((c) => c.customerName === customerName);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <p className="text-sm text-(--text-secondary)">
                    Submitting as{' '}
                    <span className="font-medium text-(--text-primary)">
                        {customerName}
                    </span>
                </p>
            </div>

            {!mounted ? (
                <div className="space-y-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <Card key={i}>
                            <Skeleton className="h-16 w-full" />
                        </Card>
                    ))}
                </div>
            ) : myCases.length === 0 ? (
                <Card>
                    <p className="py-10 text-center text-sm text-(--text-secondary)">
                        You have no cases yet. Raise one to get help.
                    </p>
                </Card>
            ) : (
                <div className="space-y-3">
                    {myCases.map((c) => (
                        <Card key={c.id} hover className="p-5">
                            <div className="flex items-start justify-between gap-4">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-medium text-(--text-secondary)">
                                            {c.caseNo ? `#${c.caseNo}` : c.id}
                                        </span>
                                        <Badge variant={priorityVariant[c.priority]}>
                                            {c.priority}
                                        </Badge>
                                    </div>
                                    <p className="font-medium text-(--text-primary)">
                                        {c.subject}
                                    </p>
                                    <p className="text-sm text-(--text-secondary)">
                                        {c.serviceType} · {c.location}
                                    </p>
                                    <p className="text-sm text-(--text-secondary)">
                                        {c.description}
                                    </p>
                                </div>
                                <div className="flex flex-col items-end gap-2 shrink-0">
                                    <Badge variant={caseStatusVariant[c.status]}>
                                        {c.status}
                                    </Badge>
                                    {(c.workOrderNo || c.workOrderId) && (
                                        <span className="text-xs text-(--text-secondary)">
                                            → {c.workOrderNo || c.workOrderId}
                                        </span>
                                    )}
                                    <span className="text-xs text-(--text-secondary)">
                                        {c.createdAt}
                                    </span>
                                    {c.status !== 'Converted' && c.status !== 'Rejected' && (
                                        <EditCaseDrawer
                                            caseItem={c}
                                            trigger={
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    leftIcon={<Pencil size={13} />}
                                                >
                                                    Edit
                                                </Button>
                                            }
                                        />
                                    )}
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
