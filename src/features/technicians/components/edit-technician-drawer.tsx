'use client';

import { useState, type ReactNode } from 'react';
import {
    Briefcase,
    Mail,
    Phone,
    Tag,
    User,
} from 'lucide-react';

import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/ui/user-avatar';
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
import { useTechniciansStore } from '@/store/technicians-store';

import {
    TECHNICIAN_DEPARTMENTS,
    TECHNICIAN_REGIONS,
    TECHNICIAN_STATUSES,
    type Technician,
    type TechnicianDepartment,
    type TechnicianRegion,
    type TechnicianStatus,
} from '../data/technicians';

type EditTechnicianDrawerProps = Readonly<{
    technician: Technician;
    trigger?: ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    onSuccess?: () => void;
}>;

const statusVariant: Record<TechnicianStatus, BadgeVariant> = {
    Available: 'success',
    'On Job': 'warning',
    'Off Duty': 'neutral',
};

export function EditTechnicianDrawer({
    technician,
    trigger,
    open: controlledOpen,
    onOpenChange: controlledOnOpenChange,
    onSuccess,
}: EditTechnicianDrawerProps) {
    const [internalOpen, setInternalOpen] = useState(false);
    const isControlled = controlledOpen !== undefined;
    const open = isControlled ? controlledOpen : internalOpen;

    const setOpen = (val: boolean) => {
        if (!isControlled) setInternalOpen(val);
        controlledOnOpenChange?.(val);
        if (val) {
            setForm({
                name: technician.name,
                role: technician.role,
                status: technician.status,
                department: technician.department ?? 'HVAC',
                region: technician.region ?? 'North Zone',
                email: technician.email ?? '',
                phone: technician.phone ?? '',
                employeeId: technician.employeeId ?? '',
                skillsText: technician.skills.join(', '),
                rating: technician.rating,
                activeJobs: technician.activeJobs,
            });
            setError(null);
        }
    };

    const update = useTechniciansStore((s) => s.update);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [form, setForm] = useState({
        name: technician.name,
        role: technician.role,
        status: technician.status,
        department: (technician.department ?? 'HVAC') as TechnicianDepartment,
        region: (technician.region ?? 'North Zone') as TechnicianRegion,
        email: technician.email ?? '',
        phone: technician.phone ?? '',
        employeeId: technician.employeeId ?? '',
        skillsText: technician.skills.join(', '),
        rating: technician.rating,
        activeJobs: technician.activeJobs,
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name.trim()) {
            setError('Technician name is required.');
            return;
        }
        if (!form.role.trim()) {
            setError('Role title is required.');
            return;
        }

        const parsedSkills = form.skillsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);

        setSaving(true);
        setError(null);
        try {
            await update(technician.id, {
                name: form.name.trim(),
                role: form.role.trim(),
                status: form.status,
                department: form.department,
                region: form.region,
                email: form.email.trim() || undefined,
                phone: form.phone.trim() || undefined,
                employeeId: form.employeeId.trim() || undefined,
                skills: parsedSkills.length > 0 ? parsedSkills : ['General Maintenance'],
                rating: form.rating,
                activeJobs: form.activeJobs,
            });

            onSuccess?.();
            toast.success(`Technician "${technician.name}" updated`);
            setOpen(false);
        } catch (err) {
            const message =
                err instanceof Error ? err.message : 'Failed to update technician';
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
                        <UserAvatar
                            name={technician.name}
                            src={technician.avatarUrl}
                            size={42}
                            className="rounded-full shadow-xs ring-2 ring-(--border-subtle) shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                            <DrawerTitle className="truncate">
                                Edit Technician
                            </DrawerTitle>
                            <DrawerDescription className="truncate">
                                Update profile and skills for {technician.name}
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
                                    Employee ID: {technician.employeeId || technician.id}
                                </span>
                                <Badge variant={statusVariant[technician.status]}>
                                    {technician.status}
                                </Badge>
                            </div>
                            <div className="mt-2 text-sm font-semibold text-(--text-primary)">
                                {technician.name}
                            </div>
                            <div className="text-xs text-(--text-secondary)">
                                {technician.role} • {technician.department ?? 'General'}
                            </div>
                        </div>

                        {error && (
                            <div className="rounded-xl border border-[color-mix(in_srgb,var(--danger)_30%,transparent)] bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] p-3 text-xs font-medium text-danger">
                                {error}
                            </div>
                        )}

                        {/* General Information */}
                        <div className="rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-4 space-y-3.5">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-(--text-secondary)">
                                General Details
                            </h4>
                            <FormField label="Full Name" required>
                                <div className="relative">
                                    <User
                                        size={15}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-(--text-secondary)"
                                    />
                                    <Input
                                        value={form.name}
                                        onChange={(e) =>
                                            setForm({ ...form, name: e.target.value })
                                        }
                                        placeholder="e.g. Arjun Mehta"
                                        className="pl-9"
                                        required
                                    />
                                </div>
                            </FormField>

                            <FormField label="Role / Title" required>
                                <div className="relative">
                                    <Briefcase
                                        size={15}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-(--text-secondary)"
                                    />
                                    <Input
                                        value={form.role}
                                        onChange={(e) =>
                                            setForm({ ...form, role: e.target.value })
                                        }
                                        placeholder="e.g. Senior HVAC Technician"
                                        className="pl-9"
                                        required
                                    />
                                </div>
                            </FormField>

                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Department" required>
                                    <Select
                                        value={form.department}
                                        onValueChange={(val: TechnicianDepartment) =>
                                            setForm({ ...form, department: val })
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {TECHNICIAN_DEPARTMENTS.map((dept) => (
                                                <SelectItem key={dept} value={dept}>
                                                    {dept}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </FormField>

                                <FormField label="Status" required>
                                    <Select
                                        value={form.status}
                                        onValueChange={(val: TechnicianStatus) =>
                                            setForm({ ...form, status: val })
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {TECHNICIAN_STATUSES.map((st) => (
                                                <SelectItem key={st} value={st}>
                                                    {st}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </FormField>
                            </div>

                            <FormField label="Region" required>
                                <Select
                                    value={form.region}
                                    onValueChange={(val: TechnicianRegion) =>
                                        setForm({ ...form, region: val })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {TECHNICIAN_REGIONS.map((reg) => (
                                            <SelectItem key={reg} value={reg}>
                                                {reg}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </FormField>
                        </div>

                        {/* Contact Information */}
                        <div className="rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-4 space-y-3.5">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-(--text-secondary)">
                                Contact & Employee Data
                            </h4>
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
                                            placeholder="tech@fieldops.com"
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

                            <FormField label="Employee ID">
                                <Input
                                    value={form.employeeId}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            employeeId: e.target.value,
                                        })
                                    }
                                    placeholder="e.g. EMP-1001"
                                />
                            </FormField>
                        </div>

                        {/* Skills & Capacity */}
                        <div className="rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-4 space-y-3.5">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-(--text-secondary)">
                                Skills & Allocation
                            </h4>
                            <FormField
                                label="Skills (comma separated)"
                                hint="e.g. HVAC, Electrical, Diagnostics"
                            >
                                <div className="relative">
                                    <Tag
                                        size={15}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-(--text-secondary)"
                                    />
                                    <Input
                                        value={form.skillsText}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                skillsText: e.target.value,
                                            })
                                        }
                                        placeholder="HVAC, Electrical, Refrigeration"
                                        className="pl-9"
                                    />
                                </div>
                            </FormField>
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
