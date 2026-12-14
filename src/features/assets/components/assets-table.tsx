'use client';

import { useMemo } from 'react';
import { Plus } from 'lucide-react';
import type { ColumnDef } from '@tanstack/react-table';

import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { useMounted } from '@/hooks/use-mounted';
import { useAssetsStore } from '@/store/assets-store';
import { useAuthStore } from '@/store/auth-store';
import { useCustomersStore } from '@/store/customers-store';
import { CustomerLink } from '@/features/customers/components/customer-link';

import {
    ASSET_STATUSES,
    ASSET_WARRANTIES,
    type Asset,
    type AssetStatus,
} from '../data/assets';
import { AssetDetailDialog } from './asset-detail-dialog';
import { AssetFormDialog } from './asset-form-dialog';
import { AssetImage } from './asset-image';
import { AssetImagesDrawer } from './asset-images-drawer';
import { AssetRowActions } from './asset-row-actions';

const statusVariant: Record<AssetStatus, BadgeVariant> = {
    Operational: 'success',
    Maintenance: 'warning',
    'Out of Service': 'danger',
};

function healthColor(health: number) {
    if (health >= 80) return 'var(--success)';
    if (health >= 50) return 'var(--warning)';
    return 'var(--danger)';
}

export function AssetsTable() {
    const mounted = useMounted();
    const assets = useAssetsStore((s) => s.items);
    const remove = useAssetsStore((s) => s.remove);
    const fetchAssets = useAssetsStore((s) => s.fetch);
    const customers = useCustomersStore((s) => s.items);
    const role = useAuthStore((s) => s.role);
    // Technicians get a read-only view — assets are managed by the office.
    const canManage = role === 'admin' || role === 'manager';

    const columns = useMemo<ColumnDef<Asset>[]>(
        () => [
            {
                id: 'image',
                header: 'image',
                enableSorting: false,
                size: 56,
                meta: {
                    columnLabel: 'Image',
                },
                cell: ({ row }) => (
                    <AssetImagesDrawer
                        asset={row.original}
                        trigger={
                            <button
                                type="button"
                                className="group relative flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-(--border-subtle) bg-(--surface-muted) shadow-2xs transition-transform hover:scale-105"
                                aria-label={`View all images for ${row.original.name}`}
                            >
                                <AssetImage
                                    asset={row.original}
                                    className="h-full w-full object-cover"
                                    previewOnHover
                                />
                            </button>
                        }
                    />
                ),
            },
            {
                accessorKey: 'name',
                header: 'name',
                meta: { filterVariant: 'text', filterLabel: 'Name' },
                cell: ({ row }) => (
                    <AssetDetailDialog
                        asset={row.original}
                        trigger={
                            <button className="text-left font-medium text-(--text-primary) transition-colors hover:text-primary hover:underline truncate block">
                                {row.original.name}
                            </button>
                        }
                    />
                ),
            },
            {
                accessorKey: 'category',
                header: 'category',
                meta: { filterVariant: 'text', filterLabel: 'Category' },
                cell: ({ getValue }) => (
                    <span className="text-(--text-secondary)">
                        {getValue<string>() ?? '—'}
                    </span>
                ),
            },
            {
                accessorKey: 'serial',
                header: 'serial_no',
                meta: { filterVariant: 'text', filterLabel: 'Serial No.' },
                cell: ({ getValue }) => (
                    <span className="text-(--text-secondary)">
                        {getValue<string>()}
                    </span>
                ),
            },
            {
                accessorKey: 'customer',
                header: 'customer',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Customer',
                    columnLabel: 'customer',
                },
                cell: ({ row }) => (
                    <CustomerLink name={row.original.customer} />
                ),
            },
            {
                accessorKey: 'health',
                header: 'health',
                meta: { filterVariant: 'number', filterLabel: 'Health' },
                cell: ({ row }) => (
                    <div className="flex items-center gap-2">
                        <div className="h-2 w-20 rounded-full bg-background">
                            <div
                                className="h-2 rounded-full transition-all"
                                style={{
                                    width: `${row.original.health}%`,
                                    backgroundColor: healthColor(
                                        row.original.health,
                                    ),
                                }}
                            />
                        </div>
                        <span className="text-xs text-(--text-secondary)">
                            {row.original.health}%
                        </span>
                    </div>
                ),
            },
            {
                accessorKey: 'warranty',
                header: 'warranty',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Warranty',
                    filterOptions: ASSET_WARRANTIES,
                },
                cell: ({ getValue }) => (
                    <span className="text-(--text-secondary)">
                        {getValue<string>()}
                    </span>
                ),
            },
            {
                accessorKey: 'status',
                header: 'status',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Status',
                    filterOptions: ASSET_STATUSES,
                },
                cell: ({ row }) => (
                    <Badge dot variant={statusVariant[row.original.status]}>
                        {row.original.status}
                    </Badge>
                ),
            },
            {
                id: 'customerCity',
                accessorFn: (a) =>
                    a.customerDetails?.city ??
                    customers.find((c) => c.name === a.customer)?.city ?? '',
                meta: {
                    filterVariant: 'text',
                    filterLabel: 'Customer City',
                    columnLabel: 'Customer City',
                    relation: true,
                    include: 'customer',
                    defaultHidden: true,
                },
            },
            {
                id: 'customerContract',
                accessorFn: (a) =>
                    a.customerDetails?.contractType ??
                    customers.find((c) => c.name === a.customer)
                        ?.contractType ?? '',
                meta: {
                    filterVariant: 'text',
                    filterLabel: 'Customer Contract',
                    columnLabel: 'Customer Contract',
                    relation: true,
                    include: 'customer',
                    defaultHidden: true,
                },
            },
            {
                id: 'locationName',
                accessorFn: (a) => {
                    if (!a.locationId) return '';
                    for (const c of customers) {
                        const loc = c.locations?.find(
                            (l) => String(l.id) === a.locationId,
                        );
                        if (loc) return loc.name;
                    }
                    return '';
                },
                meta: {
                    filterVariant: 'text',
                    filterLabel: 'Location',
                    columnLabel: 'Location',
                    relation: true,
                    include: 'customer',
                    defaultHidden: true,
                },
            },
            {
                id: 'deliveryPointName',
                accessorFn: (a) => {
                    if (!a.deliveryPointId) return '';
                    for (const c of customers) {
                        for (const loc of c.locations ?? []) {
                            const dp = loc.deliveryPoints?.find(
                                (d) => String(d.id) === a.deliveryPointId,
                            );
                            if (dp) return dp.name;
                        }
                    }
                    return '';
                },
                meta: {
                    filterVariant: 'text',
                    filterLabel: 'Delivery Point',
                    columnLabel: 'Delivery Point',
                    relation: true,
                    include: 'customer',
                    defaultHidden: true,
                },
            },
            ...(canManage
                ? [
                      {
                          id: 'actions',
                          header: '',
                          enableSorting: false,
                          cell: ({ row }) => (
                              <AssetRowActions asset={row.original} />
                          ),
                      } satisfies ColumnDef<Asset>,
                  ]
                : []),
        ],
        [customers, canManage],
    );

    return (
        <DataTable
            columns={columns}
            data={mounted ? assets : []}
            loading={!mounted}
            searchPlaceholder="Search assets..."
            recordLabel="asset"
            getRowId={(a) => a.id}
            onDeleteSelected={
                canManage
                    ? (rows) => rows.forEach((r) => remove(r.id))
                    : undefined
            }
            exportFileName="assets.csv"
            exportColumns={[
                { key: 'name', label: 'name' },
                { key: 'category', label: 'category' },
                { key: 'serial', label: 'serial_no' },
                { key: 'customer', label: 'customer' },
                { key: 'health', label: 'health' },
                { key: 'warranty', label: 'warranty' },
                { key: 'status', label: 'status' },
            ]}
            actions={
                canManage ? (
                    <AssetFormDialog
                        trigger={
                            <Button 
                            size="sm"
                            leftIcon={<Plus size={15} />}
                            >
                                New Asset
                            </Button>
                        }
                    />
                ) : undefined
            }
            emptyMessage="No assets registered yet."
            onIncludesChange={(includes) => {
                fetchAssets({
                    include: includes.length ? includes.join(',') : undefined,
                });
            }}
        />
    );
}
