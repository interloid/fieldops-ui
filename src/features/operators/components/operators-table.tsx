'use client';

import { useEffect, useMemo } from 'react';
import { Pencil, Plus } from 'lucide-react';
import type { ColumnDef } from '@tanstack/react-table';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { useOperatorsStore } from '@/store/operators-store';

import {
    CATEGORY_LABELS,
    OPERATOR_STATUSES,
    type Operator,
    type ServiceCategory,
} from '../data/operators';
import { OperatorFormDialog } from './operator-form-dialog';
import { EditOperatorDrawer } from './edit-operator-drawer';

export function OperatorsTable() {
    const items = useOperatorsStore((s) => s.items);
    const loading = useOperatorsStore((s) => s.loading);
    const hydrated = useOperatorsStore((s) => s.hydrated);
    const fetch = useOperatorsStore((s) => s.fetch);
    const remove = useOperatorsStore((s) => s.remove);

    useEffect(() => {
        if (!hydrated) void fetch();
    }, [hydrated, fetch]);

    const columns = useMemo<ColumnDef<Operator>[]>(
        () => [
            {
                accessorKey: 'name',
                header: 'name',
                meta: { filterVariant: 'text', filterLabel: 'Name' },
                cell: ({ row }) => (
                    <span className="font-medium text-(--text-primary)">
                        {row.original.name}
                    </span>
                ),
            },
            {
                id: 'categories',
                header: 'categories',
                meta: { columnLabel: 'categories' },
                cell: ({ row }) => (
                    <div className="flex flex-wrap gap-1">
                        {row.original.categories.map((c) => (
                            <Badge key={c} variant="neutral">
                                {CATEGORY_LABELS[c as ServiceCategory] ?? c}
                            </Badge>
                        ))}
                    </div>
                ),
            },
            {
                id: 'coverage',
                header: 'coverage',
                meta: { columnLabel: 'coverage' },
                cell: ({ row }) => (
                    <span className="text-(--text-secondary)">
                        {row.original.serviceAreas.length} area
                        {row.original.serviceAreas.length === 1 ? '' : 's'}
                    </span>
                ),
            },
            {
                accessorKey: 'region',
                header: 'region',
                meta: { filterVariant: 'text', filterLabel: 'Region' },
                cell: ({ getValue }) => (
                    <span className="text-(--text-secondary)">
                        {getValue<string>() ?? '—'}
                    </span>
                ),
            },
            {
                accessorKey: 'status',
                header: 'status',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Status',
                    filterOptions: OPERATOR_STATUSES,
                },
                cell: ({ getValue }) => {
                    const s = getValue<string>();
                    return (
                        <Badge
                            variant={s === 'Active' ? 'success' : 'neutral'}
                        >
                            {s}
                        </Badge>
                    );
                },
            },
            {
                accessorKey: 'rating',
                header: 'rating',
                cell: ({ getValue }) => (
                    <span className="text-(--text-secondary)">
                        {getValue<number>()?.toFixed(1) ?? '—'}
                    </span>
                ),
            },
            {
                id: 'actions',
                header: '',
                enableSorting: false,
                meta: { columnLabel: 'Actions' },
                cell: ({ row }) => (
                    <EditOperatorDrawer
                        operator={row.original}
                        trigger={
                            <Button 
                                variant="ghost"
                                size="sm"
                                leftIcon={<Pencil size={14} />}
                                >
                                 Edit
                            </Button>
                        }
                    />
                ),
            },
        ],
        [],
    );

    return (
        <DataTable
            columns={columns}
            data={items}
            loading={loading && !hydrated}
            getRowId={(o) => o.id}
            searchPlaceholder="Search operators..."
            recordLabel="operator"
            emptyMessage="No operators yet. Add the service companies you dispatch to."
            onDeleteSelected={(rows) => rows.forEach((r) => void remove(r.id))}
            exportFileName="operators.csv"
            actions={
                <OperatorFormDialog
                    trigger={
                        <Button 
                        size="sm"
                        leftIcon={<Plus size={15} />}
                        >
                            New operator
                        </Button>
                    }
                />
            }
        />
    );
}
