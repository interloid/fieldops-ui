'use client';

import { useEffect, useState, type ReactNode } from 'react';
import {
    Clock,
    MapPin,
    User,
    Wrench,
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
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/toast';
import { priorityVariant, statusVariant } from '../lib/badges';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import { useTechniciansStore } from '@/store/technicians-store';
import { AttachmentsManager } from '@/features/shared/attachments';

import {
    SERVICE_TYPES,
    WORK_ORDER_PRIORITIES,
    WORK_ORDER_STATUSES,
    type ServiceType,
    type WorkOrder,
    type WorkOrderPriority,
    type WorkOrderStatus,
} from '../data/work-orders';

type EditWorkOrderDrawerProps = Readonly<{
    workOrder: WorkOrder;
    trigger?: ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    onSuccess?: () => void;
}>;

export function EditWorkOrderDrawer({
    workOrder,
    trigger,
    open: controlledOpen,
    onOpenChange: controlledOnOpenChange,
    onSuccess,
}: EditWorkOrderDrawerProps) {
    const [internalOpen, setInternalOpen] = useState(false);
    const isControlled = controlledOpen !== undefined;
    const open = isControlled ? controlledOpen : internalOpen;

    const technicians = useTechniciansStore((s) => s.items);
    const fetchTechnicians = useTechniciansStore((s) => s.fetch);
    const techniciansLoading = useTechniciansStore((s) => s.loading);
    const update = useWorkOrdersStore((s) => s.update);

    useEffect(() => {
        if (open) {
            fetchTechnicians();
        }
    }, [open, fetchTechnicians]);

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [form, setForm] = useState({
        customer: workOrder.customer,
        customerId: workOrder.customerId,
        serviceType: workOrder.serviceType ?? 'Repair',
        priority: workOrder.priority,
        status: workOrder.status,
        technician: workOrder.technician,
        technicianId: workOrder.technicianId ?? workOrder.technicianDetails?.id ?? '',
        location: workOrder.location ?? '',
        contactName: workOrder.contactName ?? '',
        contactPhone: workOrder.contactPhone ?? '',
        contactEmail: workOrder.contactEmail ?? '',
        due: workOrder.due ? workOrder.due.slice(0, 10) : '',
        scheduledDate: workOrder.scheduledDate ? workOrder.scheduledDate.slice(0, 10) : '',
        estimatedHours: workOrder.estimatedHours ?? 2,
        description: workOrder.description ?? '',
    });

    const setOpen = (val: boolean) => {
        if (!isControlled) setInternalOpen(val);
        controlledOnOpenChange?.(val);
        if (val) {
            const matchedTech = technicians.find(
                (t) => t.id === workOrder.technicianId || t.name === workOrder.technician,
            );
            setForm({
                customer: workOrder.customer,
                customerId: workOrder.customerId,
                serviceType: workOrder.serviceType ?? 'Repair',
                priority: workOrder.priority,
                status: workOrder.status,
                technician: workOrder.technician || matchedTech?.name || '',
                technicianId: workOrder.technicianId ?? workOrder.technicianDetails?.id ?? matchedTech?.id ?? '',
                location: workOrder.location ?? '',
                contactName: workOrder.contactName ?? '',
                contactPhone: workOrder.contactPhone ?? '',
                contactEmail: workOrder.contactEmail ?? '',
                due: workOrder.due ? workOrder.due.slice(0, 10) : '',
                scheduledDate: workOrder.scheduledDate ? workOrder.scheduledDate.slice(0, 10) : '',
                estimatedHours: workOrder.estimatedHours ?? 2,
                description: workOrder.description ?? '',
            });
            setError(null);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.customer.trim()) {
            setError('Customer is required.');
            return;
        }
        if (!form.technicianId && !form.technician.trim()) {
            setError('Technician assignment is required.');
            return;
        }
        if (!form.location.trim()) {
            setError('Service location is required.');
            return;
        }

        setSaving(true);
        setError(null);
        try {
            await update(workOrder.id, {
                customer: form.customer.trim(),
                customerId: form.customerId,
                serviceType: form.serviceType,
                priority: form.priority,
                status: form.status,
                technician: form.technician.trim(),
                technicianId: form.technicianId || undefined,
                location: form.location.trim(),
                contactName: form.contactName.trim() || undefined,
                contactPhone: form.contactPhone.trim() || undefined,
                contactEmail: form.contactEmail.trim() || undefined,
                due: form.due || new Date().toISOString().slice(0, 10),
                scheduledDate: form.scheduledDate || undefined,
                estimatedHours: Number(form.estimatedHours) || 0,
                description: form.description.trim() || undefined,
            });

            onSuccess?.();
            toast.success(`Work order ${workOrder.workOrderNo || workOrder.id} updated`);
            setOpen(false);
        } catch (err) {
            const message =
                err instanceof Error ? err.message : 'Failed to update work order';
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
                            <Wrench size={20} />
                        </div>
                        <div className="min-w-0 flex-1">
                            <DrawerTitle className="truncate">
                                Edit Work Order
                            </DrawerTitle>
                            <DrawerDescription className="truncate">
                                #{workOrder.workOrderNo} • {workOrder.customer}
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
                                <span className="font-mono text-xs font-semibold text-(--text-primary)">
                                    WO #{workOrder.workOrderNo}
                                </span>
                                <div className="flex items-center gap-1.5">
                                    <Badge variant={priorityVariant[workOrder.priority]}>
                                        {workOrder.priority}
                                    </Badge>
                                    <Badge variant={statusVariant[workOrder.status]}>
                                        {workOrder.status}
                                    </Badge>
                                </div>
                            </div>
                            <div className="mt-2 text-sm font-semibold text-(--text-primary)">
                                {workOrder.customer}
                            </div>
                            <div className="text-xs text-(--text-secondary)">
                                Assigned to {workOrder.technician || 'Unassigned'}
                            </div>
                        </div>

                        {error && (
                            <div className="rounded-xl border border-[color-mix(in_srgb,var(--danger)_30%,transparent)] bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] p-3 text-xs font-medium text-danger">
                                {error}
                            </div>
                        )}

                        {/* Service Details */}
                        <div className="rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-4 space-y-3.5">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-(--text-secondary)">
                                Service Details
                            </h4>

                            <FormField label="Customer" required>
                                <Input
                                    value={form.customer}
                                    onChange={(e) =>
                                        setForm({ ...form, customer: e.target.value })
                                    }
                                    placeholder="Customer company name"
                                    required
                                />
                            </FormField>

                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Service Type" required>
                                    <Select
                                        value={form.serviceType}
                                        onValueChange={(val: ServiceType) =>
                                            setForm({ ...form, serviceType: val })
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {SERVICE_TYPES.map((st) => (
                                                <SelectItem key={st} value={st}>
                                                    {st}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </FormField>

                                <FormField label="Priority" required>
                                    <Select
                                        value={form.priority}
                                        onValueChange={(val: WorkOrderPriority) =>
                                            setForm({ ...form, priority: val })
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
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

                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Status" required>
                                    <Select
                                        value={form.status}
                                        onValueChange={(val: WorkOrderStatus) =>
                                            setForm({ ...form, status: val })
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {WORK_ORDER_STATUSES.map((st) => (
                                                <SelectItem key={st} value={st}>
                                                    {st}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </FormField>

                                <FormField label="Estimated Hours">
                                    <div className="relative">
                                        <Clock
                                            size={15}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-(--text-secondary)"
                                        />
                                        <Input
                                            type="number"
                                            min={0}
                                            step={0.5}
                                            value={form.estimatedHours}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    estimatedHours: Number(e.target.value),
                                                })
                                            }
                                            className="pl-9"
                                        />
                                    </div>
                                </FormField>
                            </div>

                            <FormField label="Assigned Technician" required>
                                <Select
                                    value={form.technicianId || ''}
                                    onValueChange={(val) => {
                                        const selected = technicians.find((t) => t.id === val);
                                        setForm({
                                            ...form,
                                            technicianId: val,
                                            technician: selected?.name ?? '',
                                        });
                                    }}
                                >
                                    <SelectTrigger className="w-full">
                                        <div className="flex items-center gap-2">
                                            <User size={15} className="text-(--text-secondary) shrink-0" />
                                            <SelectValue placeholder={techniciansLoading ? "Loading technicians..." : "Select technician"}>
                                                {form.technician || (techniciansLoading ? 'Loading technicians...' : 'Select technician')}
                                            </SelectValue>
                                        </div>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {technicians.map((t) => (
                                            <SelectItem key={t.id} value={t.id}>
                                                <div className="flex items-center justify-between gap-3 w-full">
                                                    <span>{t.name}</span>
                                                    <span className="text-xs text-(--text-muted)">
                                                        {t.role} • {t.status}
                                                    </span>
                                                </div>
                                            </SelectItem>
                                        ))}
                                        {form.technicianId && !technicians.some((t) => t.id === form.technicianId) && (
                                            <SelectItem value={form.technicianId}>
                                                {form.technician || 'Current Technician'}
                                            </SelectItem>
                                        )}
                                    </SelectContent>
                                </Select>
                            </FormField>
                        </div>

                        {/* Location & Contact */}
                        <div className="rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-4 space-y-3.5">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-(--text-secondary)">
                                Site & Contact
                            </h4>

                            <FormField label="Service Location" required>
                                <div className="relative">
                                    <MapPin
                                        size={15}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-(--text-secondary)"
                                    />
                                    <Input
                                        value={form.location}
                                        onChange={(e) =>
                                            setForm({ ...form, location: e.target.value })
                                        }
                                        placeholder="Address or facility name"
                                        className="pl-9"
                                        required
                                    />
                                </div>
                            </FormField>

                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Contact Name">
                                    <Input
                                        value={form.contactName}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                contactName: e.target.value,
                                            })
                                        }
                                        placeholder="On-site contact"
                                    />
                                </FormField>
                                <FormField label="Contact Phone">
                                    <Input
                                        value={form.contactPhone}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                contactPhone: e.target.value,
                                            })
                                        }
                                        placeholder="+1 (555) 000-0000"
                                    />
                                </FormField>
                            </div>
                        </div>

                        {/* Schedule & Notes */}
                        <div className="rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-4 space-y-3.5">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-(--text-secondary)">
                                Schedule & Description
                            </h4>

                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Due Date" required>
                                    <Input
                                        type="date"
                                        value={form.due}
                                        onChange={(e) =>
                                            setForm({ ...form, due: e.target.value })
                                        }
                                        required
                                    />
                                </FormField>
                                <FormField label="Scheduled Date">
                                    <Input
                                        type="date"
                                        value={form.scheduledDate}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                scheduledDate: e.target.value,
                                            })
                                        }
                                    />
                                </FormField>
                            </div>

                            <FormField label="Scope & Instructions">
                                <Textarea
                                    rows={3}
                                    value={form.description}
                                    onChange={(e) =>
                                        setForm({ ...form, description: e.target.value })
                                    }
                                    placeholder="Work instructions, symptoms, or special access info..."
                                />
                            </FormField>
                        </div>

                        {/* Attachments */}
                        <div className="rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-4">
                            <AttachmentsManager
                                entityType="work_order"
                                entityId={workOrder.id}
                                title="Attachments & Documents"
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
