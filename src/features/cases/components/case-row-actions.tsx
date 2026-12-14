'use client';

import { useState } from 'react';
import {
    ArrowRight,
    CheckCircle2,
    Eye,
    MoreHorizontal,
    Pencil,
    Trash2,
    Users,
    XCircle,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from '@/components/ui/toast';
import { useCasesStore } from '@/store/cases-store';
import type { ServiceCase } from '../data/cases';
import { AssignOperatorDialog } from './assign-operator-dialog';
import { CaseDetailDialog } from './case-detail-dialog';
import { ConvertCaseDialog } from './convert-case-dialog';
import { EditCaseDrawer } from './edit-case-drawer';

export function CaseRowActions({ serviceCase }: { serviceCase: ServiceCase }) {
    const [detailOpen, setDetailOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [assignOpen, setAssignOpen] = useState(false);
    const [convertOpen, setConvertOpen] = useState(false);

    const setStatus = useCasesStore((s) => s.setStatus);
    const remove = useCasesStore((s) => s.remove);

    const terminal =
        serviceCase.status === 'Converted' || serviceCase.status === 'Rejected';
    const interestedCount = serviceCase.interestedOperatorIds?.length ?? 0;
    const assignLabel = serviceCase.assignedOperatorOrgId
        ? 'Reassign operator'
        : interestedCount > 0
          ? `Assign operator (${interestedCount})`
          : 'Assign operator';

    return (
        <div className="flex items-center justify-end gap-1">
            {/* Quick action: Convert to work order if open */}
            {!terminal && (
                <button
                    type="button"
                    onClick={() => setConvertOpen(true)}
                    className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-primary text-white hover:opacity-90 transition-opacity cursor-pointer shrink-0"
                >
                    <ArrowRight size={13} />
                    <span>Convert</span>
                </button>
            )}

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button
                        type="button"
                        aria-label="Case actions"
                        className="
                            flex h-8 w-8 items-center justify-center rounded-lg
                            text-(--text-secondary) transition-colors
                            hover:bg-[color-mix(in_srgb,var(--text-secondary)_12%,transparent)]
                            hover:text-(--text-primary) cursor-pointer
                        "
                    >
                        <MoreHorizontal size={18} />
                    </button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={() => setDetailOpen(true)}>
                        <Eye size={16} />
                        View details
                    </DropdownMenuItem>

                    {!terminal && (
                        <DropdownMenuItem onSelect={() => setEditOpen(true)}>
                            <Pencil size={16} />
                            Edit case
                        </DropdownMenuItem>
                    )}

                    <DropdownMenuItem onSelect={() => setAssignOpen(true)}>
                        <Users size={16} />
                        {assignLabel}
                    </DropdownMenuItem>

                    {!terminal && (
                        <>
                            <DropdownMenuSeparator />
                            {serviceCase.status === 'New' && (
                                <DropdownMenuItem
                                    onSelect={() => {
                                        void setStatus(serviceCase.id, 'In Review');
                                        toast.success(`Case #${serviceCase.caseNo} marked In Review`, {
                                            heading: 'Service Cases',
                                        });
                                    }}
                                >
                                    <CheckCircle2 size={16} />
                                    Mark In Review
                                </DropdownMenuItem>
                            )}

                            <DropdownMenuItem onSelect={() => setConvertOpen(true)}>
                                <ArrowRight size={16} />
                                Convert to Work Order
                            </DropdownMenuItem>

                            <DropdownMenuItem
                                onSelect={() => {
                                    void setStatus(serviceCase.id, 'Rejected');
                                    toast.warning(`Case #${serviceCase.caseNo} rejected`, {
                                        heading: 'Service Cases',
                                    });
                                }}
                                className="text-danger"
                            >
                                <XCircle size={16} />
                                Reject case
                            </DropdownMenuItem>
                        </>
                    )}

                    <DropdownMenuSeparator />
                    <ConfirmDialog
                        title="Delete Case"
                        description={`Are you sure you want to delete case #${serviceCase.caseNo}? This action cannot be undone.`}
                        confirmLabel="Delete"
                        confirmVariant="danger"
                        onConfirm={async () => {
                            await remove(serviceCase.id);
                            toast.success(`Case #${serviceCase.caseNo} deleted`, {
                                heading: 'Service Cases',
                            });
                        }}
                        trigger={
                            <DropdownMenuItem
                                onSelect={(e) => e.preventDefault()}
                                className="text-danger hover:bg-[color-mix(in_srgb,var(--danger)_10%,transparent)]"
                            >
                                <Trash2 size={16} />
                                Delete
                            </DropdownMenuItem>
                        }
                    />
                </DropdownMenuContent>
            </DropdownMenu>

            {/* Dialogs and drawers */}
            <CaseDetailDialog
                caseId={serviceCase.id}
                caseNo={serviceCase.caseNo}
                open={detailOpen}
                onOpenChange={setDetailOpen}
            />

            <EditCaseDrawer
                caseItem={serviceCase}
                open={editOpen}
                onOpenChange={setEditOpen}
            />

            <AssignOperatorDialog
                serviceCase={serviceCase}
                open={assignOpen}
                onOpenChange={setAssignOpen}
            />

            <ConvertCaseDialog
                serviceCase={serviceCase}
                open={convertOpen}
                onOpenChange={setConvertOpen}
            />
        </div>
    );
}
