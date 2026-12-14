'use client';

import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import type { ColumnDef, ColumnFiltersState } from '@tanstack/react-table';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { useMounted } from '@/hooks/use-mounted';
import { useCasesStore } from '@/store/cases-store';
import type { SavedView } from '@/store/table-views-store';
import { toast } from '@/components/ui/toast';
import { CustomerLink } from '@/features/customers/components/customer-link';
import {
    CASE_STATUSES,
    type ServiceCase,
} from '../data/cases';
import {
    SERVICE_TYPES,
    WORK_ORDER_PRIORITIES,
} from '@/features/work-orders/data/work-orders';
import { caseStatusVariant } from '../lib/badges';
import { priorityVariant } from '@/features/work-orders/lib/badges';
import { CaseDetailDialog } from './case-detail-dialog';
import { CaseFormDialog } from './case-form-dialog';
import { CaseRowActions } from './case-row-actions';

/** Saved views for the cases queue */
const statusView = (label: string, statuses: string[]): SavedView => ({
    id: `case-${label.toLowerCase().replace(/\s+/g, '-')}`,
    label,
    value: [{ id: 'status', value: statuses }],
});

const CASE_VIEWS: SavedView[] = [
    { id: 'case-all', label: 'All', value: [] },
    statusView('Needs Action', ['New', 'In Review']),
    statusView('New', ['New']),
    statusView('In Review', ['In Review']),
    statusView('Converted', ['Converted']),
    statusView('Rejected', ['Rejected']),
];

const DEFAULT_CASE_FILTERS = CASE_VIEWS[1].value as ColumnFiltersState;

export function CasesTable({
    toolbarEnd,
}: Readonly<{ toolbarEnd?: React.ReactNode }> = {}) {
    const mounted = useMounted();
    const cases = useCasesStore((s) => s.items);
    const loading = useCasesStore((s) => s.loading);
    const remove = useCasesStore((s) => s.remove);

    const [detailCase, setDetailCase] = useState<{
        id: string;
        caseNo: string;
    } | null>(null);

    const columns = useMemo<ColumnDef<ServiceCase>[]>(
        () => [
            {
                accessorKey: 'caseNo',
                header: 'Case #',
                meta: { filterVariant: 'text', filterLabel: 'Case #' },
                cell: ({ row }) => (
                    <button
                        type="button"
                        onClick={() =>
                            setDetailCase({
                                id: row.original.id,
                                caseNo: row.original.caseNo,
                            })
                        }
                        className="font-semibold text-(--text-primary) transition-colors hover:text-primary hover:underline truncate block cursor-pointer"
                    >
                        #{row.original.caseNo}
                    </button>
                ),
            },
            {
                accessorKey: 'subject',
                header: 'Subject',
                meta: { filterVariant: 'text', filterLabel: 'Subject' },
                cell: ({ row }) => (
                    <div className="min-w-0 max-w-sm space-y-0.5">
                        <span className="block truncate font-medium text-(--text-primary)">
                            {row.original.subject}
                        </span>
                        <span className="block truncate text-xs text-(--text-secondary)">
                            {row.original.serviceType} · {row.original.location}
                        </span>
                    </div>
                ),
            },
            {
                accessorKey: 'customerName',
                header: 'Customer',
                meta: { filterVariant: 'text', filterLabel: 'Customer' },
                cell: ({ row }) => (
                    <CustomerLink name={row.original.customerName} />
                ),
            },
            {
                accessorKey: 'serviceType',
                header: 'Service Type',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Service Type',
                    filterOptions: SERVICE_TYPES,
                },
                cell: ({ getValue }) => {
                    const val = getValue<string>() ?? '—';
                    return (
                        <span className="text-(--text-secondary) truncate block">
                            {val}
                        </span>
                    );
                },
            },
            {
                accessorKey: 'priority',
                header: 'Priority',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Priority',
                    filterOptions: WORK_ORDER_PRIORITIES,
                },
                cell: ({ row }) => (
                    <Badge dot variant={priorityVariant[row.original.priority]}>
                        {row.original.priority}
                    </Badge>
                ),
            },
            {
                accessorKey: 'status',
                header: 'Status',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Status',
                    filterOptions: CASE_STATUSES,
                },
                cell: ({ row }) => (
                    <Badge dot variant={caseStatusVariant[row.original.status]}>
                        {row.original.status}
                    </Badge>
                ),
            },
            {
                accessorKey: 'workOrderNo',
                header: 'Work Order',
                meta: { filterVariant: 'text', filterLabel: 'Work Order' },
                cell: ({ row }) => {
                    const wo = row.original.workOrderNo;
                    if (!wo) {
                        return <span className="text-(--text-secondary)">—</span>;
                    }
                    return (
                        <span className="font-mono text-xs font-medium text-primary">
                            {wo}
                        </span>
                    );
                },
            },
            {
                accessorKey: 'createdAt',
                header: 'Created',
                meta: { filterVariant: 'date', filterLabel: 'Created' },
                cell: ({ getValue }) => {
                    const raw = getValue<string>();
                    if (!raw) return <span className="text-(--text-secondary)">—</span>;
                    const d = new Date(raw);
                    return (
                        <span className="text-xs text-(--text-secondary) whitespace-nowrap">
                            {isNaN(d.getTime())
                                ? raw
                                : d.toLocaleDateString('en-US', {
                                      month: 'short',
                                      day: 'numeric',
                                      year: 'numeric',
                                  })}
                        </span>
                    );
                },
            },
            {
                id: 'actions',
                header: '',
                enableSorting: false,
                cell: ({ row }) => <CaseRowActions serviceCase={row.original} />,
            },
        ],
        [],
    );

    const handleDeleteSelected = async (selectedCases: ServiceCase[]) => {
        for (const c of selectedCases) {
            await remove(c.id);
        }
        toast.success(`Deleted ${selectedCases.length} case(s)`, {
            heading: 'Service Cases',
        });
    };

    if (!mounted) return null;

    return (
        <>
            <DataTable
                columns={columns}
                data={cases}
                getRowId={(row) => row.id}
                loading={loading}
                emptyMessage="No service cases found"
                recordLabel="case"
                searchPlaceholder="Search cases by subject, customer, case #..."
                views={CASE_VIEWS}
                viewsKey="cases-grid-views"
                initialFilters={DEFAULT_CASE_FILTERS}
                selectionColor="primary"
                exportFileName="cases-export"
                onDeleteSelected={handleDeleteSelected}
                toolbarEnd={
                    <div className="flex items-center gap-2">
                        {toolbarEnd}
                        <CaseFormDialog
                            trigger={
                                <Button
                                    size="sm"
                                    variant="primary"
                                    leftIcon={<Plus size={16} />}
                                >
                                    New Case
                                </Button>
                            }
                        />
                    </div>
                }
            />

            {detailCase && (
                <CaseDetailDialog
                    caseId={detailCase.id}
                    caseNo={detailCase.caseNo}
                    open={Boolean(detailCase)}
                    onOpenChange={(open) => !open && setDetailCase(null)}
                />
            )}
        </>
    );
}
