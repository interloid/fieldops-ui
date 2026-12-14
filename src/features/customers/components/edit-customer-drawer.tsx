'use client';

import { useState, type ReactNode } from 'react';
import {
    Building2,
    Mail,
    Phone,
    User,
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
import { toast } from '@/components/ui/toast';
import { useCustomersStore } from '@/store/customers-store';

import {
    CONTRACT_TYPES,
    CUSTOMER_STATUSES,
    INDUSTRIES,
    type ContractType,
    type Customer,
    type CustomerStatus,
    type Industry,
} from '../data/customers';

type EditCustomerDrawerProps = Readonly<{
    customer: Customer;
    trigger?: ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    onSuccess?: () => void;
}>;

const statusVariant: Record<CustomerStatus, BadgeVariant> = {
    Active: 'success',
    Prospect: 'warning',
    Inactive: 'neutral',
};

export function EditCustomerDrawer({
    customer,
    trigger,
    open: controlledOpen,
    onOpenChange: controlledOnOpenChange,
    onSuccess,
}: EditCustomerDrawerProps) {
    const [internalOpen, setInternalOpen] = useState(false);
    const isControlled = controlledOpen !== undefined;
    const open = isControlled ? controlledOpen : internalOpen;

    const setOpen = (val: boolean) => {
        if (!isControlled) setInternalOpen(val);
        controlledOnOpenChange?.(val);
        if (val) {
            setForm({
                name: customer.name,
                industry: customer.industry,
                status: customer.status,
                contractType: customer.contractType,
                contactName: customer.contactName,
                email: customer.email,
                phone: customer.phone,
                city: customer.city ?? '',
                address: customer.address ?? '',
            });
            setError(null);
        }
    };

    const update = useCustomersStore((s) => s.update);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [form, setForm] = useState({
        name: customer.name,
        industry: customer.industry,
        status: customer.status,
        contractType: customer.contractType,
        contactName: customer.contactName,
        email: customer.email,
        phone: customer.phone,
        city: customer.city ?? '',
        address: customer.address ?? '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name.trim()) {
            setError('Company name is required.');
            return;
        }
        if (!form.contactName.trim()) {
            setError('Primary contact name is required.');
            return;
        }
        if (!form.email.trim()) {
            setError('Contact email is required.');
            return;
        }

        setSaving(true);
        setError(null);
        try {
            await update(customer.id, {
                name: form.name.trim(),
                industry: form.industry,
                status: form.status,
                contractType: form.contractType,
                contactName: form.contactName.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
                city: form.city.trim() || undefined,
                address: form.address.trim() || undefined,
            });

            onSuccess?.();
            toast.success(`Customer "${customer.name}" updated`);
            setOpen(false);
        } catch (err) {
            const message =
                err instanceof Error ? err.message : 'Failed to update customer';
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
                            <Building2 size={20} />
                        </div>
                        <div className="min-w-0 flex-1">
                            <DrawerTitle className="truncate">
                                Edit Customer
                            </DrawerTitle>
                            <DrawerDescription className="truncate">
                                Update profile for {customer.name}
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
                                    Current Account
                                </span>
                                <Badge variant={statusVariant[customer.status]}>
                                    {customer.status}
                                </Badge>
                            </div>
                            <div className="mt-2 text-sm font-semibold text-(--text-primary)">
                                {customer.name}
                            </div>
                            <div className="text-xs text-(--text-secondary)">
                                {customer.industry} • {customer.contractType} Contract
                            </div>
                        </div>

                        {error && (
                            <div className="rounded-xl border border-[color-mix(in_srgb,var(--danger)_30%,transparent)] bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] p-3 text-xs font-medium text-danger">
                                {error}
                            </div>
                        )}

                        {/* Company Details */}
                        <div className="rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-4 space-y-3.5">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-(--text-secondary)">
                                Organization Details
                            </h4>
                            <FormField label="Company Name" required>
                                <Input
                                    value={form.name}
                                    onChange={(e) =>
                                        setForm({ ...form, name: e.target.value })
                                    }
                                    placeholder="e.g. Acme Corp"
                                    required
                                />
                            </FormField>

                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Industry" required>
                                    <Select
                                        value={form.industry}
                                        onValueChange={(val: Industry) =>
                                            setForm({ ...form, industry: val })
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {INDUSTRIES.map((ind) => (
                                                <SelectItem key={ind} value={ind}>
                                                    {ind}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </FormField>

                                <FormField label="Status" required>
                                    <Select
                                        value={form.status}
                                        onValueChange={(val: CustomerStatus) =>
                                            setForm({ ...form, status: val })
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {CUSTOMER_STATUSES.map((st) => (
                                                <SelectItem key={st} value={st}>
                                                    {st}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </FormField>
                            </div>

                            <FormField label="Contract Tier" required>
                                <Select
                                    value={form.contractType}
                                    onValueChange={(val: ContractType) =>
                                        setForm({ ...form, contractType: val })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {CONTRACT_TYPES.map((ct) => (
                                            <SelectItem key={ct} value={ct}>
                                                {ct}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </FormField>
                        </div>

                        {/* Primary Contact */}
                        <div className="rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-4 space-y-3.5">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-(--text-secondary)">
                                Primary Contact
                            </h4>
                            <FormField label="Contact Person" required>
                                <div className="relative">
                                    <User
                                        size={15}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-(--text-secondary)"
                                    />
                                    <Input
                                        value={form.contactName}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                contactName: e.target.value,
                                            })
                                        }
                                        placeholder="Full name"
                                        className="pl-9"
                                        required
                                    />
                                </div>
                            </FormField>

                            <FormField label="Email" required>
                                <div className="relative">
                                    <Mail
                                        size={15}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-(--text-secondary)"
                                    />
                                    <Input
                                        type="email"
                                        value={form.email}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                email: e.target.value,
                                            })
                                        }
                                        placeholder="name@company.com"
                                        className="pl-9"
                                        required
                                    />
                                </div>
                            </FormField>

                            <FormField label="Phone Number" required>
                                <div className="relative">
                                    <Phone
                                        size={15}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-(--text-secondary)"
                                    />
                                    <Input
                                        type="tel"
                                        value={form.phone}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                phone: e.target.value,
                                            })
                                        }
                                        placeholder="+1 (555) 000-0000"
                                        className="pl-9"
                                        required
                                    />
                                </div>
                            </FormField>
                        </div>

                        {/* Location */}
                        <div className="rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-4 space-y-3.5">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-(--text-secondary)">
                                Location & Address
                            </h4>
                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="City">
                                    <Input
                                        value={form.city}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                city: e.target.value,
                                            })
                                        }
                                        placeholder="City"
                                    />
                                </FormField>
                                <FormField label="Address">
                                    <Input
                                        value={form.address}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                address: e.target.value,
                                            })
                                        }
                                        placeholder="Street address"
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
