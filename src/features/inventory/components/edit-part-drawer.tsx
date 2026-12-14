'use client';

import { useState, type ReactNode } from 'react';
import {
    Boxes,
    DollarSign,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Drawer,
    DrawerBody,
    DrawerClose,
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
import { toast } from '@/components/ui/toast';
import { useInventoryStore } from '@/store/inventory-store';

import {
    PART_CATEGORIES,
    STORAGE_LOCATIONS,
    stockStatus,
    type Part,
    type PartCategory,
    type StorageLocation,
} from '../data/inventory';

type EditPartDrawerProps = Readonly<{
    part: Part;
    trigger?: ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    onSuccess?: () => void;
}>;

export function EditPartDrawer({
    part,
    trigger,
    open: controlledOpen,
    onOpenChange: controlledOnOpenChange,
    onSuccess,
}: EditPartDrawerProps) {
    const [internalOpen, setInternalOpen] = useState(false);
    const isControlled = controlledOpen !== undefined;
    const open = isControlled ? controlledOpen : internalOpen;

    const update = useInventoryStore((s) => s.update);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [form, setForm] = useState({
        name: part.name,
        sku: part.sku,
        category: part.category,
        location: part.location,
        quantity: part.quantity,
        reorderLevel: part.reorderLevel,
        unitPrice: part.unitPrice,
        supplier: part.supplier ?? '',
    });

    const setOpen = (val: boolean) => {
        if (!isControlled) setInternalOpen(val);
        controlledOnOpenChange?.(val);
        if (val) {
            setForm({
                name: part.name,
                sku: part.sku,
                category: part.category,
                location: part.location,
                quantity: part.quantity,
                reorderLevel: part.reorderLevel,
                unitPrice: part.unitPrice,
                supplier: part.supplier ?? '',
            });
            setError(null);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name.trim()) {
            setError('Part name is required.');
            return;
        }
        if (!form.sku.trim()) {
            setError('SKU code is required.');
            return;
        }

        setSaving(true);
        setError(null);
        try {
            await update(part.id, {
                name: form.name.trim(),
                sku: form.sku.trim(),
                category: form.category,
                location: form.location,
                quantity: Number(form.quantity) || 0,
                reorderLevel: Number(form.reorderLevel) || 0,
                unitPrice: Number(form.unitPrice) || 0,
                supplier: form.supplier.trim() || undefined,
            });

            onSuccess?.();
            toast.success(`Part "${part.name}" updated`);
            setOpen(false);
        } catch (err) {
            const message =
                err instanceof Error ? err.message : 'Failed to update part';
            setError(message);
            toast.error(message);
        } finally {
            setSaving(false);
        }
    };

    const currentStatus = stockStatus(part);

    return (
        <Drawer open={open} onOpenChange={setOpen}>
            {trigger && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
            <DrawerContent>
                <DrawerHeader>
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-primary">
                            <Boxes size={20} />
                        </div>
                        <div className="min-w-0 flex-1">
                            <DrawerTitle className="truncate">
                                Edit Inventory Part
                            </DrawerTitle>
                            <DrawerDescription className="truncate">
                                {part.name} • SKU {part.sku}
                            </DrawerDescription>
                        </div>
                    </div>
                </DrawerHeader>

                <form
                    onSubmit={handleSubmit}
                    className="flex flex-1 flex-col overflow-hidden"
                >
                    <DrawerBody className="space-y-5">
                        {/* Context preview */}
                        <div className="rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-3.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-mono text-xs font-semibold text-(--text-secondary)">
                                    SKU: {part.sku}
                                </span>
                                <Badge
                                    variant={
                                        currentStatus === 'In Stock'
                                            ? 'success'
                                            : currentStatus === 'Low Stock'
                                              ? 'warning'
                                              : 'danger'
                                    }
                                >
                                    {currentStatus}
                                </Badge>
                            </div>
                            <div className="mt-2 text-sm font-semibold text-(--text-primary)">
                                {part.name}
                            </div>
                            <div className="text-xs text-(--text-secondary)">
                                {part.quantity} in stock @ ${part.unitPrice.toFixed(2)} / unit
                            </div>
                        </div>

                        {error && (
                            <div className="rounded-xl border border-[color-mix(in_srgb,var(--danger)_30%,transparent)] bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] p-3 text-xs font-medium text-danger">
                                {error}
                            </div>
                        )}

                        {/* Part Details */}
                        <div className="rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-4 space-y-3.5">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-(--text-secondary)">
                                Part Details
                            </h4>

                            <FormField label="Part Name" required>
                                <Input
                                    value={form.name}
                                    onChange={(e) =>
                                        setForm({ ...form, name: e.target.value })
                                    }
                                    placeholder="e.g. HEPA Air Filter"
                                    required
                                />
                            </FormField>

                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="SKU" required>
                                    <Input
                                        value={form.sku}
                                        onChange={(e) =>
                                            setForm({ ...form, sku: e.target.value })
                                        }
                                        placeholder="e.g. FLT-1001"
                                        required
                                    />
                                </FormField>

                                <FormField label="Category" required>
                                    <Select
                                        value={form.category}
                                        onValueChange={(val: PartCategory) =>
                                            setForm({ ...form, category: val })
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {PART_CATEGORIES.map((cat) => (
                                                <SelectItem key={cat} value={cat}>
                                                    {cat}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </FormField>
                            </div>

                            <FormField label="Storage Location" required>
                                <Select
                                    value={form.location}
                                    onValueChange={(val: StorageLocation) =>
                                        setForm({ ...form, location: val })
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
                        </div>

                        {/* Stock & Costing */}
                        <div className="rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-4 space-y-3.5">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-(--text-secondary)">
                                Stock & Costing
                            </h4>

                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Current Quantity" required>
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
                                        required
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
                                        required
                                    />
                                </FormField>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Unit Price ($)" required>
                                    <div className="relative">
                                        <DollarSign
                                            size={15}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-(--text-secondary)"
                                        />
                                        <Input
                                            type="number"
                                            step={0.01}
                                            min={0}
                                            value={form.unitPrice}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    unitPrice: Number(e.target.value),
                                                })
                                            }
                                            className="pl-9"
                                            required
                                        />
                                    </div>
                                </FormField>

                                <FormField label="Supplier">
                                    <Input
                                        value={form.supplier}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                supplier: e.target.value,
                                            })
                                        }
                                        placeholder="e.g. Carrier, Copeland"
                                    />
                                </FormField>
                            </div>
                        </div>
                    </DrawerBody>

                    <DrawerFooter>
                        <Button
                            type="submit"
                            loading={saving}
                            className="w-full justify-center"
                        >
                            Save Changes
                        </Button>
                        <DrawerClose asChild>
                            <Button
                                type="button"
                                variant="ghost"
                                disabled={saving}
                                className="w-full justify-center text-(--text-secondary) hover:text-(--text-primary)"
                            >
                                Cancel
                            </Button>
                        </DrawerClose>
                    </DrawerFooter>
                </form>
            </DrawerContent>
        </Drawer>
    );
}
