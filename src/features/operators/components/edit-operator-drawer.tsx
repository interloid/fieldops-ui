'use client';

import { useState, type ReactNode } from 'react';
import {
    Briefcase,
    Building2,
    Check,
    Mail,
    MapPin,
    Phone,
    User,
    Users2,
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
import { cn } from '@/lib/cn';
import { useOperatorsStore } from '@/store/operators-store';

import {
    CATEGORY_LABELS,
    OPERATOR_STATUSES,
    SERVICE_CATEGORIES,
    type Operator,
    type OperatorStatus,
    type ServiceCategory,
} from '../data/operators';

type EditOperatorDrawerProps = Readonly<{
    operator: Operator;
    trigger?: ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    onSuccess?: () => void;
}>;

export function EditOperatorDrawer({
    operator,
    trigger,
    open: controlledOpen,
    onOpenChange: controlledOnOpenChange,
    onSuccess,
}: EditOperatorDrawerProps) {
    const [internalOpen, setInternalOpen] = useState(false);
    const isControlled = controlledOpen !== undefined;
    const open = isControlled ? controlledOpen : internalOpen;

    const update = useOperatorsStore((s) => s.update);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [form, setForm] = useState({
        name: operator.name,
        categories: (operator.categories as ServiceCategory[]) ?? ['general'],
        status: operator.status,
        contactName: operator.contactName ?? '',
        email: operator.email ?? '',
        phone: operator.phone ?? '',
        region: operator.region ?? '',
    });

    const setOpen = (val: boolean) => {
        if (!isControlled) setInternalOpen(val);
        controlledOnOpenChange?.(val);
        if (val) {
            setForm({
                name: operator.name,
                categories: (operator.categories as ServiceCategory[]) ?? ['general'],
                status: operator.status,
                contactName: operator.contactName ?? '',
                email: operator.email ?? '',
                phone: operator.phone ?? '',
                region: operator.region ?? '',
            });
            setError(null);
        }
    };

    const toggleCategory = (cat: ServiceCategory) => {
        setForm((prev) => {
            const has = prev.categories.includes(cat);
            if (has && prev.categories.length === 1) return prev; // keep at least 1
            const next = has
                ? prev.categories.filter((c) => c !== cat)
                : [...prev.categories, cat];
            return { ...prev, categories: next };
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name.trim()) {
            setError('Operator name is required.');
            return;
        }
        if (form.categories.length === 0) {
            setError('Please pick at least one service category.');
            return;
        }

        setSaving(true);
        setError(null);
        try {
            await update(operator.id, {
                name: form.name.trim(),
                categories: form.categories,
                status: form.status,
                contactName: form.contactName.trim() || undefined,
                email: form.email.trim() || undefined,
                phone: form.phone.trim() || undefined,
                region: form.region.trim() || undefined,
            });

            onSuccess?.();
            setOpen(false);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : 'Failed to update operator',
            );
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
                            <Users2 size={20} />
                        </div>
                        <div className="min-w-0 flex-1">
                            <DrawerTitle className="truncate">
                                Edit Operator
                            </DrawerTitle>
                            <DrawerDescription className="truncate">
                                Update partner details for {operator.name}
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
                                    Rating: {operator.rating.toFixed(1)} ★
                                </span>
                                <Badge
                                    variant={
                                        operator.status === 'Active'
                                            ? 'success'
                                            : 'neutral'
                                    }
                                >
                                    {operator.status}
                                </Badge>
                            </div>
                            <div className="mt-2 text-sm font-semibold text-(--text-primary)">
                                {operator.name}
                            </div>
                            <div className="text-xs text-(--text-secondary)">
                                Region: {operator.region || 'All regions'}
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
                                Operator Company
                            </h4>

                            <FormField label="Company Name" required>
                                <Input
                                    value={form.name}
                                    onChange={(e) =>
                                        setForm({ ...form, name: e.target.value })
                                    }
                                    placeholder="e.g. Metro Cooling Partners"
                                    required
                                />
                            </FormField>

                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Status" required>
                                    <Select
                                        value={form.status}
                                        onValueChange={(val: OperatorStatus) =>
                                            setForm({ ...form, status: val })
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {OPERATOR_STATUSES.map((st) => (
                                                <SelectItem key={st} value={st}>
                                                    {st}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </FormField>

                                <FormField label="Coverage Region">
                                    <Input
                                        value={form.region}
                                        onChange={(e) =>
                                            setForm({ ...form, region: e.target.value })
                                        }
                                        placeholder="e.g. North Metro"
                                    />
                                </FormField>
                            </div>

                            {/* Service Categories chips */}
                            <div className="space-y-2">
                                <label className="text-xs font-medium text-(--text-primary)">
                                    Service Categories (pick at least one)
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {SERVICE_CATEGORIES.map((cat) => {
                                        const selected = form.categories.includes(cat);
                                        return (
                                            <button
                                                key={cat}
                                                type="button"
                                                onClick={() => toggleCategory(cat)}
                                                className={cn(
                                                    'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors border',
                                                    selected
                                                        ? 'bg-primary text-white border-transparent'
                                                        : 'bg-surface text-(--text-secondary) border-(--border-subtle) hover:border-(--border)',
                                                )}
                                            >
                                                {selected && <Check size={12} />}
                                                {CATEGORY_LABELS[cat] ?? cat}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Contact details */}
                        <div className="rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-4 space-y-3.5">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-(--text-secondary)">
                                Primary Contact
                            </h4>

                            <FormField label="Contact Person">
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
                                        placeholder="Name of account lead"
                                        className="pl-9"
                                    />
                                </div>
                            </FormField>

                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Email">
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
                                            placeholder="dispatch@operator.com"
                                            className="pl-9"
                                        />
                                    </div>
                                </FormField>

                                <FormField label="Phone">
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
                                        />
                                    </div>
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
