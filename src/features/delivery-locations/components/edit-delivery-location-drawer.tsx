'use client';

import { useState, type ReactNode } from 'react';
import { Building2, Navigation, Phone, User } from 'lucide-react';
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
import { toast } from '@/components/ui/toast';
import { useCustomersStore } from '@/store/customers-store';

export type EditableDeliveryPoint = {
    id: string;
    name: string;
    contactName?: string | null;
    contactPhone?: string | null;
    instructions?: string | null;
};

type EditDeliveryLocationDrawerProps = Readonly<{
    customerId?: string;
    locationId?: string;
    locationName?: string;
    customerName?: string;
    deliveryPoint?: EditableDeliveryPoint;
    trigger?: ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    onSuccess?: () => void;
}>;

export function EditDeliveryLocationDrawer({
    customerId: initialCustomerId,
    locationId: initialLocationId,
    locationName: initialLocationName,
    customerName: initialCustomerName,
    deliveryPoint,
    trigger,
    open: controlledOpen,
    onOpenChange: controlledOnOpenChange,
    onSuccess,
}: EditDeliveryLocationDrawerProps) {
    const isEditing = Boolean(deliveryPoint?.id);
    const [internalOpen, setInternalOpen] = useState(false);
    const isControlled = controlledOpen !== undefined;
    const open = isControlled ? controlledOpen : internalOpen;

    const customers = useCustomersStore((s) => s.items);
    const addDeliveryPoint = useCustomersStore((s) => s.addDeliveryPoint);
    const updateDeliveryPoint = useCustomersStore((s) => s.updateDeliveryPoint);

    const [selectedCustomerId, setSelectedCustomerId] = useState(initialCustomerId ?? '');
    const [selectedLocationId, setSelectedLocationId] = useState(initialLocationId ?? '');

    const setOpen = (val: boolean) => {
        if (!isControlled) setInternalOpen(val);
        controlledOnOpenChange?.(val);
        if (val) {
            setSelectedCustomerId(initialCustomerId ?? (customers[0]?.id ?? ''));
            setSelectedLocationId(initialLocationId ?? '');
            setForm({
                name: deliveryPoint?.name ?? '',
                contactName: deliveryPoint?.contactName ?? '',
                contactPhone: deliveryPoint?.contactPhone ?? '',
                instructions: deliveryPoint?.instructions ?? '',
            });
            setError(null);
        }
    };

    const currentCustomer = customers.find(
        (c) => c.id === (initialCustomerId || selectedCustomerId),
    );
    const availableLocations = currentCustomer?.locations ?? [];
    const currentLocation = availableLocations.find(
        (l) => l.id === (initialLocationId || selectedLocationId),
    );

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [form, setForm] = useState({
        name: deliveryPoint?.name ?? '',
        contactName: deliveryPoint?.contactName ?? '',
        contactPhone: deliveryPoint?.contactPhone ?? '',
        instructions: deliveryPoint?.instructions ?? '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const targetCustomerId = initialCustomerId || selectedCustomerId;
        const targetLocationId = initialLocationId || selectedLocationId;

        if (!targetCustomerId) {
            setError('Please select a customer.');
            return;
        }
        if (!targetLocationId) {
            setError('Please select a site / location.');
            return;
        }
        if (form.name.trim().length < 2) {
            setError('Delivery point name must be at least 2 characters.');
            return;
        }

        setSaving(true);
        setError(null);
        try {
            if (isEditing && deliveryPoint) {
                await updateDeliveryPoint(
                    targetCustomerId,
                    targetLocationId,
                    deliveryPoint.id,
                    {
                        name: form.name.trim(),
                        contactName: form.contactName.trim() || undefined,
                        contactPhone: form.contactPhone.trim() || undefined,
                        instructions: form.instructions.trim() || undefined,
                    },
                );
            } else {
                await addDeliveryPoint(targetCustomerId, targetLocationId, form.name.trim());
                if (form.contactName.trim() || form.contactPhone.trim() || form.instructions.trim()) {
                    const refreshed = useCustomersStore.getState().items.find(c => c.id === targetCustomerId);
                    const loc = refreshed?.locations?.find(l => l.id === targetLocationId);
                    const newDp = loc?.deliveryPoints.find(dp => dp.name === form.name.trim());
                    if (newDp) {
                        await updateDeliveryPoint(targetCustomerId, targetLocationId, newDp.id, {
                            contactName: form.contactName.trim() || undefined,
                            contactPhone: form.contactPhone.trim() || undefined,
                            instructions: form.instructions.trim() || undefined,
                        });
                    }
                }
            }

            onSuccess?.();
            toast.success(isEditing ? `Delivery point "${form.name.trim()}" updated` : `Delivery point "${form.name.trim()}" added`);
            setOpen(false);
        } catch (err) {
            const msg = (err as Error).message || 'Failed to save delivery point.';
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
                                <Navigation size={16} />
                            </span>
                            <div className="min-w-0">
                                <DrawerTitle>
                                    {isEditing ? 'Edit Delivery Point' : 'New Delivery Point'}
                                </DrawerTitle>
                                <DrawerDescription>
                                    Set bay names, access details, instructions, or receiving contacts.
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
                            {!initialCustomerId && (
                                <FormField label="Customer / Organization" required>
                                    <select
                                        value={selectedCustomerId}
                                        onChange={(e) => {
                                            setSelectedCustomerId(e.target.value);
                                            const cust = customers.find(c => c.id === e.target.value);
                                            setSelectedLocationId(cust?.locations?.[0]?.id ?? '');
                                        }}
                                        className="h-10 w-full rounded-lg border border-(--border) bg-surface px-3 text-sm text-(--text-primary) outline-none focus:border-primary focus:ring-2 focus:ring-(--primary-soft)"
                                        disabled={saving}
                                        required
                                    >
                                        <option value="" disabled>Select a customer...</option>
                                        {customers.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.name} ({c.city ?? c.industry})
                                            </option>
                                        ))}
                                    </select>
                                </FormField>
                            )}

                            {!initialLocationId && (
                                <FormField label="Site / Facility Location" required>
                                    <select
                                        value={selectedLocationId}
                                        onChange={(e) => setSelectedLocationId(e.target.value)}
                                        className="h-10 w-full rounded-lg border border-(--border) bg-surface px-3 text-sm text-(--text-primary) outline-none focus:border-primary focus:ring-2 focus:ring-(--primary-soft)"
                                        disabled={saving || availableLocations.length === 0}
                                        required
                                    >
                                        <option value="" disabled>
                                            {availableLocations.length === 0
                                                ? 'No locations for this customer'
                                                : 'Select a site / facility...'}
                                        </option>
                                        {availableLocations.map((l) => (
                                            <option key={l.id} value={l.id}>
                                                {l.name} — {l.city}
                                            </option>
                                        ))}
                                    </select>
                                </FormField>
                            )}

                            <FormField label="Delivery Point Name" required>
                                <Input
                                    value={form.name}
                                    onChange={(e) =>
                                        setForm({ ...form, name: e.target.value })
                                    }
                                    placeholder="e.g. Loading Dock B, Rear Entrance, Gate 2"
                                    disabled={saving}
                                    required
                                />
                            </FormField>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <FormField label="Receiving Contact Person">
                                    <div className="relative">
                                        <Input
                                            value={form.contactName}
                                            onChange={(e) =>
                                                setForm({ ...form, contactName: e.target.value })
                                            }
                                            placeholder="e.g. Alex Morgan"
                                            disabled={saving}
                                            className="pl-9"
                                        />
                                        <User
                                            size={15}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-(--text-secondary) pointer-events-none"
                                        />
                                    </div>
                                </FormField>

                                <FormField label="Receiving Phone">
                                    <div className="relative">
                                        <Input
                                            value={form.contactPhone}
                                            onChange={(e) =>
                                                setForm({ ...form, contactPhone: e.target.value })
                                            }
                                            placeholder="e.g. +1 (555) 234-5678"
                                            disabled={saving}
                                            className="pl-9"
                                        />
                                        <Phone
                                            size={15}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-(--text-secondary) pointer-events-none"
                                        />
                                    </div>
                                </FormField>
                            </div>

                            <FormField label="Instructions & Access Details">
                                <Input
                                    value={form.instructions}
                                    onChange={(e) =>
                                        setForm({ ...form, instructions: e.target.value })
                                    }
                                    placeholder="e.g. Ring bell at Dock 2, Gate code #4821, Operating hours 7am - 4pm"
                                    disabled={saving}
                                />
                            </FormField>
                        </div>

                        {(initialLocationName || currentLocation?.name) && (
                            <div className="flex items-center gap-2 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-3 text-xs text-(--text-secondary)">
                                <Building2 size={14} className="shrink-0 text-primary" />
                                <span className="truncate">
                                    Parent Site: <strong className="font-medium text-(--text-primary)">{initialLocationName ?? currentLocation?.name}</strong>
                                    {(initialCustomerName || currentCustomer?.name) && (
                                        <span className="text-(--text-muted)"> ({initialCustomerName ?? currentCustomer?.name})</span>
                                    )}
                                </span>
                            </div>
                        )}
                    </DrawerBody>

                    <DrawerFooter>
                        <Button
                            type="submit"
                            loading={saving}
                            disabled={form.name.trim().length < 2 || (!initialLocationId && !selectedLocationId)}
                            className="w-full"
                        >
                            {isEditing ? 'Save changes' : 'Add delivery point'}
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
