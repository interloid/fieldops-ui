'use client';

import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    AlertTriangle,
    Clock,
    DollarSign,
    Eye,
    PackageCheck,
    Plus,
    ShoppingCart,
    Trash2,
    Wrench,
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
import {
    PART_CATEGORIES,
    STORAGE_LOCATIONS,
    type PartCategory,
    type StockStatus,
    type StorageLocation,
} from '@/features/inventory/data/inventory';
import { useMounted } from '@/hooks/use-mounted';

import {
    type CatalogPart,
    usePartsCatalogStore,
} from '../store/parts-catalog-store';

function getStatus(part: CatalogPart): StockStatus {
    if (part.quantity <= 0) return 'Out of Stock';
    if (part.quantity <= part.reorderLevel) return 'Low Stock';
    return 'In Stock';
}

const STATUS_VARIANT: Record<StockStatus, BadgeVariant> = {
    'In Stock': 'success',
    'Low Stock': 'warning',
    'Out of Stock': 'danger',
};

export function PartsCatalogView() {
    const mounted = useMounted();
    const items = usePartsCatalogStore((s) => s.items);
    const addPart = usePartsCatalogStore((s) => s.addPart);
    const reorderPart = usePartsCatalogStore((s) => s.reorderPart);
    const removePart = usePartsCatalogStore((s) => s.removePart);

    const [selected, setSelected] = useState<CatalogPart | null>(null);
    const [openCreate, setOpenCreate] = useState(false);
    const [reorderQty, setReorderQty] = useState(25);
    const [form, setForm] = useState({
        name: '',
        sku: '',
        oemNumber: '',
        category: 'Filters' as PartCategory,
        supplier: '',
        location: 'Warehouse A' as StorageLocation,
        quantity: 20,
        reorderLevel: 10,
        unitPrice: 45,
        leadTimeDays: 3,
        compatibleAssets: 'HVAC, Chiller',
    });

    const stats = useMemo(() => {
        const lowOrOut = items.filter((p) => getStatus(p) !== 'In Stock').length;
        const catalogValue = items.reduce(
            (sum, p) => sum + p.quantity * p.unitPrice,
            0,
        );
        const avgLead =
            items.length > 0
                ? (
                      items.reduce((sum, p) => sum + p.leadTimeDays, 0) /
                      items.length
                  ).toFixed(1)
                : '0';
        return {
            totalSkus: items.length,
            lowOrOut,
            catalogValue,
            avgLead,
        };
    }, [items]);

    const columns: ColumnDef<CatalogPart>[] = useMemo(
        () => [
            {
                accessorKey: 'name',
                header: 'Part & OEM',
                meta: { filterVariant: 'text', filterLabel: 'Part' },
                cell: ({ row }) => (
                    <div>
                        <p className="font-medium text-(--text-primary)">
                            {row.original.name}
                        </p>
                        <p className="text-xs text-(--text-secondary)">
                            SKU: {row.original.sku} · {row.original.oemNumber}
                        </p>
                    </div>
                ),
            },
            {
                accessorKey: 'category',
                header: 'Category',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Category',
                    filterOptions: [...PART_CATEGORIES],
                },
                cell: ({ getValue }) => (
                    <Badge variant="neutral">{getValue<string>()}</Badge>
                ),
            },
            {
                accessorKey: 'supplier',
                header: 'Supplier',
                meta: { filterVariant: 'text', filterLabel: 'Supplier' },
                cell: ({ row }) => (
                    <div>
                        <p className="text-sm text-(--text-primary)">
                            {row.original.supplier}
                        </p>
                        <p className="text-xs text-(--text-secondary)">
                            {row.original.leadTimeDays}d lead time
                        </p>
                    </div>
                ),
            },
            {
                accessorKey: 'quantity',
                header: 'On Hand',
                cell: ({ row }) => (
                    <span className="font-medium text-(--text-primary)">
                        {row.original.quantity}{' '}
                        <span className="text-xs font-normal text-(--text-secondary)">
                            / min {row.original.reorderLevel}
                        </span>
                    </span>
                ),
            },
            {
                accessorKey: 'unitPrice',
                header: 'Unit Cost',
                cell: ({ getValue }) => (
                    <span className="font-medium text-(--text-primary)">
                        ${getValue<number>().toFixed(2)}
                    </span>
                ),
            },
            {
                id: 'status',
                header: 'Availability',
                accessorFn: (row) => getStatus(row),
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Availability',
                    filterOptions: ['In Stock', 'Low Stock', 'Out of Stock'],
                },
                cell: ({ row }) => {
                    const status = getStatus(row.original);
                    return (
                        <Badge dot variant={STATUS_VARIANT[status]}>
                            {status}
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
                            aria-label="View part details"
                            onClick={() => setSelected(row.original)}
                        >
                            <Eye size={14} />
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            leftIcon={<ShoppingCart size={13} />}
                            onClick={() => {
                                reorderPart(row.original.id, 20);
                                toast.success(
                                    'Restock order received',
                                    { description: `+20 units added for ${row.original.name}.` },
                                );
                            }}
                        >
                            Restock +20
                        </Button>
                    </div>
                ),
            },
        ],
        [reorderPart],
    );

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name.trim() || !form.sku.trim()) return;
        addPart({
            name: form.name.trim(),
            sku: form.sku.trim().toUpperCase(),
            oemNumber:
                form.oemNumber.trim() || `OEM-${form.sku.trim().toUpperCase()}`,
            category: form.category,
            supplier: form.supplier.trim() || 'Preferred OEM',
            location: form.location,
            quantity: Number(form.quantity),
            reorderLevel: Number(form.reorderLevel),
            unitPrice: Number(form.unitPrice),
            leadTimeDays: Number(form.leadTimeDays),
            compatibleAssets: form.compatibleAssets
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
            preferredVendorCode: `VND-${Math.floor(200 + Math.random() * 700)}`,
        });
        toast.success('Part added to catalog', { description: `${form.name} (${form.sku}) created.` });
        setForm((f) => ({ ...f, name: '', sku: '', oemNumber: '', supplier: '' }));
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
                    title="Catalog SKUs"
                    value={String(stats.totalSkus)}
                    change="+3 new OEMs"
                    icon={Wrench}
                    tone="primary"
                    chartData={[5, 5, 6, 6, 7, 7, stats.totalSkus]}
                />
                <StatCard
                    title="Reorder Alerts"
                    value={String(stats.lowOrOut)}
                    change={stats.lowOrOut > 0 ? 'Needs replenishment' : 'Healthy'}
                    icon={AlertTriangle}
                    tone={stats.lowOrOut > 0 ? 'warning' : 'success'}
                    chartData={[4, 4, 3, 3, 3, 3, stats.lowOrOut]}
                />
                <StatCard
                    title="Stock Valuation"
                    value={`$${stats.catalogValue.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
                    change="+6.4%"
                    icon={DollarSign}
                    tone="success"
                    chartData={[12000, 12800, 13400, 13900, 14500, 14800, stats.catalogValue]}
                />
                <StatCard
                    title="Avg Supplier Lead"
                    value={`${stats.avgLead}d`}
                    change="On target"
                    icon={Clock}
                    tone="info"
                    chartData={[4.5, 4.2, 4.0, 3.8, 3.6, 3.5, Number(stats.avgLead)]}
                />
            </div>

            <DataTable
                columns={columns}
                data={items}
                searchPlaceholder="Search spare parts, SKUs, OEM numbers, suppliers..."
                recordLabel="catalog parts"
                exportFileName="fieldops-parts-catalog"
                actions={
                    <Drawer open={openCreate} onOpenChange={setOpenCreate}>
                        <DrawerTrigger asChild>
                            <Button size="sm" leftIcon={<Plus size={15} />}>
                                Add Catalog Part
                            </Button>
                        </DrawerTrigger>
                        <DrawerContent className="max-w-xl sm:max-w-xl">
                            <DrawerHeader>
                                <DrawerTitle>Add Catalog Part</DrawerTitle>
                                <DrawerDescription>
                                    Register an OEM spare part, supplier lead time, and asset compatibility.
                                </DrawerDescription>
                            </DrawerHeader>
                            <form onSubmit={handleCreate} className="flex flex-1 flex-col overflow-hidden">
                                <DrawerBody className="space-y-4">
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <FormField label="Part Name" required>
                                        <Input
                                            required
                                            placeholder="e.g. VFD Drive Module 15kW"
                                            value={form.name}
                                            onChange={(e) =>
                                                setForm({ ...form, name: e.target.value })
                                            }
                                        />
                                    </FormField>
                                    <FormField label="SKU" required>
                                        <Input
                                            required
                                            placeholder="e.g. ELC-4420"
                                            value={form.sku}
                                            onChange={(e) =>
                                                setForm({ ...form, sku: e.target.value })
                                            }
                                        />
                                    </FormField>
                                    <FormField label="OEM Number">
                                        <Input
                                            placeholder="e.g. OEM-ELC-4420"
                                            value={form.oemNumber}
                                            onChange={(e) =>
                                                setForm({ ...form, oemNumber: e.target.value })
                                            }
                                        />
                                    </FormField>
                                    <FormField label="Supplier">
                                        <Input
                                            placeholder="e.g. Schneider Electric"
                                            value={form.supplier}
                                            onChange={(e) =>
                                                setForm({ ...form, supplier: e.target.value })
                                            }
                                        />
                                    </FormField>
                                    <FormField label="Category" required>
                                        <Select
                                            value={form.category}
                                            onValueChange={(v) =>
                                                setForm({ ...form, category: v as PartCategory })
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {PART_CATEGORIES.map((c) => (
                                                    <SelectItem key={c} value={c}>
                                                        {c}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </FormField>
                                    <FormField label="Primary Storage" required>
                                        <Select
                                            value={form.location}
                                            onValueChange={(v) =>
                                                setForm({
                                                    ...form,
                                                    location: v as StorageLocation,
                                                })
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {STORAGE_LOCATIONS.map((loc) => (
                                                    <SelectItem key={loc} value={loc}>
                                                        {loc}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </FormField>
                                    <FormField label="Initial Qty" required>
                                        <Input
                                            type="number"
                                            min={0}
                                            value={form.quantity}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    quantity: Number(e.target.value),
                                                })
                                            }
                                        />
                                    </FormField>
                                    <FormField label="Reorder Threshold" required>
                                        <Input
                                            type="number"
                                            min={0}
                                            value={form.reorderLevel}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    reorderLevel: Number(e.target.value),
                                                })
                                            }
                                        />
                                    </FormField>
                                    <FormField label="Unit Price ($)" required>
                                        <Input
                                            type="number"
                                            min={0}
                                            step="0.01"
                                            value={form.unitPrice}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    unitPrice: Number(e.target.value),
                                                })
                                            }
                                        />
                                    </FormField>
                                    <FormField label="Lead Time (days)" required>
                                        <Input
                                            type="number"
                                            min={1}
                                            value={form.leadTimeDays}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    leadTimeDays: Number(e.target.value),
                                                })
                                            }
                                        />
                                    </FormField>
                                </div>
                                <FormField label="Compatible Asset Types" hint="Comma-separated">
                                    <Input
                                        value={form.compatibleAssets}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                compatibleAssets: e.target.value,
                                            })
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
                                    <Button type="submit">Add Part</Button>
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
                                <DrawerTitle>{selected.name}</DrawerTitle>
                                <DrawerDescription>
                                    {selected.sku} · {selected.oemNumber}
                                </DrawerDescription>
                            </DrawerHeader>
                            <DrawerBody className="space-y-4">
                                <div className="grid grid-cols-2 gap-3 text-sm">
                                    <div className="rounded-xl border border-(--border-subtle) p-3">
                                        <p className="text-xs text-(--text-secondary)">Supplier</p>
                                        <p className="font-semibold text-(--text-primary)">
                                            {selected.supplier}
                                        </p>
                                        <p className="text-xs text-(--text-muted)">
                                            {selected.preferredVendorCode}
                                        </p>
                                    </div>
                                    <div className="rounded-xl border border-(--border-subtle) p-3">
                                        <p className="text-xs text-(--text-secondary)">Primary Depot</p>
                                        <p className="font-semibold text-(--text-primary)">
                                            {selected.location}
                                        </p>
                                        <p className="text-xs text-(--text-muted)">
                                            Lead time: {selected.leadTimeDays} days
                                        </p>
                                    </div>
                                    <div className="rounded-xl border border-(--border-subtle) p-3">
                                        <p className="text-xs text-(--text-secondary)">On Hand</p>
                                        <p className="text-lg font-bold text-(--text-primary)">
                                            {selected.quantity} units
                                        </p>
                                    </div>
                                    <div className="rounded-xl border border-(--border-subtle) p-3">
                                        <p className="text-xs text-(--text-secondary)">Unit Cost</p>
                                        <p className="text-lg font-bold text-(--text-primary)">
                                            ${selected.unitPrice.toFixed(2)}
                                        </p>
                                    </div>
                                </div>

                                <div className="rounded-xl border border-(--border-subtle) p-4">
                                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                                        Compatible Asset Families
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {selected.compatibleAssets.map((asset) => (
                                            <Badge key={asset} variant="primary">
                                                {asset}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>

                                <div className="rounded-xl border border-(--border-subtle) bg-(--surface-muted) p-4 space-y-3">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                                        Quick Replenishment PO
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <Input
                                            type="number"
                                            min={1}
                                            value={reorderQty}
                                            onChange={(e) =>
                                                setReorderQty(Number(e.target.value) || 1)
                                            }
                                            className="w-28"
                                        />
                                        <Button
                                            size="sm"
                                            leftIcon={<PackageCheck size={14} />}
                                            onClick={() => {
                                                reorderPart(selected.id, reorderQty);
                                                setSelected({
                                                    ...selected,
                                                    quantity: selected.quantity + reorderQty,
                                                });
                                                toast.success(
                                                    'Stock replenished',
                                                    { description: `Added ${reorderQty} units of ${selected.name}.` },
                                                );
                                            }}
                                        >
                                            Receive Stock
                                        </Button>
                                    </div>
                                </div>
                            </DrawerBody>
                            <DrawerFooter>
                                <ConfirmDialog
                                    title={`Delete "${selected.name}"?`}
                                    description={`Remove SKU ${selected.sku} from the master parts catalog? This action cannot be undone.`}
                                    confirmLabel="Delete Part"
                                    onConfirm={() => {
                                        removePart(selected.id);
                                        setSelected(null);
                                        toast.success('Part removed from catalog');
                                    }}
                                    trigger={
                                        <Button
                                            variant="danger"
                                            size="sm"
                                            leftIcon={<Trash2 size={14} />}
                                        >
                                            Delete Part
                                        </Button>
                                    }
                                />
                            </DrawerFooter>
                        </>
                    )}
                </DrawerContent>
            </Drawer>
        </div>
    );
}
