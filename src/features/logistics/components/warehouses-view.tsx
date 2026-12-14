'use client';

import { useEffect, useMemo, useState } from 'react';
import {
    Building2,
    CheckCircle2,
    ClipboardCheck,
    Eye,
    LayoutGrid,
    List,
    MapPin,
    Package,
    Plus,
    Trash2,
    Truck,
    Warehouse as WarehouseIcon,
} from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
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
import { toast } from '@/components/ui/toast';
import { useMounted } from '@/hooks/use-mounted';
import { cn } from '@/lib/cn';

import { usePartsCatalogStore } from '../store/parts-catalog-store';
import {
    type CycleCountStatus,
    useWarehousesStore,
    type WarehouseRecord,
    type WarehouseType,
} from '../store/warehouses-store';

const CYCLE_VARIANT: Record<CycleCountStatus, BadgeVariant> = {
    Reconciled: 'success',
    'Due Soon': 'warning',
    Discrepancy: 'danger',
};

export function WarehousesView() {
    const mounted = useMounted();
    const warehouses = useWarehousesStore((s) => s.items);
    const hydrated = useWarehousesStore((s) => s.hydrated);
    const fetchWarehouses = useWarehousesStore((s) => s.fetch);
    const addWarehouse = useWarehousesStore((s) => s.addWarehouse);
    const runCycleCount = useWarehousesStore((s) => s.runCycleCount);
    const removeWarehouse = useWarehousesStore((s) => s.removeWarehouse);

    useEffect(() => {
        if (!hydrated) void fetchWarehouses();
    }, [hydrated, fetchWarehouses]);
    const catalogParts = usePartsCatalogStore((s) => s.items);

    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [typeFilter, setTypeFilter] = useState<string>('ALL');
    const [search, setSearch] = useState('');
    const [selected, setSelected] = useState<WarehouseRecord | null>(null);
    const [openCreate, setOpenCreate] = useState(false);

    const [form, setForm] = useState({
        code: '',
        name: '',
        type: 'Regional Hub' as WarehouseType,
        city: '',
        address: '',
        manager: '',
        binsCount: 60,
        capacityUsedPct: 45,
    });

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return warehouses.filter((w) => {
            if (typeFilter !== 'ALL' && w.type !== typeFilter) return false;
            if (!q) return true;
            return (
                w.name.toLowerCase().includes(q) ||
                w.code.toLowerCase().includes(q) ||
                w.city.toLowerCase().includes(q) ||
                w.manager.toLowerCase().includes(q)
            );
        });
    }, [warehouses, typeFilter, search]);

    const stats = useMemo(() => {
        const depots = warehouses.filter((w) => w.type !== 'Mobile Van').length;
        const vans = warehouses.filter((w) => w.type === 'Mobile Van').length;
        const avgCap =
            warehouses.length > 0
                ? Math.round(
                      warehouses.reduce((s, w) => s + w.capacityUsedPct, 0) /
                          warehouses.length,
                  )
                : 0;
        const totalBins = warehouses.reduce((s, w) => s + w.binsCount, 0);
        return { depots, vans, avgCap, totalBins };
    }, [warehouses]);

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name.trim() || !form.code.trim()) return;
        addWarehouse({
            code: form.code.trim().toUpperCase(),
            name: form.name.trim(),
            type: form.type,
            city: form.city.trim() || 'Mumbai',
            address: form.address.trim() || 'Industrial Logistics Zone',
            manager: form.manager.trim() || 'Operations Lead',
            binsCount: Number(form.binsCount),
            capacityUsedPct: Number(form.capacityUsedPct),
            cycleStatus: 'Reconciled',
            lastAudited: new Date().toISOString().slice(0, 10),
        });
        toast.success('Facility registered', { description: `${form.name} is now active.` });
        setForm({
            code: '',
            name: '',
            type: 'Regional Hub',
            city: '',
            address: '',
            manager: '',
            binsCount: 60,
            capacityUsedPct: 45,
        });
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
                <Skeleton className="h-80 w-full rounded-2xl" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div style={autoGridStyle(230)} className="grid gap-4">
                <StatCard
                    title="Depots & Hubs"
                    value={String(stats.depots)}
                    change="All operational"
                    icon={WarehouseIcon}
                    tone="primary"
                    chartData={[2, 2, 3, 3, 3, 3, stats.depots]}
                />
                <StatCard
                    title="Mobile Van Stocks"
                    value={String(stats.vans)}
                    change="GPS synced"
                    icon={Truck}
                    tone="info"
                    chartData={[1, 1, 2, 2, 2, 2, stats.vans]}
                />
                <StatCard
                    title="Storage Bins"
                    value={String(stats.totalBins)}
                    change="Barcode mapped"
                    icon={Package}
                    tone="success"
                    chartData={[380, 400, 420, 440, 460, 468, stats.totalBins]}
                />
                <StatCard
                    title="Avg Utilization"
                    value={`${stats.avgCap}%`}
                    change="Optimal band"
                    icon={Building2}
                    tone="warning"
                    chartData={[62, 65, 68, 70, 69, 70, stats.avgCap]}
                />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search facilities, vans, cities, managers..."
                        className="w-64 sm:w-72"
                    />
                    <Select value={typeFilter} onValueChange={setTypeFilter}>
                        <SelectTrigger className="w-44">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">All Types</SelectItem>
                            <SelectItem value="Main Depot">Main Depot</SelectItem>
                            <SelectItem value="Regional Hub">Regional Hub</SelectItem>
                            <SelectItem value="Mobile Van">Mobile Van</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex items-center gap-2">
                    <div className="flex items-center rounded-xl border border-(--border) bg-surface p-1">
                        <button
                            type="button"
                            onClick={() => setViewMode('grid')}
                            aria-label="Grid view"
                            className={cn(
                                'rounded-lg p-1.5 transition-colors',
                                viewMode === 'grid'
                                    ? 'bg-primary text-white'
                                    : 'text-(--text-secondary)',
                            )}
                        >
                            <LayoutGrid size={15} />
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode('list')}
                            aria-label="List view"
                            className={cn(
                                'rounded-lg p-1.5 transition-colors',
                                viewMode === 'list'
                                    ? 'bg-primary text-white'
                                    : 'text-(--text-secondary)',
                            )}
                        >
                            <List size={15} />
                        </button>
                    </div>

                    <Drawer open={openCreate} onOpenChange={setOpenCreate}>
                        <DrawerTrigger asChild>
                            <Button size="sm" leftIcon={<Plus size={15} />}>
                                Add Warehouse / Van
                            </Button>
                        </DrawerTrigger>
                        <DrawerContent>
                            <DrawerHeader>
                                <DrawerTitle>Add Storage Facility</DrawerTitle>
                                <DrawerDescription>
                                    Create a warehouse depot, regional hub, or mobile technician van stock.
                                </DrawerDescription>
                            </DrawerHeader>
                            <form onSubmit={handleCreate} className="flex flex-1 flex-col overflow-hidden">
                                <DrawerBody className="space-y-4">
                                <div className="form-fields space-y-4 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_5%,var(--surface))] p-5">
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <FormField label="Facility Code" required>
                                        <Input
                                            required
                                            placeholder="e.g. WH-PUN-01"
                                            value={form.code}
                                            onChange={(e) =>
                                                setForm({ ...form, code: e.target.value })
                                            }
                                        />
                                    </FormField>
                                    <FormField label="Type" required>
                                        <Select
                                            value={form.type}
                                            onValueChange={(v) =>
                                                setForm({
                                                    ...form,
                                                    type: v as WarehouseType,
                                                })
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Main Depot">Main Depot</SelectItem>
                                                <SelectItem value="Regional Hub">Regional Hub</SelectItem>
                                                <SelectItem value="Mobile Van">Mobile Van</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </FormField>
                                </div>
                                <FormField label="Facility Name" required>
                                    <Input
                                        required
                                        placeholder="e.g. Pune Chakan Depot"
                                        value={form.name}
                                        onChange={(e) =>
                                            setForm({ ...form, name: e.target.value })
                                        }
                                    />
                                </FormField>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <FormField label="City" required>
                                        <Input
                                            required
                                            placeholder="e.g. Pune"
                                            value={form.city}
                                            onChange={(e) =>
                                                setForm({ ...form, city: e.target.value })
                                            }
                                        />
                                    </FormField>
                                    <FormField label="Custodian / Manager" required>
                                        <Input
                                            required
                                            placeholder="e.g. Sneha Rao"
                                            value={form.manager}
                                            onChange={(e) =>
                                                setForm({ ...form, manager: e.target.value })
                                            }
                                        />
                                    </FormField>
                                </div>
                                <FormField label="Street Address / Vehicle Plate">
                                    <Input
                                        placeholder="Address or fleet vehicle assignment"
                                        value={form.address}
                                        onChange={(e) =>
                                            setForm({ ...form, address: e.target.value })
                                        }
                                    />
                                </FormField>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <FormField label="Total Bins">
                                        <Input
                                            type="number"
                                            min={1}
                                            value={form.binsCount}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    binsCount: Number(e.target.value),
                                                })
                                            }
                                        />
                                    </FormField>
                                    <FormField label="Capacity Used (%)">
                                        <Input
                                            type="number"
                                            min={0}
                                            max={100}
                                            value={form.capacityUsedPct}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    capacityUsedPct: Number(e.target.value),
                                                })
                                            }
                                        />
                                    </FormField>
                                </div>
                                </div>
                                </DrawerBody>
                                <DrawerFooter className="flex-row items-center justify-end gap-2">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => setOpenCreate(false)}
                                    >
                                        Cancel
                                    </Button>
                                    <Button type="submit">Create Facility</Button>
                                </DrawerFooter>
                            </form>
                        </DrawerContent>
                    </Drawer>
                </div>
            </div>

            {viewMode === 'grid' ? (
                <div style={autoGridStyle(300)} className="grid gap-4">
                    {filtered.map((wh) => {
                        const stockedParts = catalogParts.filter(
                            (p) => p.location === wh.name,
                        );
                        const unitsCount = stockedParts.reduce(
                            (sum, p) => sum + p.quantity,
                            0,
                        );
                        const Icon = wh.type === 'Mobile Van' ? Truck : WarehouseIcon;
                        return (
                            <Card key={wh.id} hover className="flex flex-col justify-between gap-4 p-5">
                                <div className="space-y-3">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/12 text-primary">
                                                <Icon size={20} />
                                            </div>
                                            <div>
                                                <p className="text-xs font-mono text-(--text-secondary)">
                                                    {wh.code}
                                                </p>
                                                <h3 className="text-base font-semibold text-(--text-primary)">
                                                    {wh.name}
                                                </h3>
                                            </div>
                                        </div>
                                        <Badge dot variant={CYCLE_VARIANT[wh.cycleStatus]}>
                                            {wh.cycleStatus}
                                        </Badge>
                                    </div>

                                    <div className="flex items-center gap-1.5 text-xs text-(--text-secondary)">
                                        <MapPin size={13} className="shrink-0" />
                                        <span className="truncate">
                                            {wh.city} · {wh.address}
                                        </span>
                                    </div>

                                    <div className="space-y-1.5">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-(--text-secondary)">
                                                Capacity Utilization
                                            </span>
                                            <span className="font-semibold text-(--text-primary)">
                                                {wh.capacityUsedPct}%
                                            </span>
                                        </div>
                                        <div className="h-2 overflow-hidden rounded-full bg-(--surface-secondary)">
                                            <div
                                                className="h-full rounded-full bg-primary transition-all"
                                                style={{ width: `${wh.capacityUsedPct}%` }}
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-2 rounded-xl bg-(--surface-muted) p-3 text-center">
                                        <div>
                                            <p className="text-[11px] text-(--text-secondary)">Bins</p>
                                            <p className="text-sm font-bold text-(--text-primary)">
                                                {wh.binsCount}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-[11px] text-(--text-secondary)">SKUs</p>
                                            <p className="text-sm font-bold text-(--text-primary)">
                                                {stockedParts.length}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-[11px] text-(--text-secondary)">Units</p>
                                            <p className="text-sm font-bold text-(--text-primary)">
                                                {unitsCount}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-2 border-t border-(--border-subtle) pt-3">
                                    <span className="text-xs text-(--text-secondary)">
                                        Lead: <strong className="text-(--text-primary)">{wh.manager}</strong>
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            leftIcon={<ClipboardCheck size={14} />}
                                            onClick={() => {
                                                runCycleCount(wh.id);
                                                toast.success(
                                                    'Cycle count reconciled',
                                                    { description: `${wh.name} marked reconciled today.` },
                                                );
                                            }}
                                        >
                                            Audit
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            leftIcon={<Eye size={14} />}
                                            onClick={() => setSelected(wh)}
                                        >
                                            Inspect
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                        );
                    })}
                </div>
            ) : (
                <Card className="overflow-hidden p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-(--border-subtle) bg-(--surface-muted) text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                                    <th className="px-5 py-3">Facility</th>
                                    <th className="px-4 py-3">Type</th>
                                    <th className="px-4 py-3">City</th>
                                    <th className="px-4 py-3">Custodian</th>
                                    <th className="px-4 py-3">Utilization</th>
                                    <th className="px-4 py-3">Cycle Count</th>
                                    <th className="px-4 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-(--border-subtle)">
                                {filtered.map((wh) => (
                                    <tr key={wh.id} className="hover:bg-(--surface-hover)/60">
                                        <td className="px-5 py-3">
                                            <p className="font-medium text-(--text-primary)">
                                                {wh.name}
                                            </p>
                                            <p className="text-xs font-mono text-(--text-secondary)">
                                                {wh.code}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <Badge variant="neutral">{wh.type}</Badge>
                                        </td>
                                        <td className="px-4 py-3 text-(--text-secondary)">
                                            {wh.city}
                                        </td>
                                        <td className="px-4 py-3 text-(--text-primary)">
                                            {wh.manager}
                                        </td>
                                        <td className="px-4 py-3 font-medium">
                                            {wh.capacityUsedPct}% ({wh.binsCount} bins)
                                        </td>
                                        <td className="px-4 py-3">
                                            <Badge dot variant={CYCLE_VARIANT[wh.cycleStatus]}>
                                                {wh.cycleStatus}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => setSelected(wh)}
                                            >
                                                Details
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            )}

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
                                <DrawerTitle>{selected.name}</DrawerTitle>
                                <DrawerDescription>
                                    {selected.code} · {selected.type} · {selected.city}
                                </DrawerDescription>
                            </DrawerHeader>
                            <DrawerBody className="space-y-4">
                                <div className="rounded-xl border border-(--border-subtle) bg-(--surface-muted) p-4 space-y-2 text-sm">
                                    <div className="flex items-center justify-between">
                                        <span className="text-(--text-secondary)">Custodian</span>
                                        <span className="font-semibold text-(--text-primary)">
                                            {selected.manager}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-(--text-secondary)">Last Cycle Count</span>
                                        <span className="font-medium text-(--text-primary)">
                                            {selected.lastAudited}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-(--text-secondary)">Audit Status</span>
                                        <Badge variant={CYCLE_VARIANT[selected.cycleStatus]}>
                                            {selected.cycleStatus}
                                        </Badge>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <h4 className="text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                                        Stocked Catalog Items
                                    </h4>
                                    {catalogParts.filter((p) => p.location === selected.name)
                                        .length === 0 ? (
                                        <p className="rounded-xl border border-dashed border-(--border) p-4 text-xs text-(--text-secondary)">
                                            No catalog parts currently assigned to {selected.name}. Use Stock Transfers to replenish bins.
                                        </p>
                                    ) : (
                                        <div className="divide-y divide-(--border-subtle) rounded-xl border border-(--border-subtle)">
                                            {catalogParts
                                                .filter((p) => p.location === selected.name)
                                                .map((part) => (
                                                    <div
                                                        key={part.id}
                                                        className="flex items-center justify-between px-4 py-3 text-sm"
                                                    >
                                                        <div>
                                                            <p className="font-medium text-(--text-primary)">
                                                                {part.name}
                                                            </p>
                                                            <p className="text-xs text-(--text-secondary)">
                                                                {part.sku} · Bin A-
                                                                {part.id.replace(/\D/g, '') || '12'}
                                                            </p>
                                                        </div>
                                                        <span className="font-semibold text-(--text-primary)">
                                                            {part.quantity} units
                                                        </span>
                                                    </div>
                                                ))}
                                        </div>
                                    )}
                                </div>
                            </DrawerBody>
                            <DrawerFooter className="flex items-center justify-between gap-2">
                                <ConfirmDialog
                                    title={`Delete "${selected.name}"?`}
                                    description={`Remove ${selected.code} (${selected.type}) from active storage facilities?`}
                                    onConfirm={() => {
                                        removeWarehouse(selected.id);
                                        setSelected(null);
                                        toast.success('Facility deleted');
                                    }}
                                    trigger={
                                        <Button
                                            variant="danger"
                                            size="sm"
                                            leftIcon={<Trash2 size={14} />}
                                        >
                                            Delete
                                        </Button>
                                    }
                                />
                                <Button
                                    size="sm"
                                    leftIcon={<CheckCircle2 size={14} />}
                                    onClick={() => {
                                        runCycleCount(selected.id);
                                        setSelected({
                                            ...selected,
                                            cycleStatus: 'Reconciled',
                                            lastAudited: new Date().toISOString().slice(0, 10),
                                        });
                                        toast.success('Cycle count completed');
                                    }}
                                >
                                    Complete Cycle Count
                                </Button>
                            </DrawerFooter>
                        </>
                    )}
                </DrawerContent>
            </Drawer>
        </div>
    );
}
