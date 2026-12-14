'use client';

import { useState, type ReactNode } from 'react';
import { Building2, MapPin } from 'lucide-react';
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
import { Badge } from '@/components/ui/badge';
import { toast } from '@/components/ui/toast';
import { useCustomersStore } from '@/store/customers-store';
import { locationsService } from '@/services/locations.service';

export type EditableLocation = {
    id: string;
    name: string;
    address?: string | null;
    city?: string | null;
    customerId?: string | null;
    customerName?: string | null;
    type?: string | null;
};

type EditLocationDrawerProps = Readonly<{
    location?: EditableLocation;
    trigger?: ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    onSuccess?: () => void;
}>;

export function EditLocationDrawer({
    location,
    trigger,
    open: controlledOpen,
    onOpenChange: controlledOnOpenChange,
    onSuccess,
}: EditLocationDrawerProps) {
    const isEditing = Boolean(location?.id);
    const [internalOpen, setInternalOpen] = useState(false);
    const isControlled = controlledOpen !== undefined;
    const open = isControlled ? controlledOpen : internalOpen;

    const customers = useCustomersStore((s) => s.items);
    const updateCustomerLocation = useCustomersStore((s) => s.updateLocation);
    const addCustomerLocation = useCustomersStore((s) => s.addLocation);

    const [locationType, setLocationType] = useState<'customer_site' | 'warehouse' | 'hq'>(
        (location?.type as 'customer_site' | 'warehouse' | 'hq') ?? 'customer_site',
    );
    const [selectedCustomerId, setSelectedCustomerId] = useState(location?.customerId ?? (customers[0]?.id ?? ''));

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [form, setForm] = useState({
        name: location?.name ?? '',
        address: location?.address ?? '',
        city: location?.city ?? '',
    });

    const setOpen = (val: boolean) => {
        if (!isControlled) setInternalOpen(val);
        controlledOnOpenChange?.(val);
        if (val) {
            setLocationType((location?.type as 'customer_site' | 'warehouse' | 'hq') ?? 'customer_site');
            setSelectedCustomerId(location?.customerId ?? (customers[0]?.id ?? ''));
            setForm({
                name: location?.name ?? '',
                address: location?.address ?? '',
                city: location?.city ?? '',
            });
            setError(null);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (form.name.trim().length < 2) {
            setError('Location name must be at least 2 characters.');
            return;
        }

        setSaving(true);
        setError(null);
        try {
            if (isEditing && location) {
                if (location.customerId) {
                    await updateCustomerLocation(location.customerId, location.id, {
                        name: form.name.trim(),
                        address: form.address.trim(),
                        city: form.city.trim(),
                    });
                } else {
                    await locationsService.update(location.id, {
                        name: form.name.trim(),
                        address: form.address.trim(),
                        city: form.city.trim(),
                    });
                }
            } else {
                if (locationType === 'customer_site') {
                    if (!selectedCustomerId) {
                        setError('Please select a customer for this site.');
                        setSaving(false);
                        return;
                    }
                    await addCustomerLocation(selectedCustomerId, {
                        name: form.name.trim(),
                        address: form.address.trim(),
                        city: form.city.trim(),
                    });
                } else {
                    await locationsService.create({
                        name: form.name.trim(),
                        type: locationType,
                        address: form.address.trim() || undefined,
                        city: form.city.trim() || undefined,
                    });
                }
            }

            onSuccess?.();
            toast.success(isEditing ? `Location "${form.name.trim()}" updated` : `Location "${form.name.trim()}" created`);
            setOpen(false);
        } catch (err) {
            const msg = (err as Error).message || 'Failed to save location details.';
            setError(msg);
            toast.error(msg);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Drawer open={open} onOpenChange={setOpen}>
            {trigger && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
            <DrawerContent>
                <form onSubmit={handleSubmit} className="flex h-full flex-col">
                    <DrawerHeader>
                        <div className="flex items-center gap-2">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                                <MapPin size={16} />
                            </span>
                            <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                    <DrawerTitle>{isEditing ? 'Edit Location' : 'New Location'}</DrawerTitle>
                                    {location?.type && (
                                        <Badge variant="neutral" className="capitalize">
                                            {location.type.replace('_', ' ')}
                                        </Badge>
                                    )}
                                </div>
                                <DrawerDescription>
                                    {isEditing
                                        ? 'Update site name, physical street address, and city.'
                                        : 'Add a new facility, warehouse, or customer service site.'}
                                </DrawerDescription>
                            </div>
                        </div>
                    </DrawerHeader>

                    <DrawerBody className="space-y-4">
                        {error && (
                            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                                {error}
                            </div>
                        )}

                        <div className="form-fields rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-4 space-y-4">
                            {!isEditing && (
                                <>
                                    <FormField label="Location Category" required>
                                        <select
                                            value={locationType}
                                            onChange={(e) =>
                                                setLocationType(e.target.value as 'customer_site' | 'warehouse' | 'hq')
                                            }
                                            className="h-10 w-full rounded-lg border border-(--border) bg-surface px-3 text-sm text-(--text-primary) outline-none focus:border-primary focus:ring-2 focus:ring-(--primary-soft)"
                                            disabled={saving}
                                        >
                                            <option value="customer_site">Customer Service Site</option>
                                            <option value="warehouse">Warehouse / Logistics Hub</option>
                                            <option value="hq">Headquarters</option>
                                        </select>
                                    </FormField>

                                    {locationType === 'customer_site' && (
                                        <FormField label="Customer / Organization" required>
                                            <select
                                                value={selectedCustomerId}
                                                onChange={(e) => setSelectedCustomerId(e.target.value)}
                                                className="h-10 w-full rounded-lg border border-(--border) bg-surface px-3 text-sm text-(--text-primary) outline-none focus:border-primary focus:ring-2 focus:ring-(--primary-soft)"
                                                disabled={saving}
                                                required
                                            >
                                                {customers.map((c) => (
                                                    <option key={c.id} value={c.id}>
                                                        {c.name} ({c.city ?? c.industry})
                                                    </option>
                                                ))}
                                            </select>
                                        </FormField>
                                    )}
                                </>
                            )}

                            <FormField label="Location Name" required>
                                <Input
                                    value={form.name}
                                    onChange={(e) =>
                                        setForm({ ...form, name: e.target.value })
                                    }
                                    placeholder="e.g. Headquarters, Logistics Hub, Bottling Plant"
                                    disabled={saving}
                                    required
                                />
                            </FormField>

                            <FormField label="Street Address">
                                <Input
                                    value={form.address}
                                    onChange={(e) =>
                                        setForm({ ...form, address: e.target.value })
                                    }
                                    placeholder="e.g. 100 Industrial Parkway, Suite 400"
                                    disabled={saving}
                                />
                            </FormField>

                            <FormField label="City / Municipality">
                                <Input
                                    value={form.city}
                                    onChange={(e) =>
                                        setForm({ ...form, city: e.target.value })
                                    }
                                    placeholder="e.g. Mumbai, Austin, Chicago"
                                    disabled={saving}
                                />
                            </FormField>
                        </div>

                        {location?.customerName && (
                            <div className="flex items-center gap-2 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-3 text-xs text-(--text-secondary)">
                                <Building2 size={14} className="shrink-0 text-primary" />
                                <span className="truncate">
                                    Customer: <strong className="font-medium text-(--text-primary)">{location.customerName}</strong>
                                </span>
                            </div>
                        )}
                    </DrawerBody>

                    <DrawerFooter>
                        <Button
                            type="submit"
                            loading={saving}
                            disabled={form.name.trim().length < 2}
                            className="w-full"
                        >
                            {isEditing ? 'Save changes' : 'Add location'}
                        </Button>
                        <DrawerClose asChild>
                            <Button
                                variant="outline"
                                type="button"
                                disabled={saving}
                                className="w-full"
                            >
                                Close
                            </Button>
                        </DrawerClose>
                    </DrawerFooter>
                </form>
            </DrawerContent>
        </Drawer>
    );
}
