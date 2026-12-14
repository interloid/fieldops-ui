'use client';

import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { LayoutGrid, Plus, Search, Table2, Users } from 'lucide-react';

import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { DataTable } from '@/components/ui/data-table/data-table';
import { FilterViews } from '@/components/ui/data-table/components/filter-views';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { TechnicianFormDialog } from './technician-form-dialog';
import { FadeItem, Stagger } from '@/components/ui/motion';
import { autoGridStyle } from '@/components/ui/auto-grid';
import { useMounted } from '@/hooks/use-mounted';
import { useTechniciansStore } from '@/store/technicians-store';
import type { SavedView } from '@/store/table-views-store';

import {
    type Technician,
    type TechnicianStatus,
} from '../data/technicians';
import { TechnicianCard } from './technician-card';
import { TechnicianRowActions } from './technician-row-actions';

const statusVariant: Record<TechnicianStatus, BadgeVariant> = {
    Available: 'success',
    'On Job': 'warning',
    'Off Duty': 'neutral',
};

/** Grid-mode views (value = list of statuses). */
const GRID_VIEWS: SavedView[] = [
    { id: 'tech-all', label: 'All', value: [] },
    { id: 'tech-available', label: 'Available', value: ['Available'] },
    { id: 'tech-onjob', label: 'On Job', value: ['On Job'] },
    { id: 'tech-offduty', label: 'Off Duty', value: ['Off Duty'] },
];

/** Table-mode views (value = TanStack ColumnFiltersState on the status column). */
const TABLE_VIEWS: SavedView[] = GRID_VIEWS.map((v) =>
    (v.value as string[]).length === 0
        ? { id: v.id, label: v.label, value: [] }
        : {
              id: v.id,
              label: v.label,
              value: [{ id: 'status', value: v.value }],
          },
);

import { UserAvatar } from '@/components/ui/user-avatar';
import { ViewToggle } from '@/components/ui/view-toggle';

const statusDot: Record<TechnicianStatus, string> = {
    Available: 'var(--success)',
    'On Job': 'var(--warning)',
    'Off Duty': 'var(--text-secondary)',
};

export function TechniciansView() {
    const mounted = useMounted();
    const items = useTechniciansStore((s) => s.items);
    const loading = useTechniciansStore((s) => s.loading);
    const remove = useTechniciansStore((s) => s.remove);

    const [layout, setLayout] = useState<'table' | 'grid'>('table');
    const [search, setSearch] = useState('');
    const [statuses, setStatuses] = useState<TechnicianStatus[]>([]);

    const isLoading = !mounted || (loading && items.length === 0);

    // Grid-mode filtering (search + status views).
    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return items.filter((t) => {
            if (statuses.length > 0 && !statuses.includes(t.status)) {
                return false;
            }
            if (!q) return true;
            return [t.employeeId, t.name, t.role, t.email, t.region, t.department, ...t.skills]
                .filter(Boolean)
                .some((v) => String(v).toLowerCase().includes(q));
        });
    }, [items, search, statuses]);

    const columns = useMemo<ColumnDef<Technician>[]>(
        () => [
            {
                id: 'profile',
                header: 'profile',
                size: 56,
                enableSorting: false,
                cell: ({ row }) => (
                    <div className="relative inline-flex shrink-0">
                        <UserAvatar
                            name={row.original.name}
                            src={row.original.avatarUrl}
                            size={34}
                            className="rounded-full shadow-2xs ring-1 ring-(--border-subtle)"
                        />
                        <span
                            className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-1.5 ring-surface"
                            style={{
                                backgroundColor:
                                    statusDot[row.original.status] ??
                                    'var(--text-secondary)',
                            }}
                        />
                    </div>
                ),
            },
            {
                accessorKey: 'employeeId',
                header: 'employee_id',
                meta: { filterVariant: 'text', filterLabel: 'Employee ID' },
                cell: ({ row }) => (
                    <span className="font-mono text-xs text-(--text-secondary)">
                        {row.original.employeeId || row.original.id}
                    </span>
                ),
            },
            {
                accessorKey: 'name',
                header: 'name',
                meta: { filterVariant: 'text', filterLabel: 'Name' },
                cell: ({ row }) => (
                    <span className="font-medium text-(--text-primary) truncate block">
                        {row.original.name}
                    </span>
                ),
            },
            {
                accessorKey: 'role',
                header: 'role',
                meta: { filterVariant: 'text', filterLabel: 'Role' },
                cell: ({ getValue }) => (
                    <span className="text-(--text-secondary)">
                        {getValue<string>() || '—'}
                    </span>
                ),
            },
            {
                accessorKey: 'status',
                header: 'status',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Status',
                    filterOptions: ['Available', 'On Job', 'Off Duty'],
                    columnLabel: 'status',
                },
                cell: ({ row }) => (
                    <Badge dot variant={statusVariant[row.original.status]}>
                        {row.original.status}
                    </Badge>
                ),
            },
            {
                accessorKey: 'department',
                header: 'department',
                meta: { filterVariant: 'text', filterLabel: 'Department' },
                cell: ({ getValue }) => (
                    <span className="text-(--text-secondary)">
                        {getValue<string>() || '—'}
                    </span>
                ),
            },
            {
                accessorKey: 'region',
                header: 'region',
                meta: { filterVariant: 'text', filterLabel: 'Region' },
                cell: ({ getValue }) => (
                    <span className="text-(--text-secondary)">
                        {getValue<string>() || '—'}
                    </span>
                ),
            },
            {
                accessorKey: 'rating',
                header: 'rating',
                cell: ({ getValue }) => getValue<number>().toFixed(1),
            },
            {
                accessorKey: 'activeJobs',
                header: 'active_jobs',
            },
            {
                id: 'actions',
                header: '',
                enableSorting: false,
                enableHiding: false,
                cell: ({ row }) => (
                    <TechnicianRowActions technician={row.original} />
                ),
            },
        ],
        [],
    );

    const addButton = (
        <TechnicianFormDialog
            trigger={
                <Button size="sm" leftIcon={<Plus size={15} />}>
                    Add Technician
                </Button>
            }
        />
    );

    const layoutToggle = (
        <ViewToggle
            value={layout}
            onChange={setLayout}
            options={[
                { value: 'table', label: 'Table', icon: Table2 },
                { value: 'grid', label: 'Grid', icon: LayoutGrid },
            ]}
        />
    );

    return (
        <div className="space-y-4">
            {/* Grid-mode toolbar (styled identically to DataTableToolbar) */}
            {layout === 'grid' && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-(--border) bg-surface px-3 py-2.5 shadow-xs">
                    <div className="flex flex-wrap items-center gap-2">
                        {addButton}
                        <span className="mx-1 hidden h-5 w-px bg-(--border) sm:block" />
                        <FilterViews
                            viewsKey="technicians-grid"
                            defaults={GRID_VIEWS}
                            activeValue={statuses}
                            emptyValue={[]}
                            onApply={(v) =>
                                setStatuses(v as TechnicianStatus[])
                            }
                        />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="group relative flex h-8.5 w-full items-center rounded-lg border border-(--border) bg-surface px-2.5 shadow-xs sm:w-64 transition-all duration-150 focus-within:border-primary focus-within:ring-2 focus-within:ring-(--primary-soft)">
                            <Search
                                size={14}
                                className="shrink-0 text-(--text-muted) transition-colors group-focus-within:text-primary"
                            />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search technicians..."
                                className="h-full w-full bg-transparent pl-2 text-xs sm:text-sm text-(--text-primary) outline-none placeholder:text-(--text-muted)"
                            />
                        </div>
                        {loading && items.length > 0 && (
                            <Spinner size={16} label="Refreshing…" />
                        )}
                        {layoutToggle}
                    </div>
                </div>
            )}

            {/* Content */}
            {layout === 'table' ? (
                <DataTable
                    columns={columns}
                    data={mounted ? items : []}
                    loading={isLoading}
                    actions={addButton}
                    views={TABLE_VIEWS}
                    viewsKey="technicians"
                    searchPlaceholder="Search technicians..."
                    recordLabel="technician"
                    getRowId={(t) => t.id}
                    onDeleteSelected={(rows) =>
                        rows.forEach((r) => remove(r.id))
                    }
                    exportFileName="technicians.csv"
                    exportColumns={[
                        { key: 'employeeId', label: 'employee_id' },
                        { key: 'name', label: 'name' },
                        { key: 'role', label: 'role' },
                        { key: 'status', label: 'status' },
                        { key: 'department', label: 'department' },
                        { key: 'region', label: 'region' },
                        { key: 'rating', label: 'rating' },
                        { key: 'activeJobs', label: 'active_jobs' },
                    ]}
                    toolbarEnd={
                        <>
                            {loading && items.length > 0 && (
                                <Spinner size={16} label="Refreshing…" />
                            )}
                            {layoutToggle}
                        </>
                    }
                />
            ) : isLoading ? (
                <div style={autoGridStyle(300, '14px', 'auto-fill')}>
                    {Array.from({ length: 6 }).map((_, i) => (
                        <Card key={i}>
                            <Skeleton className="h-40 w-full" />
                        </Card>
                    ))}
                </div>
            ) : filtered.length === 0 ? (
                <Card>
                    <div className="flex flex-col items-center gap-2 py-12 text-center">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-primary">
                            <Users size={22} />
                        </span>
                        <p className="text-sm font-medium text-(--text-primary)">
                            {items.length === 0
                                ? 'No technicians yet'
                                : 'No technicians match your filters'}
                        </p>
                        <p className="text-sm text-(--text-secondary)">
                            {items.length === 0
                                ? 'Add your first technician to get started.'
                                : 'Try clearing the search or switching views.'}
                        </p>
                    </div>
                </Card>
            ) : (
                <Stagger style={autoGridStyle(300, '14px', 'auto-fill')}>
                    {filtered.map((technician) => (
                        <FadeItem key={technician.id}>
                            <TechnicianCard technician={technician} />
                        </FadeItem>
                    ))}
                </Stagger>
            )}
        </div>
    );
}
