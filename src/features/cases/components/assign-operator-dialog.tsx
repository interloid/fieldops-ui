'use client';

import { useState, type ReactNode } from 'react';
import { Check, MapPin } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    Drawer,
    DrawerBody,
    DrawerContent,
    DrawerDescription,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from '@/components/ui/drawer';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/toast';
import { casesService } from '@/services/cases.service';
import { useCasesStore } from '@/store/cases-store';

import type { InterestedOperator, ServiceCase } from '../data/cases';

type AssignOperatorDialogProps = Readonly<{
    serviceCase: ServiceCase;
    trigger?: ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}>;

export function AssignOperatorDialog({
    serviceCase,
    trigger,
    open: controlledOpen,
    onOpenChange: controlledOnOpenChange,
}: AssignOperatorDialogProps) {
    const [internalOpen, setInternalOpen] = useState(false);
    const open = controlledOpen ?? internalOpen;
    const setOpen = controlledOnOpenChange ?? setInternalOpen;

    const [loading, setLoading] = useState(false);
    const [operators, setOperators] = useState<InterestedOperator[]>([]);
    const [busy, setBusy] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const assignOperator = useCasesStore((s) => s.assignOperator);

    const load = async () => {
        setLoading(true);
        setError(null);
        try {
            setOperators(await casesService.assignableOperators(serviceCase.id));
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Could not load operators.');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenChange = (next: boolean) => {
        setOpen(next);
        if (next) void load();
    };

    const onAssign = async (orgId: string) => {
        setBusy(orgId);
        setError(null);
        try {
            await assignOperator(serviceCase.id, orgId);
            toast.success('Operator assigned successfully');
            setOpen(false);
        } catch (e) {
            const msg = e instanceof Error ? e.message : 'Could not assign.';
            setError(msg);
            toast.error(msg);
        } finally {
            setBusy(null);
        }
    };

    const assignedId = serviceCase.assignedOperatorOrgId;

    return (
        <Drawer open={open} onOpenChange={handleOpenChange}>
            {trigger && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
            <DrawerContent className="max-w-md sm:max-w-md">
                <DrawerHeader>
                    <DrawerTitle>Assign an operator</DrawerTitle>
                    <DrawerDescription>
                        Choose an operator for “{serviceCase.subject}”. Ones that
                        expressed interest are marked.
                    </DrawerDescription>
                </DrawerHeader>

                <DrawerBody className="space-y-2">
                    {loading &&
                        Array.from({ length: 2 }).map((_, i) => (
                            <Skeleton key={i} className="h-14 w-full" />
                        ))}

                    {!loading && operators.length === 0 && (
                        <p className="py-6 text-center text-sm text-(--text-secondary)">
                            No operators are registered yet.
                        </p>
                    )}

                    {!loading &&
                        operators.map((op) => {
                            const isAssigned = assignedId === op.orgId;
                            return (
                                <div
                                    key={op.orgId}
                                    className="flex items-center justify-between gap-3 rounded-xl border border-(--border-subtle) px-3 py-2.5"
                                >
                                    <div className="min-w-0">
                                        <p className="flex items-center gap-2 font-medium text-(--text-primary)">
                                            {op.name}
                                            {op.interested && (
                                                <span className="rounded-full bg-[color-mix(in_srgb,var(--primary)_14%,transparent)] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                                                    Interested
                                                </span>
                                            )}
                                        </p>
                                        {op.region && (
                                            <p className="flex items-center gap-1 text-xs text-(--text-secondary)">
                                                <MapPin size={12} />
                                                {op.region}
                                            </p>
                                        )}
                                    </div>
                                    {isAssigned ? (
                                        <span className="flex items-center gap-1 text-sm font-medium text-success">
                                            <Check size={15} />
                                            Assigned
                                        </span>
                                    ) : (
                                        <Button
                                            size="sm"
                                            loading={busy === op.orgId}
                                            onClick={() => void onAssign(op.orgId)}
                                        >
                                            Assign
                                        </Button>
                                    )}
                                </div>
                            );
                        })}

                    {error && (
                        <p className="text-sm text-danger">{error}</p>
                    )}
                </DrawerBody>
            </DrawerContent>
        </Drawer>
    );
}
