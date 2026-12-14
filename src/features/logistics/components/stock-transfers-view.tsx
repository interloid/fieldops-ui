'use client';

import { useEffect, useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    ArrowLeftRight,
    ArrowRight,
    CheckCircle2,
    Clock,
    Eye,
    PackageCheck,
    Plus,
    Send,
    Truck,
    XCircle,
} from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import {
    Drawer,
    DrawerBody,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from '@/components/ui/drawer';
import { FormField } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/ui/stat-card';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/toast';
import { useMounted } from '@/hooks/use-mounted';

import { usePartsCatalogStore } from '../store/parts-catalog-store';
import {
    type StockTransfer,
    type TransferStatus,
    useStockTransfersStore,
} from '../store/stock-transfers-store';
import { useWarehousesStore } from '../store/warehouses-store';

const STATUS_VARIANT: Record<TransferStatus, BadgeVariant> = {
    Requested: 'warning',
    'In Transit': 'primary',
    Received: 'success',
    Cancelled: 'danger',
};

export function StockTransfersView() {
    const mounted = useMounted();
    const transfers = useStockTransfersStore((s) => s.items);
    const hydrated = useStockTransfersStore((s) => s.hydrated);
    const fetchTransfers = useStockTransfersStore((s) => s.fetch);
    const createTransfer = useStockTransfersStore((s) => s.createTransfer);
    const updateStatus = useStockTransfersStore((s) => s.updateStatus);

    useEffect(() => {
        if (!hydrated) void fetchTransfers();
    }, [hydrated, fetchTransfers]);
    const parts = usePartsCatalogStore((s) => s.items);
    const warehouses = useWarehousesStore((s) => s.items);

    const [selected, setSelected] = useState<StockTransfer | null>(null);
    const [openCreate, setOpenCreate] = useState(false);

    const [form, setForm] = useState({
        sku: parts[0]?.sku ?? 'ELC-3310',
        quantity: 10,
        fromLocation: warehouses[0]?.name ?? 'Warehouse A',
        toLocation: warehouses[3]?.name ?? 'Van 1',
        requestedBy: 'Arjun Mehta',
        eta: 'Tomorrow, 10:00',
        notes: '',
    });

    const stats = useMemo(() => {
        const inTransit = transfers.filter((t) => t.status === 'In Transit').length;
        const pending = transfers.filter((t) => t.status === 'Requested').length;
        const unitsMoved = transfers
            .filter((t) => t.status !== 'Cancelled')
            .reduce((sum, t) => sum + t.quantity, 0);
        return {
            total: transfers.length,
            inTransit,
            pending,
            unitsMoved,
        };
    }, [transfers]);

    const columns: ColumnDef<StockTransfer>[] = useMemo(
        () => [
            {
                accessorKey: 'transferNo',
                header: 'Transfer #',
                meta: { filterVariant: 'text', filterLabel: 'Transfer #' },
                cell: ({ row }) => (
                    <div>
                        <p className="font-mono font-semibold text-(--text-primary)">
                            {row.original.transferNo}
                        </p>
                        <p className="text-xs text-(--text-secondary)">
                            {row.original.createdAt}
                        </p>
                    </div>
                ),
            },
            {
                accessorKey: 'partName',
                header: 'Part & Qty',
                meta: { filterVariant: 'text', filterLabel: 'Part' },
                cell: ({ row }) => (
                    <div>
                        <p className="font-medium text-(--text-primary)">
                            {row.original.partName}
                        </p>
                        <p className="text-xs text-(--text-secondary)">
                            {row.original.sku} · <strong>{row.original.quantity} units</strong>
                        </p>
                    </div>
                ),
            },
            {
                id: 'route',
                header: 'Route',
                accessorFn: (r) => `${r.fromLocation} -> ${r.toLocation}`,
                cell: ({ row }) => (
                    <div className="flex items-center gap-1.5 text-sm">
                        <span className="text-(--text-secondary)">
                            {row.original.fromLocation}
                        </span>
                        <ArrowRight size={13} className="text-primary shrink-0" />
                        <span className="font-medium text-(--text-primary)">
                            {row.original.toLocation}
                        </span>
                    </div>
                ),
            },
            {
                accessorKey: 'requestedBy',
                header: 'Requested By',
                cell: ({ row }) => (
                    <div>
                        <p className="text-sm text-(--text-primary)">
                            {row.original.requestedBy}
                        </p>
                        <p className="text-xs text-(--text-secondary)">
                            ETA: {row.original.eta}
                        </p>
                    </div>
                ),
            },
            {
                accessorKey: 'status',
                header: 'Status',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Status',
                    filterOptions: ['Requested', 'In Transit', 'Received', 'Cancelled'],
                },
                cell: ({ getValue }) => {
                    const s = getValue<TransferStatus>();
                    return (
                        <Badge dot variant={STATUS_VARIANT[s]}>
                            {s}
                        </Badge>
                    );
                },
            },
            {
                id: 'actions',
                header: '',
                cell: ({ row }) => (
                    <div className="flex items-center justify-end gap-1">
                        <Button
                            size="sm"
                            variant="ghost"
                            aria-label="Inspect transfer"
                            onClick={() => setSelected(row.original)}
                        >
                            <Eye size={14} />
                        </Button>
                        {row.original.status === 'Requested' && (
                            <Button
                                size="sm"
                                variant="outline"
                                leftIcon={<Send size={13} />}
                                onClick={() => {
                                    updateStatus(row.original.id, 'In Transit');
                                    toast.success('Transfer dispatched', { description: `${row.original.transferNo} is now in transit.` });
                                }}
                            >
                                Dispatch
                            </Button>
                        )}
                        {row.original.status === 'In Transit' && (
                            <Button
                                size="sm"
                                variant="primary"
                                leftIcon={<PackageCheck size={13} />}
                                onClick={() => {
                                    updateStatus(row.original.id, 'Received');
                                    toast.success('Receipt verified', { description: `${row.original.quantity} units received at ${row.original.toLocation}.` });
                                }}
                            >
                                Receive
                            </Button>
                        )}
                    </div>
                ),
            },
        ],
        [updateStatus],
    );

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        if (form.fromLocation === form.toLocation) {
            toast.error('Invalid route', { description: 'Source and destination must be different.' });
            return;
        }
        const part = parts.find((p) => p.sku === form.sku);
        createTransfer({
            partName: part?.name ?? 'Spare Part',
            sku: form.sku,
            quantity: Number(form.quantity),
            fromLocation: form.fromLocation,
            toLocation: form.toLocation,
            requestedBy: form.requestedBy.trim() || 'Dispatcher',
            carrierRef: `INT-${Math.floor(1000 + Math.random() * 8999)}`,
            eta: form.eta,
            notes: form.notes.trim() || undefined,
        });
        toast.success('Transfer requested', { description: `${form.quantity}x ${part?.name ?? form.sku} queued.` });
        setForm((f) => ({ ...f, notes: '' }));
        setOpenCreate(false);
    };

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
                    title="Total Transfers"
                    value={String(stats.total)}
                    change="+14% this month"
                    icon={ArrowLeftRight}
                    tone="primary"
                    chartData={[2, 3, 3, 4, 3, 4, stats.total]}
                />
                <StatCard
                    title="In Transit"
                    value={String(stats.inTransit)}
                    change="Live tracking"
                    icon={Truck}
                    tone="info"
                    chartData={[1, 2, 1, 2, 1, 1, stats.inTransit]}
                />
                <StatCard
                    title="Pending Approval"
                    value={String(stats.pending)}
                    change="Ready to dispatch"
                    icon={Clock}
                    tone="warning"
                    chartData={[2, 1, 2, 1, 1, 1, stats.pending]}
                />
                <StatCard
                    title="Units Moved"
                    value={String(stats.unitsMoved)}
                    change="Zero shrinkage"
                    icon={CheckCircle2}
                    tone="success"
                    chartData={[20, 35, 42, 48, 55, 60, stats.unitsMoved]}
                />
            </div>

            <DataTable
                columns={columns}
                data={transfers}
                searchPlaceholder="Search transfer #, parts, source, destination..."
                recordLabel="stock transfers"
                exportFileName="fieldops-stock-transfers"
                actions={
                    <Drawer open={openCreate} onOpenChange={setOpenCreate}>
                        <DrawerTrigger asChild>
                            <Button size="sm" leftIcon={<Plus size={15} />}>
                                New Transfer
                            </Button>
                        </DrawerTrigger>
                        <DrawerContent>
                            <DrawerHeader>
                                <DrawerTitle>Create Stock Transfer</DrawerTitle>
                                <DrawerDescription>
                                    Move parts between depots or replenish a technician’s mobile van.
                                </DrawerDescription>
                            </DrawerHeader>
                            <form onSubmit={handleCreate} className="flex flex-1 flex-col overflow-hidden">
                                <DrawerBody className="space-y-4">
                                <FormField label="Part / SKU" required>
                                    <Select
                                        value={form.sku}
                                        onValueChange={(v) => setForm({ ...form, sku: v })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {parts.map((p) => (
                                                <SelectItem key={p.id} value={p.sku}>
                                                    {p.name} ({p.sku})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </FormField>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <FormField label="From Location" required>
                                        <Select
                                            value={form.fromLocation}
                                            onValueChange={(v) =>
                                                setForm({ ...form, fromLocation: v })
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {warehouses.map((w) => (
                                                    <SelectItem key={w.id} value={w.name}>
                                                        {w.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </FormField>
                                    <FormField label="To Location" required>
                                        <Select
                                            value={form.toLocation}
                                            onValueChange={(v) =>
                                                setForm({ ...form, toLocation: v })
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {warehouses.map((w) => (
                                                    <SelectItem key={w.id} value={w.name}>
                                                        {w.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </FormField>
                                </div>
                                <div className="grid gap-3 sm:grid-cols-3">
                                    <FormField label="Quantity" required>
                                        <Input
                                            type="number"
                                            min={1}
                                            value={form.quantity}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    quantity: Number(e.target.value),
                                                })
                                            }
                                        />
                                    </FormField>
                                    <FormField label="Requested By" required>
                                        <Input
                                            value={form.requestedBy}
                                            onChange={(e) =>
                                                setForm({ ...form, requestedBy: e.target.value })
                                            }
                                        />
                                    </FormField>
                                    <FormField label="ETA" required>
                                        <Input
                                            value={form.eta}
                                            onChange={(e) =>
                                                setForm({ ...form, eta: e.target.value })
                                            }
                                        />
                                    </FormField>
                                </div>
                                <FormField label="Dispatch Notes">
                                    <Textarea
                                        rows={2}
                                        placeholder="Requisition reason or urgent work order reference..."
                                        value={form.notes}
                                        onChange={(e) =>
                                            setForm({ ...form, notes: e.target.value })
                                        }
                                    />
                                </FormField>
                                </DrawerBody>
                                <DrawerFooter className="flex-row items-center justify-end gap-2">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => setOpenCreate(false)}
                                    >
                                        Cancel
                                    </Button>
                                    <Button type="submit">Submit Requisition</Button>
                                </DrawerFooter>
                            </form>
                        </DrawerContent>
                    </Drawer>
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
                                <DrawerTitle>{selected.transferNo}</DrawerTitle>
                                <DrawerDescription>
                                    {selected.partName} ({selected.sku}) · {selected.quantity} units
                                </DrawerDescription>
                            </DrawerHeader>
                            <DrawerBody className="space-y-4">
                                <div className="flex items-center justify-between rounded-xl border border-(--border-subtle) bg-(--surface-muted) p-4">
                                    <div>
                                        <p className="text-xs text-(--text-secondary)">From</p>
                                        <p className="font-semibold text-(--text-primary)">
                                            {selected.fromLocation}
                                        </p>
                                    </div>
                                    <ArrowRight className="text-primary" size={18} />
                                    <div className="text-right">
                                        <p className="text-xs text-(--text-secondary)">To</p>
                                        <p className="font-semibold text-(--text-primary)">
                                            {selected.toLocation}
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3 text-sm">
                                    <div className="rounded-xl border border-(--border-subtle) p-3">
                                        <p className="text-xs text-(--text-secondary)">Status</p>
                                        <Badge variant={STATUS_VARIANT[selected.status]} className="mt-1">
                                            {selected.status}
                                        </Badge>
                                    </div>
                                    <div className="rounded-xl border border-(--border-subtle) p-3">
                                        <p className="text-xs text-(--text-secondary)">Carrier / Ref</p>
                                        <p className="font-mono font-medium text-(--text-primary)">
                                            {selected.carrierRef}
                                        </p>
                                    </div>
                                </div>

                                {selected.notes && (
                                    <div className="rounded-xl border border-(--border-subtle) p-4 text-sm">
                                        <p className="text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                                            Transfer Notes
                                        </p>
                                        <p className="mt-1 text-(--text-primary)">
                                            {selected.notes}
                                        </p>
                                    </div>
                                )}
                            </DrawerBody>
                            <DrawerFooter className="flex items-center justify-between gap-2">
                                {selected.status !== 'Received' &&
                                    selected.status !== 'Cancelled' && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            leftIcon={<XCircle size={14} />}
                                            onClick={() => {
                                                updateStatus(selected.id, 'Cancelled');
                                                setSelected({ ...selected, status: 'Cancelled' });
                                                toast.warning('Transfer cancelled');
                                            }}
                                        >
                                            Cancel Transfer
                                        </Button>
                                    )}
                                {selected.status === 'Requested' && (
                                    <Button
                                        size="sm"
                                        leftIcon={<Send size={14} />}
                                        onClick={() => {
                                            updateStatus(selected.id, 'In Transit');
                                            setSelected({ ...selected, status: 'In Transit' });
                                            toast.success('Dispatched');
                                        }}
                                    >
                                        Approve & Dispatch
                                    </Button>
                                )}
                                {selected.status === 'In Transit' && (
                                    <Button
                                        size="sm"
                                        leftIcon={<PackageCheck size={14} />}
                                        onClick={() => {
                                            updateStatus(selected.id, 'Received');
                                            setSelected({
                                                ...selected,
                                                status: 'Received',
                                                eta: 'Delivered',
                                            });
                                            toast.success('Receipt verified');
                                        }}
                                    >
                                        Verify Receipt
                                    </Button>
                                )}
                            </DrawerFooter>
                        </>
                    )}
                </DrawerContent>
            </Drawer>
        </div>
    );
}
