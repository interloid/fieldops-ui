'use client';

import { useMemo } from 'react';
import { Plus } from 'lucide-react';
import type { ColumnDef } from '@tanstack/react-table';

import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { useMounted } from '@/hooks/use-mounted';
import { useAssetsStore } from '@/store/assets-store';
import { useCustomersStore } from '@/store/customers-store';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import { OrgAvatar } from '@/components/ui/org-avatar';

import {
    CONTRACT_TYPES,
    CUSTOMER_STATUSES,
    getCustomerLogo,
    type ContractType,
    type Customer,
    type CustomerStatus,
} from '../data/customers';
import { CustomerDetailDialog } from './customer-detail-dialog';
import { CustomerFormDialog } from './customer-form-dialog';
import { CustomerRowActions } from './customer-row-actions';

const statusVariant: Record<CustomerStatus, BadgeVariant> = {
    Active: 'success',
    Prospect: 'primary',
    Inactive: 'neutral',
};

const contractVariant: Record<ContractType, BadgeVariant> = {
    Standard: 'neutral',
    Premium: 'warning',
    Enterprise: 'primary',
};

export function CustomersTable() {
    const mounted = useMounted();
    const customers = useCustomersStore((s) => s.items);
    const remove = useCustomersStore((s) => s.remove);
    const workOrders = useWorkOrdersStore((s) => s.items);
    const assets = useAssetsStore((s) => s.items);

    const columns = useMemo<ColumnDef<Customer>[]>(
        () => [
            {
                id: 'logo',
                header: 'logo',
                size: 56,
                enableSorting: false,
                cell: ({ row }) => (
                    <CustomerDetailDialog
                        customer={row.original}
                        trigger={
                            <button
                                type="button"
                                className="group flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-(--border-subtle) bg-surface shadow-2xs transition-transform hover:scale-105"
                                title={row.original.name}
                            >
                                <OrgAvatar
                                    name={row.original.name}
                                    logoUrl={row.original.logoUrl ?? getCustomerLogo(row.original.name)}
                                    size={32}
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
                    <CustomerDetailDialog
                        customer={row.original}
                        trigger={
                            <button
                                type="button"
                                className="font-medium text-left text-(--text-primary) transition-colors hover:text-primary hover:underline truncate block cursor-pointer"
                            >
                                {row.original.name}
                            </button>
                        }
                    />
                ),
            },
            {
                accessorKey: 'city',
                header: 'city',
                meta: { filterVariant: 'text', filterLabel: 'City' },
                cell: ({ row }) => (
                    <span className="text-(--text-secondary)">
                        {row.original.city || '—'}
                    </span>
                ),
            },
            {
                accessorKey: 'contactName',
                header: 'contact_name',
                meta: { filterVariant: 'text', filterLabel: 'Contact Name' },
                cell: ({ row }) => (
                    <span className="text-(--text-primary)">
                        {row.original.contactName}
                    </span>
                ),
            },
            {
                accessorKey: 'email',
                header: 'email',
                meta: { filterVariant: 'text', filterLabel: 'Email' },
                cell: ({ row }) => (
                    <span className="text-(--text-secondary)">
                        {row.original.email}
                    </span>
                ),
            },
            {
                accessorKey: 'industry',
                header: 'industry',
                meta: { filterVariant: 'enum', filterLabel: 'Industry' },
                cell: ({ getValue }) => (
                    <span className="text-(--text-secondary)">
                        {getValue<string>()}
                    </span>
                ),
            },
            {
                accessorKey: 'contractType',
                header: 'contract_type',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Contract Type',
                    filterOptions: CONTRACT_TYPES,
                },
                cell: ({ row }) => (
                    <Badge dot variant={contractVariant[row.original.contractType]}>
                        {row.original.contractType}
                    </Badge>
                ),
            },
            {
                id: 'openOrders',
                header: 'open_orders',
                meta: { filterVariant: 'number', filterLabel: 'Open Orders' },
                accessorFn: (c) =>
                    workOrders.filter(
                        (wo) =>
                            wo.customer === c.name && wo.status !== 'Completed',
                    ).length,
                cell: ({ getValue }) => (
                    <span className="text-(--text-primary)">
                        {getValue<number>()}
                    </span>
                ),
            },
            {
                accessorKey: 'status',
                header: 'status',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Status',
                    filterOptions: CUSTOMER_STATUSES,
                },
                cell: ({ row }) => (
                    <Badge dot variant={statusVariant[row.original.status]}>
                        {row.original.status}
                    </Badge>
                ),
            },
            {
                id: 'locationsCount',
                accessorFn: (c) => c.locations?.length ?? 0,
                meta: {
                    filterVariant: 'number',
                    filterLabel: 'Locations',
                    columnLabel: 'locations',
                    relation: true,
                    defaultHidden: true,
                },
            },
            {
                id: 'deliveryPointsCount',
                accessorFn: (c) =>
                    (c.locations ?? []).reduce(
                        (sum, l) => sum + (l.deliveryPoints?.length ?? 0),
                        0,
                    ),
                meta: {
                    filterVariant: 'number',
                    filterLabel: 'Delivery Points',
                    columnLabel: 'delivery_points',
                    relation: true,
                    defaultHidden: true,
                },
            },
            {
                id: 'assetsCount',
                accessorFn: (c) =>
                    assets.filter((a) => a.customer === c.name).length,
                meta: {
                    filterVariant: 'number',
                    filterLabel: 'Assets',
                    columnLabel: 'assets',
                    relation: true,
                    defaultHidden: true,
                },
            },
            {
                id: 'actions',
                header: '',
                enableSorting: false,
                cell: ({ row }) => <CustomerRowActions customer={row.original} />,
            },
        ],
        [workOrders, assets],
    );

    return (
        <DataTable
            columns={columns}
            data={mounted ? customers : []}
            loading={!mounted}
            searchPlaceholder="Search customers..."
            recordLabel="customer"
            getRowId={(c) => c.id}
            onDeleteSelected={(rows) => rows.forEach((r) => remove(r.id))}
            exportFileName="customers.csv"
            exportColumns={[
                { key: 'name', label: 'name' },
                { key: 'city', label: 'city' },
                { key: 'contactName', label: 'contact_name' },
                { key: 'email', label: 'email' },
                { key: 'phone', label: 'phone' },
                { key: 'industry', label: 'industry' },
                { key: 'contractType', label: 'contract_type' },
                { key: 'status', label: 'status' },
            ]}
            actions={
                <CustomerFormDialog
                    trigger={
                        <Button 
                        size="sm"
                        leftIcon={<Plus size={15} />}
                        >
                            
                            New Customer
                        </Button>
                    }
                />
            }
            emptyMessage="No customers found."
        />
    );
}
