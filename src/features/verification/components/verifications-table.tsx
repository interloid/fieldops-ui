'use client';

import { useCallback, useMemo, useState } from 'react';
import { Building2, Check, MapPin, ShieldX, X } from 'lucide-react';
import type { ColumnDef, ColumnFiltersState } from '@tanstack/react-table';

import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { useMounted } from '@/hooks/use-mounted';
import { useOrgVerificationStore } from '@/store/org-verification-store';
import type { SavedView } from '@/store/table-views-store';
import { toast } from '@/components/ui/toast';
import type { ReviewableOrg } from '@/services/org-verification.service';

const statusVariant: Record<ReviewableOrg['verificationStatus'], BadgeVariant> = {
    pending: 'warning',
    verified: 'success',
    rejected: 'danger',
};

function formatLocation(org: ReviewableOrg): string {
    const loc = org.locations?.[0];
    if (loc) {
        return [loc.address, loc.city, loc.region ?? loc.state, loc.country]
            .filter(Boolean)
            .join(', ');
    }
    return org.region ?? '—';
}

const statusView = (label: string, statuses: string[]): SavedView => ({
    id: `verif-${label.toLowerCase()}`,
    label,
    value: [{ id: 'verificationStatus', value: statuses }],
});

const VERIFICATION_VIEWS: SavedView[] = [
    statusView('Pending', ['pending']),
    { id: 'verif-all', label: 'All', value: [] },
    statusView('Verified', ['verified']),
    statusView('Rejected', ['rejected']),
];

const DEFAULT_VERIFICATION_FILTERS = VERIFICATION_VIEWS[0].value as ColumnFiltersState;

export function VerificationsTable({
    toolbarEnd,
}: Readonly<{ toolbarEnd?: React.ReactNode }> = {}) {
    const mounted = useMounted();
    const items = useOrgVerificationStore((s) => s.items);
    const loading = useOrgVerificationStore((s) => s.loading);
    const setStatus = useOrgVerificationStore((s) => s.setStatus);

    const [busyId, setBusyId] = useState<string | null>(null);

    const tenants = useMemo(
        () => items.filter((o) => o.type !== 'platform'),
        [items],
    );

    const decide = useCallback(
        async (
            id: string,
            orgName: string,
            status: 'verified' | 'rejected' | 'pending',
        ) => {
            setBusyId(id);
            try {
                await setStatus(id, status);
                const statusLabel =
                    status === 'verified'
                        ? 'verified'
                        : status === 'rejected'
                          ? 'rejected'
                          : 'reset to pending';
                toast.success(`Organization "${orgName}" ${statusLabel}`, {
                    heading: 'Verifications',
                });
            } catch {
                toast.error(`Failed to update organization status`, {
                    heading: 'Verifications',
                });
            } finally {
                setBusyId(null);
            }
        },
        [setStatus],
    );

    const columns = useMemo<ColumnDef<ReviewableOrg>[]>(
        () => [
            {
                accessorKey: 'name',
                header: 'Organization',
                meta: { filterVariant: 'text', filterLabel: 'Organization' },
                cell: ({ row }) => (
                    <div className="min-w-0 space-y-0.5">
                        <span className="font-semibold text-(--text-primary) block truncate">
                            {row.original.name}
                        </span>
                        {row.original.industry && (
                            <span className="text-xs text-(--text-secondary) block truncate">
                                {row.original.industry}
                            </span>
                        )}
                    </div>
                ),
            },
            {
                accessorKey: 'type',
                header: 'Type',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Type',
                    filterOptions: ['customer', 'operator', 'contractor'],
                },
                cell: ({ getValue }) => {
                    const val = getValue<string>();
                    return (
                        <Badge variant="primary" className="capitalize">
                            {val}
                        </Badge>
                    );
                },
            },
            {
                id: 'location',
                header: 'Location',
                accessorFn: (row) => formatLocation(row),
                meta: { filterVariant: 'text', filterLabel: 'Location' },
                cell: ({ row }) => {
                    const loc = formatLocation(row.original);
                    return (
                        <div className="flex items-center gap-1.5 text-xs text-(--text-secondary) max-w-xs truncate" title={loc}>
                            <MapPin size={13} className="shrink-0 text-primary" />
                            <span className="truncate">{loc}</span>
                        </div>
                    );
                },
            },
            {
                accessorKey: 'industry',
                header: 'Industry',
                meta: { filterVariant: 'text', filterLabel: 'Industry' },
                cell: ({ getValue }) => {
                    const val = getValue<string>();
                    if (!val) return <span className="text-(--text-secondary)">—</span>;
                    return (
                        <div className="flex items-center gap-1 text-xs text-(--text-secondary)">
                            <Building2 size={13} className="shrink-0" />
                            <span>{val}</span>
                        </div>
                    );
                },
            },
            {
                accessorKey: 'verificationStatus',
                header: 'Status',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Status',
                    filterOptions: ['pending', 'verified', 'rejected'],
                },
                cell: ({ row }) => {
                    const status = row.original.verificationStatus;
                    return (
                        <Badge dot variant={statusVariant[status]}>
                            <span className="capitalize">{status}</span>
                        </Badge>
                    );
                },
            },
            {
                accessorKey: 'createdAt',
                header: 'Registered',
                meta: { filterVariant: 'date', filterLabel: 'Registered' },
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
                cell: ({ row }) => {
                    const org = row.original;
                    const isBusy = busyId === org.id;

                    return (
                        <div className="flex items-center justify-end gap-1.5">
                            {org.verificationStatus !== 'verified' && (
                                <Button
                                    size="sm"
                                    loading={isBusy}
                                    onClick={() => decide(org.id, org.name, 'verified')}
                                    leftIcon={<Check size={14} />}
                                    className="h-8 text-xs font-semibold"
                                >
                                    Verify
                                </Button>
                            )}
                            {org.verificationStatus !== 'rejected' && (
                                <Button
                                    size="sm"
                                    variant="danger"
                                    loading={isBusy}
                                    onClick={() => decide(org.id, org.name, 'rejected')}
                                    leftIcon={<ShieldX size={14} />}
                                    className="h-8 text-xs font-semibold"
                                >
                                    Reject
                                </Button>
                            )}
                            {org.verificationStatus !== 'pending' && (
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    loading={isBusy}
                                    onClick={() => decide(org.id, org.name, 'pending')}
                                    leftIcon={<X size={14} />}
                                    className="h-8 text-xs text-(--text-secondary)"
                                >
                                    Reset
                                </Button>
                            )}
                        </div>
                    );
                },
            },
        ],
        [busyId, decide],
    );

    const handleBulkVerify = async (selectedOrgs: ReviewableOrg[]) => {
        for (const org of selectedOrgs) {
            await setStatus(org.id, 'verified');
        }
        toast.success(`Verified ${selectedOrgs.length} organization(s)`, {
            heading: 'Verifications',
        });
    };

    if (!mounted) return null;

    return (
        <DataTable
            columns={columns}
            data={tenants}
            getRowId={(row) => row.id}
            loading={loading}
            emptyMessage="No organizations matching current filters"
            recordLabel="organization"
            searchPlaceholder="Search organizations by name, type, region..."
            views={VERIFICATION_VIEWS}
            viewsKey="verifications-grid-views"
            initialFilters={DEFAULT_VERIFICATION_FILTERS}
            selectionColor="primary"
            exportFileName="verifications-export"
            onDeleteSelected={handleBulkVerify}
            toolbarEnd={toolbarEnd}
        />
    );
}
