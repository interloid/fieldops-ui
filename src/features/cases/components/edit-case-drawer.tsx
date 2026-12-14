'use client';

import { useState, type ReactNode } from 'react';
import { Briefcase, Building2, MapPin } from 'lucide-react';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/components/ui/toast';
import { useCasesStore } from '@/store/cases-store';
import {
    SERVICE_TYPES,
    WORK_ORDER_PRIORITIES,
} from '@/features/work-orders/data/work-orders';
import { priorityVariant } from '@/features/work-orders/lib/badges';
import type { ServiceCase } from '../data/cases';

type EditCaseDrawerProps = Readonly<{
    caseItem: ServiceCase;
    trigger?: ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    onSuccess?: (updated: ServiceCase) => void;
}>;

export function EditCaseDrawer({
    caseItem,
    trigger,
    open: controlledOpen,
    onOpenChange: controlledOnOpenChange,
    onSuccess,
}: EditCaseDrawerProps) {
    const [internalOpen, setInternalOpen] = useState(false);
    const isControlled = controlledOpen !== undefined;
    const open = isControlled ? controlledOpen : internalOpen;

    const setOpen = (val: boolean) => {
        if (!isControlled) setInternalOpen(val);
        controlledOnOpenChange?.(val);
        if (val) {
            setForm({
                subject: caseItem.subject,
                description: caseItem.description,
                serviceType: caseItem.serviceType,
                priority: caseItem.priority,
                location: caseItem.location,
            });
            setError(null);
        }
    };

    const updateCase = useCasesStore((s) => s.update);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [form, setForm] = useState({
        subject: caseItem.subject,
        description: caseItem.description,
        serviceType: caseItem.serviceType,
        priority: caseItem.priority,
        location: caseItem.location,
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.subject.trim()) {
            setError('Subject is required.');
            return;
        }

        setSaving(true);
        setError(null);
        try {
            const updated = await updateCase(caseItem.id, {
                subject: form.subject.trim(),
                description: form.description.trim(),
                serviceType: form.serviceType,
                priority: form.priority,
                location: form.location.trim(),
            });

            onSuccess?.(updated);
            toast.success(`Case #${caseItem.caseNo} updated`);
            setOpen(false);
        } catch (err) {
            const msg = (err as Error).message || 'Failed to update case.';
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
                                <Briefcase size={16} />
                            </span>
                            <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                    <DrawerTitle>Case #{caseItem.caseNo}</DrawerTitle>
                                    <Badge variant={priorityVariant[caseItem.priority]}>
                                        {caseItem.priority}
                                    </Badge>
                                </div>
                                <DrawerDescription>
                                    Update service request information, priority, and location.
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
                            <FormField label="Subject / Issue Title" required>
                                <Input
                                    value={form.subject}
                                    onChange={(e) =>
                                        setForm({ ...form, subject: e.target.value })
                                    }
                                    placeholder="Brief summary of issue"
                                    disabled={saving}
                                    required
                                />
                            </FormField>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <FormField label="Service Type" required>
                                    <Select
                                        value={form.serviceType}
                                        onValueChange={(val) =>
                                            setForm({ ...form, serviceType: val as typeof form.serviceType })
                                        }
                                        disabled={saving}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {SERVICE_TYPES.map((t) => (
                                                <SelectItem key={t} value={t}>
                                                    {t}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </FormField>

                                <FormField label="Priority" required>
                                    <Select
                                        value={form.priority}
                                        onValueChange={(val) =>
                                            setForm({ ...form, priority: val as typeof form.priority })
                                        }
                                        disabled={saving}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select priority" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {WORK_ORDER_PRIORITIES.map((p) => (
                                                <SelectItem key={p} value={p}>
                                                    {p}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </FormField>
                            </div>

                            <FormField label="Location / Facility" required>
                                <div className="relative">
                                    <Input
                                        value={form.location}
                                        onChange={(e) =>
                                            setForm({ ...form, location: e.target.value })
                                        }
                                        placeholder="Site name or address"
                                        disabled={saving}
                                        required
                                        className="pl-9"
                                    />
                                    <MapPin
                                        size={15}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-(--text-secondary) pointer-events-none"
                                    />
                                </div>
                            </FormField>

                            <FormField label="Detailed Description">
                                <Textarea
                                    value={form.description}
                                    onChange={(e) =>
                                        setForm({ ...form, description: e.target.value })
                                    }
                                    placeholder="Provide any relevant context, access instructions, or symptoms..."
                                    rows={4}
                                    disabled={saving}
                                />
                            </FormField>
                        </div>

                        {caseItem.customerName && (
                            <div className="flex items-center gap-2 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-3 text-xs text-(--text-secondary)">
                                <Building2 size={14} className="shrink-0 text-primary" />
                                <span className="truncate">
                                    Account: <strong className="font-medium text-(--text-primary)">{caseItem.customerName}</strong>
                                </span>
                            </div>
                        )}
                    </DrawerBody>

                    <DrawerFooter>
                        <Button
                            type="submit"
                            loading={saving}
                            disabled={!form.subject.trim()}
                            className="w-full"
                        >
                            Save changes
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
