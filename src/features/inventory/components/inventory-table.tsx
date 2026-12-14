'use client';

import { Plus } from 'lucide-react';
import type { ColumnDef } from '@tanstack/react-table';

import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { useMounted } from '@/hooks/use-mounted';
import { useAuthStore } from '@/store/auth-store';
import { useInventoryStore } from '@/store/inventory-store';

import {
    PART_CATEGORIES,
    type Part,
    type StockStatus,
    stockStatus,
} from '../data/inventory';
import { PartFormDialog } from './part-form-dialog';
import { PartRowActions } from './part-row-actions';

const STOCK_STATUSES: StockStatus[] = [
    'In Stock',
    'Low Stock',
    'Out of Stock',
];

const stockVariant: Record<StockStatus, BadgeVariant> = {
    'In Stock': 'success',
    'Low Stock': 'warning',
    'Out of Stock': 'danger',
};

const columns: ColumnDef<Part>[] = [
    {
        accessorKey: 'name',
        header: 'name',
        meta: {
            filterVariant: 'text',
            filterLabel: 'Part',
            columnLabel: 'name',
        },
        cell: ({ getValue }) => (
            <span className="font-medium text-(--text-primary)">
                {getValue<string>()}
            </span>
        ),
    },
    {
        accessorKey: 'sku',
        header: 'sku',
        meta: {
            filterVariant: 'text',
            filterLabel: 'SKU',
            columnLabel: 'sku',
        },
        cell: ({ getValue }) => (
            <span className="text-(--text-secondary)">
                {getValue<string>()}
            </span>
        ),
    },
    {
        accessorKey: 'category',
        header: 'category',
        meta: {
            filterVariant: 'enum',
            filterLabel: 'Category',
            columnLabel: 'category',
            filterOptions: PART_CATEGORIES,
        },
        cell: ({ getValue }) => (
            <span className="text-(--text-secondary)">
                {getValue<string>()}
            </span>
        ),
    },
    {
        accessorKey: 'location',
        header: 'location',
        meta: {
            filterVariant: 'text',
            filterLabel: 'Location',
            columnLabel: 'location',
        },
        cell: ({ getValue }) => (
            <span className="text-(--text-secondary)">
                {getValue<string>()}
            </span>
        ),
    },
    {
        accessorKey: 'quantity',
        header: 'quantity',
        meta: {
            filterVariant: 'number',
            filterLabel: 'Quantity',
            columnLabel: 'quantity',
        },
    },
    {
        accessorKey: 'unitPrice',
        header: 'unit_price',
        meta: {
            filterVariant: 'number',
            filterLabel: 'Unit Price',
            columnLabel: 'unit_price',
        },
        cell: ({ getValue }) => (
            <span className="text-(--text-secondary)">
                ${getValue<number>().toFixed(2)}
            </span>
        ),
    },
    {
        id: 'stock',
        header: 'stock_status',
        accessorFn: (p) => stockStatus(p),
        meta: {
            filterVariant: 'enum',
            filterLabel: 'Stock',
            columnLabel: 'stock_status',
            filterOptions: STOCK_STATUSES,
        },
        cell: ({ getValue }) => {
            const status = getValue<StockStatus>();
            return <Badge dot variant={stockVariant[status]}>{status}</Badge>;
        },
    },
];

const actionsColumn: ColumnDef<Part> = {
    id: 'actions',
    header: '',
    enableSorting: false,
    cell: ({ row }) => <PartRowActions part={row.original} />,
};

export function InventoryTable() {
    const mounted = useMounted();
    const items = useInventoryStore((s) => s.items);
    const remove = useInventoryStore((s) => s.remove);
    const role = useAuthStore((s) => s.role);
    // Technicians consult stock read-only; the office manages it.
    const canManage = role === 'admin' || role === 'manager';

    return (
        <DataTable
            columns={canManage ? [...columns, actionsColumn] : columns}
            data={mounted ? items : []}
            loading={!mounted}
            searchPlaceholder="Search parts..."
            recordLabel="part"
            getRowId={(p) => p.id}
            onDeleteSelected={
                canManage
                    ? (rows) => rows.forEach((r) => remove(r.id))
                    : undefined
            }
            exportFileName="inventory.csv"
            exportColumns={[
                { key: 'name', label: 'name' },
                { key: 'sku', label: 'sku' },
                { key: 'category', label: 'category' },
                { key: 'location', label: 'location' },
                { key: 'quantity', label: 'quantity' },
                { key: 'reorderLevel', label: 'reorder_level' },
                { key: 'unitPrice', label: 'unit_price' },
            ]}
            actions={
                canManage ? (
                    <PartFormDialog
                        trigger={
                            <Button 
                            size="sm"
                            leftIcon={<Plus size={15} />}
                            >
                                New Part
                            </Button>
                        }
                    />
                ) : undefined
            }
            emptyMessage="No parts found."
        />
    );
}
