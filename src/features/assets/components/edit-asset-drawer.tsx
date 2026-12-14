'use client';

import { useState, type ReactNode } from 'react';
import {
    Activity,
    Cpu,
} from 'lucide-react';

import { Badge, type BadgeVariant } from '@/components/ui/badge';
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
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/toast';
import { useAssetsStore } from '@/store/assets-store';

import {
    ASSET_CATEGORIES,
    ASSET_STATUSES,
    ASSET_WARRANTIES,
    type Asset,
    type AssetCategory,
    type AssetStatus,
    type AssetWarranty,
} from '../data/assets';

type EditAssetDrawerProps = Readonly<{
    asset: Asset;
    trigger?: ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    onSuccess?: () => void;
}>;

const statusVariant: Record<AssetStatus, BadgeVariant> = {
    Operational: 'success',
    Maintenance: 'warning',
    'Out of Service': 'danger',
};

export function EditAssetDrawer({
    asset,
    trigger,
    open: controlledOpen,
    onOpenChange: controlledOnOpenChange,
    onSuccess,
}: EditAssetDrawerProps) {
    const [internalOpen, setInternalOpen] = useState(false);
    const isControlled = controlledOpen !== undefined;
    const open = isControlled ? controlledOpen : internalOpen;

    const update = useAssetsStore((s) => s.update);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [form, setForm] = useState({
        name: asset.name,
        category: asset.category ?? 'HVAC',
        serial: asset.serial,
        customer: asset.customer,
        status: asset.status,
        warranty: asset.warranty,
        health: asset.health,
        manufacturer: asset.manufacturer ?? '',
        model: asset.model ?? '',
        location: asset.location ?? '',
        notes: asset.notes ?? '',
    });

    const setOpen = (val: boolean) => {
        if (!isControlled) setInternalOpen(val);
        controlledOnOpenChange?.(val);
        if (val) {
            setForm({
                name: asset.name,
                category: asset.category ?? 'HVAC',
                serial: asset.serial,
                customer: asset.customer,
                status: asset.status,
                warranty: asset.warranty,
                health: asset.health,
                manufacturer: asset.manufacturer ?? '',
                model: asset.model ?? '',
                location: asset.location ?? '',
                notes: asset.notes ?? '',
            });
            setError(null);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name.trim()) {
            setError('Asset name is required.');
            return;
        }
        if (!form.serial.trim()) {
            setError('Serial number is required.');
            return;
        }

        setSaving(true);
        setError(null);
        try {
            await update(asset.id, {
                name: form.name.trim(),
                category: form.category,
                serial: form.serial.trim(),
                customer: form.customer.trim(),
                status: form.status,
                warranty: form.warranty,
                health: Number(form.health) || 100,
                manufacturer: form.manufacturer.trim() || undefined,
                model: form.model.trim() || undefined,
                location: form.location.trim() || undefined,
                notes: form.notes.trim() || undefined,
            });

            onSuccess?.();
            toast.success(`Asset "${asset.name}" updated`);
            setOpen(false);
        } catch (err) {
            const message =
                err instanceof Error ? err.message : 'Failed to update asset';
            setError(message);
            toast.error(message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Drawer open={open} onOpenChange={setOpen}>
            {trigger && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
            <DrawerContent>
                <DrawerHeader>
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-primary">
                            <Cpu size={20} />
                        </div>
                        <div className="min-w-0 flex-1">
                            <DrawerTitle className="truncate">
                                Edit Asset
                            </DrawerTitle>
                            <DrawerDescription className="truncate">
                                {asset.name} • S/N {asset.serial}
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
                                <span className="text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                                    Serial: {asset.serial}
                                </span>
                                <Badge variant={statusVariant[asset.status]}>
                                    {asset.status}
                                </Badge>
                            </div>
                            <div className="mt-2 text-sm font-semibold text-(--text-primary)">
                                {asset.name}
                            </div>
                            <div className="text-xs text-(--text-secondary)">
                                {asset.customer} • Health: {asset.health}%
                            </div>
                        </div>

                        {error && (
                            <div className="rounded-xl border border-[color-mix(in_srgb,var(--danger)_30%,transparent)] bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] p-3 text-xs font-medium text-danger">
                                {error}
                            </div>
                        )}

                        {/* General details */}
                        <div className="rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-4 space-y-3.5">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-(--text-secondary)">
                                Equipment Info
                            </h4>

                            <FormField label="Asset Name" required>
                                <Input
                                    value={form.name}
                                    onChange={(e) =>
                                        setForm({ ...form, name: e.target.value })
                                    }
                                    placeholder="e.g. Carrier Rooftop Unit #3"
                                    required
                                />
                            </FormField>

                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Category" required>
                                    <Select
                                        value={form.category}
                                        onValueChange={(val: AssetCategory) =>
                                            setForm({ ...form, category: val })
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {ASSET_CATEGORIES.map((cat) => (
                                                <SelectItem key={cat} value={cat}>
                                                    {cat}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </FormField>

                                <FormField label="Status" required>
                                    <Select
                                        value={form.status}
                                        onValueChange={(val: AssetStatus) =>
                                            setForm({ ...form, status: val })
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {ASSET_STATUSES.map((st) => (
                                                <SelectItem key={st} value={st}>
                                                    {st}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </FormField>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Serial Number" required>
                                    <Input
                                        value={form.serial}
                                        onChange={(e) =>
                                            setForm({ ...form, serial: e.target.value })
                                        }
                                        placeholder="Serial number"
                                        required
                                    />
                                </FormField>

                                <FormField label="Health %">
                                    <div className="relative">
                                        <Activity
                                            size={15}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-(--text-secondary)"
                                        />
                                        <Input
                                            type="number"
                                            min={0}
                                            max={100}
                                            value={form.health}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    health: Number(e.target.value),
                                                })
                                            }
                                            className="pl-9"
                                        />
                                    </div>
                                </FormField>
                            </div>

                            <FormField label="Warranty Status" required>
                                <Select
                                    value={form.warranty}
                                    onValueChange={(val: AssetWarranty) =>
                                        setForm({ ...form, warranty: val })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {ASSET_WARRANTIES.map((w) => (
                                            <SelectItem key={w} value={w}>
                                                {w}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </FormField>
                        </div>

                        {/* Customer & Location */}
                        <div className="rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-4 space-y-3.5">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-(--text-secondary)">
                                Assignment & Location
                            </h4>

                            <FormField label="Customer" required>
                                <Input
                                    value={form.customer}
                                    onChange={(e) =>
                                        setForm({ ...form, customer: e.target.value })
                                    }
                                    placeholder="Customer name"
                                    required
                                />
                            </FormField>

                            <FormField label="Physical Location">
                                <Input
                                    value={form.location}
                                    onChange={(e) =>
                                        setForm({ ...form, location: e.target.value })
                                    }
                                    placeholder="e.g. Building B - Roof"
                                />
                            </FormField>

                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Manufacturer">
                                    <Input
                                        value={form.manufacturer}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                manufacturer: e.target.value,
                                            })
                                        }
                                        placeholder="e.g. Carrier"
                                    />
                                </FormField>
                                <FormField label="Model">
                                    <Input
                                        value={form.model}
                                        onChange={(e) =>
                                            setForm({ ...form, model: e.target.value })
                                        }
                                        placeholder="e.g. WeatherMaker 48TC"
                                    />
                                </FormField>
                            </div>
                        </div>

                        {/* Notes */}
                        <div className="rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-4 space-y-3.5">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-(--text-secondary)">
                                Maintenance Notes
                            </h4>
                            <Textarea
                                rows={3}
                                value={form.notes}
                                onChange={(e) =>
                                    setForm({ ...form, notes: e.target.value })
                                }
                                placeholder="Service notes, filter sizes, access requirements..."
                            />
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
