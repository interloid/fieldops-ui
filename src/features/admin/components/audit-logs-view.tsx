'use client';

import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    AlertTriangle,
    Download,
    Eye,
    History,
    ShieldAlert,
    ShieldCheck,
    UserCheck,
} from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { DataTable } from '@/components/ui/data-table';
import {
    Drawer,
    DrawerBody,
    DrawerContent,
    DrawerDescription,
    DrawerHeader,
    DrawerTitle,
} from '@/components/ui/drawer';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/ui/stat-card';
import { toast } from '@/components/ui/toast';
import { useMounted } from '@/hooks/use-mounted';

import {
    type AuditAction,
    type AuditLogEntry,
    type AuditSeverity,
    useAuditLogsStore,
} from '../store/audit-logs-store';

const SEVERITY_VARIANT: Record<AuditSeverity, BadgeVariant> = {
    Info: 'neutral',
    Warning: 'warning',
    Critical: 'danger',
};

const ACTION_VARIANT: Record<AuditAction, BadgeVariant> = {
    CREATE: 'success',
    UPDATE: 'primary',
    DELETE: 'danger',
    LOGIN: 'neutral',
    EXPORT: 'warning',
    PERMISSION_CHANGE: 'warning',
    APPROVE: 'success',
};

export function AuditLogsView() {
    const mounted = useMounted();
    const logs = useAuditLogsStore((s) => s.logs);
    const [selected, setSelected] = useState<AuditLogEntry | null>(null);

    const stats = useMemo(() => {
        const critical = logs.filter((l) => l.severity === 'Critical').length;
        const warnings = logs.filter((l) => l.severity === 'Warning').length;
        const uniqueActors = new Set(logs.map((l) => l.actorEmail)).size;
        return {
            total: logs.length,
            critical,
            warnings,
            uniqueActors,
        };
    }, [logs]);

    const exportJsonCompliance = () => {
        const blob = new Blob([JSON.stringify(logs, null, 2)], {
            type: 'application/json',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `fieldops-soc2-audit-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('Compliance bundle exported', { description: 'Downloaded immutable JSON audit ledger.' });
    };

    const columns: ColumnDef<AuditLogEntry>[] = useMemo(
        () => [
            {
                accessorKey: 'timestamp',
                header: 'Timestamp',
                cell: ({ row }) => (
                    <div>
                        <p className="font-mono text-xs font-medium text-(--text-primary)">
                            {row.original.timestamp}
                        </p>
                        <p className="font-mono text-[11px] text-(--text-secondary)">
                            {row.original.id}
                        </p>
                    </div>
                ),
            },
            {
                accessorKey: 'actorName',
                header: 'Actor',
                meta: { filterVariant: 'text', filterLabel: 'Actor' },
                cell: ({ row }) => (
                    <div>
                        <p className="font-medium text-(--text-primary)">
                            {row.original.actorName}{' '}
                            <span className="text-xs font-normal text-(--text-secondary)">
                                ({row.original.actorRole})
                            </span>
                        </p>
                        <p className="text-xs text-(--text-secondary)">
                            {row.original.ipAddress}
                        </p>
                    </div>
                ),
            },
            {
                accessorKey: 'action',
                header: 'Action',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Action',
                    filterOptions: [
                        'CREATE',
                        'UPDATE',
                        'DELETE',
                        'LOGIN',
                        'EXPORT',
                        'PERMISSION_CHANGE',
                        'APPROVE',
                    ],
                },
                cell: ({ getValue }) => {
                    const a = getValue<AuditAction>();
                    return <Badge variant={ACTION_VARIANT[a]}>{a}</Badge>;
                },
            },
            {
                accessorKey: 'summary',
                header: 'Event Summary',
                meta: { filterVariant: 'text', filterLabel: 'Summary' },
                cell: ({ row }) => (
                    <div className="max-w-sm">
                        <p className="truncate text-sm text-(--text-primary)">
                            {row.original.summary}
                        </p>
                        <p className="text-xs text-(--text-secondary)">
                            {row.original.resourceType} · {row.original.resourceId}
                        </p>
                    </div>
                ),
            },
            {
                accessorKey: 'severity',
                header: 'Severity',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Severity',
                    filterOptions: ['Info', 'Warning', 'Critical'],
                },
                cell: ({ getValue }) => {
                    const s = getValue<AuditSeverity>();
                    return (
                        <Badge dot variant={SEVERITY_VARIANT[s]}>
                            {s}
                        </Badge>
                    );
                },
            },
            {
                id: 'actions',
                header: '',
                cell: ({ row }) => (
                    <Button
                        size="sm"
                        variant="ghost"
                        aria-label="Inspect event payload"
                        onClick={() => setSelected(row.original)}
                    >
                        <Eye size={14} />
                    </Button>
                ),
            },
        ],
        [],
    );

    if (!mounted) {
        return (
            <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <Skeleton key={i} className="h-32 w-full rounded-2xl" />
                    ))}
                </div>
                <Skeleton className="h-96 w-full rounded-2xl" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div style={autoGridStyle(230)} className="grid gap-4">
                <StatCard
                    title="Logged Events"
                    value={String(stats.total)}
                    change="Immutable ledger"
                    icon={History}
                    tone="primary"
                    chartData={[2, 3, 4, 4, 5, 5, stats.total]}
                />
                <StatCard
                    title="Security Warnings"
                    value={String(stats.warnings)}
                    change="RBAC & Exports"
                    icon={AlertTriangle}
                    tone="warning"
                    chartData={[1, 1, 2, 1, 2, 2, stats.warnings]}
                />
                <StatCard
                    title="Critical Events"
                    value={String(stats.critical)}
                    change="Key revocations"
                    icon={ShieldAlert}
                    tone={stats.critical > 0 ? 'danger' : 'success'}
                    chartData={[0, 0, 1, 0, 1, 1, stats.critical]}
                />
                <StatCard
                    title="Active Actors"
                    value={String(stats.uniqueActors)}
                    change="SOC2 / ISO Ready"
                    icon={UserCheck}
                    tone="success"
                    chartData={[2, 3, 3, 3, 4, 4, stats.uniqueActors]}
                />
            </div>

            <DataTable
                columns={columns}
                data={logs}
                searchPlaceholder="Search actor, resource, summary, IP address..."
                recordLabel="audit events"
                exportFileName="fieldops-audit-logs"
                actions={
                    <ConfirmDialog
                        title="Export audit logs as JSON?"
                        description={`Download the full immutable compliance ledger (${logs.length} events) as a JSON bundle?`}
                        confirmLabel="Export JSON"
                        confirmVariant="primary"
                        onConfirm={exportJsonCompliance}
                        trigger={
                            <Button
                                size="sm"
                                variant="outline"
                                leftIcon={<Download size={15} />}
                            >
                                Export JSON Bundle
                            </Button>
                        }
                    />
                }
            />

            <Drawer
                open={Boolean(selected)}
                onOpenChange={(open) => {
                    if (!open) setSelected(null);
                }}
            >
                <DrawerContent>
                    {selected && (
                        <>
                            <DrawerHeader>
                                <DrawerTitle>Audit Event {selected.id}</DrawerTitle>
                                <DrawerDescription>
                                    {selected.timestamp} · {selected.actorName} ({selected.actorEmail})
                                </DrawerDescription>
                            </DrawerHeader>
                            <DrawerBody className="space-y-4">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge variant={ACTION_VARIANT[selected.action]}>
                                        {selected.action}
                                    </Badge>
                                    <Badge variant={SEVERITY_VARIANT[selected.severity]}>
                                        {selected.severity}
                                    </Badge>
                                    <Badge variant="neutral">
                                        {selected.resourceType}: {selected.resourceId}
                                    </Badge>
                                </div>

                                <div className="rounded-xl border border-(--border-subtle) p-4 space-y-2 text-sm">
                                    <p className="font-medium text-(--text-primary)">
                                        {selected.summary}
                                    </p>
                                    <div className="flex items-center gap-2 text-xs text-(--text-secondary)">
                                        <ShieldCheck size={14} className="text-primary" />
                                        <span>
                                            Source IP: <span className="font-mono">{selected.ipAddress}</span> · Role: {selected.actorRole}
                                        </span>
                                    </div>
                                </div>

                                {(selected.beforeJson || selected.afterJson) && (
                                    <div className="space-y-3">
                                        {selected.beforeJson && (
                                            <div className="rounded-xl border border-(--border-subtle) bg-(--surface-muted) p-3">
                                                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-(--text-secondary)">
                                                    Before State
                                                </p>
                                                <pre className="overflow-x-auto font-mono text-xs text-(--text-primary)">
                                                    {selected.beforeJson}
                                                </pre>
                                            </div>
                                        )}
                                        {selected.afterJson && (
                                            <div className="rounded-xl border border-(--border-subtle) bg-(--surface-muted) p-3">
                                                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-(--text-secondary)">
                                                    After State
                                                </p>
                                                <pre className="overflow-x-auto font-mono text-xs text-emerald-600 dark:text-emerald-400">
                                                    {selected.afterJson}
                                                </pre>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </DrawerBody>
                        </>
                    )}
                </DrawerContent>
            </Drawer>
        </div>
    );
}
