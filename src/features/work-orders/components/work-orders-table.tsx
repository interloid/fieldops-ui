'use client';

import { useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import type { ColumnDef, ColumnFiltersState } from '@tanstack/react-table';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { CustomerLink } from '@/features/customers/components/customer-link';
import { SlaTimer } from '@/features/sla/components/sla-timer';
import { SlaControls } from '@/features/sla/components/sla-controls';
import { useMounted } from '@/hooks/use-mounted';
import { useCustomersStore } from '@/store/customers-store';
import { useTechniciansStore } from '@/store/technicians-store';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import type { SavedView } from '@/store/table-views-store';

import {
    SERVICE_TYPES,
    WORK_ORDER_PRIORITIES,
    WORK_ORDER_STATUSES,
    type WorkOrder,
} from '../data/work-orders';
import { priorityVariant, statusVariant } from '../lib/badges';
import { slaRisk } from '@/features/dispatch/lib/scheduling';
import {
    SlaRiskChip,
    SLA_RISK_LABEL,
    SLA_RISK_ORDER,
} from '@/features/dispatch/components/sla-risk-badge';
import { WorkOrderFormDialog } from './work-order-form-dialog';
import { WorkOrderRowActions } from './work-order-row-actions';

/** Default saved views — each value is a TanStack ColumnFiltersState. */
const statusView = (label: string, statuses: string[]): SavedView => ({
    id: `wo-${label.toLowerCase().replace(/\s+/g, '-')}`,
    label,
    value: [{ id: 'status', value: statuses }],
});
const WORK_ORDER_VIEWS: SavedView[] = [
    { id: 'wo-all', label: 'All', value: [] },
    statusView('Active', ['Open', 'In Progress', 'Overdue']),
    statusView('Open', ['Open']),
    statusView('In Progress', ['In Progress']),
    statusView('Overdue', ['Overdue']),
    statusView('Completed', ['Completed']),
];

/** Open the grid on the "Active" view by default. */
const DEFAULT_WORK_ORDER_FILTERS =
    WORK_ORDER_VIEWS[1].value as ColumnFiltersState;

export function WorkOrdersTable({
    toolbarEnd,
}: Readonly<{ toolbarEnd?: React.ReactNode }> = {}) {
    const mounted = useMounted();
    const items = useWorkOrdersStore((s) => s.items);
    const loading = useWorkOrdersStore((s) => s.loading);
    const remove = useWorkOrdersStore((s) => s.remove);
    const fetchWorkOrders = useWorkOrdersStore((s) => s.fetch);
    const customers = useCustomersStore((s) => s.items);
    const technicians = useTechniciansStore((s) => s.items);

    // Stable reference clock for SLA-risk classification (reading Date.now()
    // during render is impure), captured once after mount.
    const [now, setNow] = useState(0);
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot clock capture after mount
        setNow(Date.now());
    }, []);

    const columns = useMemo<ColumnDef<WorkOrder>[]>(() => {
        const customerByName = (name: string) =>
            customers.find((c) => c.name === name);
        const technicianByName = (name: string) =>
            technicians.find((t) => t.name === name);

        return [
            {
                accessorKey: 'workOrderNo',
                header: 'work_order_no',
                meta: { filterVariant: 'text', filterLabel: 'Work Order No.' },
                cell: ({ getValue }) => {
                    const val = getValue<string>();
                    return (
                        <span className="font-medium text-(--text-primary) truncate block" title={val}>
                            {val}
                        </span>
                    );
                },
            },
            {
                accessorKey: 'customer',
                header: 'customer',
                meta: { filterVariant: 'text', filterLabel: 'Customer' },
                cell: ({ row }) => (
                    <CustomerLink name={row.original.customer} />
                ),
            },
            {
                accessorKey: 'serviceType',
                header: 'service_type',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Service Type',
                    filterOptions: SERVICE_TYPES,
                },
                cell: ({ getValue }) => {
                    const val = getValue<string>() ?? '—';
                    return (
                        <span className="text-(--text-secondary) truncate block" title={val !== '—' ? val : undefined}>
                            {val}
                        </span>
                    );
                },
            },
            {
                accessorKey: 'priority',
                header: 'priority',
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
                accessorKey: 'technician',
                header: 'technician',
                meta: { filterVariant: 'text', filterLabel: 'Technician' },
                cell: ({ getValue }) => {
                    const val = getValue<string>();
                    return (
                        <span className="text-(--text-secondary) truncate block" title={val}>
                            {val}
                        </span>
                    );
                },
            },
            {
                accessorKey: 'status',
                header: 'status',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Status',
                    filterOptions: WORK_ORDER_STATUSES,
                },
                cell: ({ row }) => (
                    <Badge dot variant={statusVariant[row.original.status]}>
                        {row.original.status}
                    </Badge>
                ),
            },
            {
                accessorKey: 'due',
                header: 'due_date',
                meta: { filterVariant: 'date', filterLabel: 'Due Date' },
                cell: ({ getValue }) => {
                    const val = getValue<string>();
                    return (
                        <span className="text-(--text-secondary) truncate block" title={val}>
                            {val}
                        </span>
                    );
                },
            },
            {
                id: 'slaRisk',
                header: 'sla_risk',
                accessorFn: (wo) => SLA_RISK_LABEL[slaRisk(wo, now).tier],
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'SLA Risk',
                    filterOptions: SLA_RISK_ORDER.map((t) => SLA_RISK_LABEL[t]),
                    columnLabel: 'sla_risk',
                },
                // Sort by urgency (rank), not the label alphabetically.
                sortingFn: (a, b) =>
                    slaRisk(a.original, now).rank - slaRisk(b.original, now).rank,
                cell: ({ row }) => (
                    <SlaRiskChip risk={slaRisk(row.original, now)} />
                ),
            },
            {
                id: 'slaTimer',
                header: 'sla_timer',
                enableSorting: false,
                meta: { columnLabel: 'sla_timer' },
                cell: ({ row }) => <SlaTimer workOrder={row.original} />,
            },
            {
                id: 'slaActions',
                header: 'SLA Actions',
                enableSorting: false,
                meta: { columnLabel: 'SLA Actions' },
                cell: ({ row }) => <SlaControls workOrder={row.original} />,
            },
            /* --- Relation columns (hidden until enabled via picker) --- */
            {
                id: 'customerCity',
                accessorFn: (wo) =>
                    wo.customerDetails?.city ??
                    customerByName(wo.customer)?.city ??
                    '',
                header: 'Customer City',
                meta: {
                    filterVariant: 'text',
                    filterLabel: 'Customer City',
                    relation: true,
                    include: 'customer',
                    defaultHidden: true,
                    columnLabel: 'Customer City',
                },
                cell: ({ getValue }) => {
                    const val = getValue<string>();
                    return (
                        <span className="text-(--text-secondary) truncate block" title={val || undefined}>
                            {val || '—'}
                        </span>
                    );
                },
            },
            {
                id: 'customerContact',
                accessorFn: (wo) =>
                    wo.customerDetails?.contactName ??
                    customerByName(wo.customer)?.contactName ??
                    '',
                header: 'Customer Contact',
                meta: {
                    filterVariant: 'text',
                    filterLabel: 'Customer Contact',
                    relation: true,
                    include: 'customer',
                    defaultHidden: true,
                    columnLabel: 'Customer Contact',
                },
                cell: ({ getValue }) => {
                    const val = getValue<string>();
                    return (
                        <span className="text-(--text-secondary) truncate block" title={val || undefined}>
                            {val || '—'}
                        </span>
                    );
                },
            },
            {
                id: 'customerPhone',
                accessorFn: (wo) =>
                    wo.customerDetails?.phone ??
                    customerByName(wo.customer)?.phone ??
                    '',
                header: 'Customer Phone',
                meta: {
                    filterVariant: 'text',
                    filterLabel: 'Customer Phone',
                    relation: true,
                    include: 'customer',
                    defaultHidden: true,
                    columnLabel: 'Customer Phone',
                },
                cell: ({ getValue }) => {
                    const val = getValue<string>();
                    return (
                        <span className="text-(--text-secondary) truncate block" title={val || undefined}>
                            {val || '—'}
                        </span>
                    );
                },
            },
            {
                id: 'technicianStatus',
                accessorFn: (wo) =>
                    wo.technicianDetails?.status ??
                    technicianByName(wo.technician)?.status ??
                    '',
                header: 'Technician Status',
                meta: {
                    filterVariant: 'text',
                    filterLabel: 'Technician Status',
                    relation: true,
                    include: 'technician',
                    defaultHidden: true,
                    columnLabel: 'Technician Status',
                },
                cell: ({ getValue }) => {
                    const value = getValue<string>();
                    return value ? (
                        <Badge variant="neutral">{value}</Badge>
                    ) : (
                        <span className="text-(--text-secondary)">—</span>
                    );
                },
            },
            {
                id: 'technicianPhone',
                accessorFn: (wo) =>
                    wo.technicianDetails?.phone ??
                    technicianByName(wo.technician)?.phone ??
                    '',
                header: 'Technician Phone',
                meta: {
                    filterVariant: 'text',
                    filterLabel: 'Technician Phone',
                    relation: true,
                    include: 'technician',
                    defaultHidden: true,
                    columnLabel: 'Technician Phone',
                },
                cell: ({ getValue }) => {
                    const val = getValue<string>();
                    return (
                        <span className="text-(--text-secondary) truncate block" title={val || undefined}>
                            {val || '—'}
                        </span>
                    );
                },
            },
            {
                id: 'technicianRating',
                accessorFn: (wo) =>
                    wo.technicianDetails?.rating ??
                    technicianByName(wo.technician)?.rating ??
                    '',
                header: 'Technician Rating',
                meta: {
                    filterVariant: 'number',
                    filterLabel: 'Technician Rating',
                    relation: true,
                    include: 'technician',
                    defaultHidden: true,
                    columnLabel: 'Technician Rating',
                },
                cell: ({ getValue }) => {
                    const value = getValue<number | ''>();
                    return (
                        <span className="text-(--text-secondary)">
                            {value === '' ? '—' : value}
                        </span>
                    );
                },
            },
            {
                id: 'assetName',
                accessorFn: (wo) => wo.assetDetails?.name ?? '',
                header: 'Asset Name',
                meta: {
                    filterVariant: 'text',
                    filterLabel: 'Asset Name',
                    relation: true,
                    include: 'asset',
                    defaultHidden: true,
                    columnLabel: 'Asset Name',
                },
                cell: ({ getValue }) => {
                    const val = getValue<string>();
                    return (
                        <span className="text-(--text-secondary) truncate block" title={val || undefined}>
                            {val || '—'}
                        </span>
                    );
                },
            },
            {
                id: 'assetSerial',
                accessorFn: (wo) => wo.assetDetails?.serial ?? '',
                header: 'Asset Serial',
                meta: {
                    filterVariant: 'text',
                    filterLabel: 'Asset Serial',
                    relation: true,
                    include: 'asset',
                    defaultHidden: true,
                    columnLabel: 'Asset Serial',
                },
                cell: ({ getValue }) => {
                    const val = getValue<string>();
                    return (
                        <span className="text-(--text-secondary) truncate block" title={val || undefined}>
                            {val || '—'}
                        </span>
                    );
                },
            },
            {
                id: 'actions',
                header: 'Actions',
                enableSorting: false,
                enableHiding: false,
                cell: ({ row }) => (
                    <WorkOrderRowActions workOrder={row.original} />
                ),
            },
        ];
    }, [customers, technicians, now]);

    return (
        <DataTable
            columns={columns}
            data={mounted ? items : []}
            loading={!mounted || (loading && items.length === 0)}
            views={WORK_ORDER_VIEWS}
            viewsKey="work-orders"
            initialFilters={DEFAULT_WORK_ORDER_FILTERS}
            searchPlaceholder="Search work orders..."
            recordLabel="work order"
            getRowId={(wo) => wo.id}
            onDeleteSelected={(rows) => rows.forEach((r) => remove(r.id))}
            exportFileName="work-orders.csv"
            exportColumns={[
                { key: 'workOrderNo', label: 'work_order_no' },
                { key: 'customer', label: 'customer' },
                { key: 'serviceType', label: 'service_type' },
                { key: 'priority', label: 'priority' },
                { key: 'technician', label: 'technician' },
                { key: 'status', label: 'status' },
                { key: 'due', label: 'due_date' },
            ]}
            actions={
                <WorkOrderFormDialog
                    trigger={
                        <Button
                            size="sm"
                            leftIcon={<Plus size={15} />}
                        >
                            New Work Order
                        </Button>
                    }
                />
            }
            emptyMessage="No work orders match your filters."
            toolbarEnd={toolbarEnd}
            onIncludesChange={(includes) => {
                fetchWorkOrders({
                    include: includes.length ? includes.join(',') : undefined,
                });
            }}
        />
    );
}
