'use client';

import { useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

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
import { FormField, FormSelect } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/toast';
import { useAuthStore } from '@/store/auth-store';
import { useOrgUsersStore } from '@/store/org-users-store';
import { useOrgVerificationStore } from '@/store/org-verification-store';
import type { OrgUser } from '@/services/org-users.service';

const editSchema = z.object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    phone: z.string().optional(),
    role: z.string().optional(),
    isOrgAdmin: z.string().optional(),
    isActive: z.string().optional(),
    organizationId: z.string().optional(),
});

type EditFormValues = z.infer<typeof editSchema>;

const ROLE_OPTIONS = [
    { value: 'Admin', label: 'Admin' },
    { value: 'Manager', label: 'Manager' },
    { value: 'Dispatcher', label: 'Dispatcher' },
    { value: 'Technician', label: 'Technician' },
    { value: 'Customer', label: 'Customer' },
];

const ADMIN_OPTIONS = [
    { value: 'no', label: 'Member' },
    { value: 'yes', label: 'Org Admin (can manage users)' },
];

const STATUS_OPTIONS = [
    { value: 'active', label: 'Active' },
    { value: 'disabled', label: 'Disabled' },
];

export function EditUserDialog({
    user,
    trigger,
    open: controlledOpen,
    onOpenChange: setControlledOpen,
}: Readonly<{
    user: OrgUser;
    trigger?: ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}>) {
    const [internalOpen, setInternalOpen] = useState(false);
    const isControlled = controlledOpen !== undefined;
    const open = isControlled ? controlledOpen : internalOpen;
    const setOpen = isControlled ? (setControlledOpen ?? (() => {})) : setInternalOpen;

    const [submitError, setSubmitError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const currentUser = useAuthStore((s) => s.user);
    const currentRole = useAuthStore((s) => s.role);
    const isPlatformAdmin =
        currentUser?.orgType === 'platform' ||
        (currentRole === 'admin' && !currentUser?.orgType);

    const orgs = useOrgVerificationStore((s) => s.items);
    const update = useOrgUsersStore((s) => s.update);

    const defaultValues: EditFormValues = {
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone ?? '',
        role: user.role ?? 'Member',
        isOrgAdmin: user.isOrgAdmin ? 'yes' : 'no',
        isActive: user.isActive ? 'active' : 'disabled',
        organizationId: user.organizationId ?? '',
    };

    const {
        register,
        handleSubmit,
        control,
        reset,
        formState: { errors },
    } = useForm<EditFormValues>({
        resolver: zodResolver(editSchema),
        defaultValues,
    });

    const handleOpenChange = (nextOpen: boolean) => {
        if (nextOpen) {
            reset({
                firstName: user.firstName,
                lastName: user.lastName,
                phone: user.phone ?? '',
                role: user.role ?? 'Member',
                isOrgAdmin: user.isOrgAdmin ? 'yes' : 'no',
                isActive: user.isActive ? 'active' : 'disabled',
                organizationId: user.organizationId ?? '',
            });
            setSubmitError(null);
        }
        setOpen(nextOpen);
    };

    const onSubmit = async (values: EditFormValues) => {
        setSubmitting(true);
        setSubmitError(null);
        try {
            await update(user.id, {
                firstName: values.firstName,
                lastName: values.lastName,
                phone: values.phone || undefined,
                role: values.role || undefined,
                isOrgAdmin: values.isOrgAdmin === 'yes',
                isActive: values.isActive === 'active',
                organizationId: isPlatformAdmin
                    ? values.organizationId || undefined
                    : undefined,
            });
            toast.success(`User ${values.firstName} ${values.lastName} updated`, {
                heading: 'User Management',
            });
            setOpen(false);
        } catch (e) {
            const msg =
                e instanceof Error ? e.message : 'Could not update user.';
            setSubmitError(msg);
            toast.error(msg, { heading: 'User Management' });
        } finally {
            setSubmitting(false);
        }
    };

    const orgOptions = [
        { value: '', label: 'Select organization...' },
        ...orgs.map((o) => ({
            value: o.id,
            label: `${o.name} (${o.type})`,
        })),
    ];

    return (
        <Drawer open={open} onOpenChange={handleOpenChange}>
            {trigger && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
            <DrawerContent className="max-w-xl sm:max-w-xl">
                <DrawerHeader>
                    <DrawerTitle>Edit User</DrawerTitle>
                    <DrawerDescription>
                        Update account details, role permissions, and access status.
                    </DrawerDescription>
                </DrawerHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-1 flex-col overflow-hidden">
                    <DrawerBody className="space-y-4">
                    <div className="form-fields space-y-4 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_5%,var(--surface))] p-5">
                        {isPlatformAdmin && orgs.length > 0 && (
                            <FormField label="Organization" htmlFor="organizationId">
                                <FormSelect
                                    control={control}
                                    name="organizationId"
                                    options={orgOptions}
                                />
                            </FormField>
                        )}

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FormField
                                label="First name"
                                htmlFor="firstName"
                                required
                                error={errors.firstName?.message}
                            >
                                <Input id="firstName" {...register('firstName')} />
                            </FormField>
                            <FormField
                                label="Last name"
                                htmlFor="lastName"
                                required
                                error={errors.lastName?.message}
                            >
                                <Input id="lastName" {...register('lastName')} />
                            </FormField>
                        </div>

                        <FormField label="Email" htmlFor="email">
                            <Input
                                id="email"
                                value={user.email}
                                disabled
                                className="opacity-70 cursor-not-allowed bg-[color-mix(in_srgb,var(--text-secondary)_8%,var(--surface))]"
                            />
                        </FormField>

                        <FormField label="Phone" htmlFor="phone">
                            <Input
                                id="phone"
                                placeholder="+1 (555) 000-0000"
                                {...register('phone')}
                            />
                        </FormField>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <FormField label="Role">
                                <FormSelect
                                    control={control}
                                    name="role"
                                    options={ROLE_OPTIONS}
                                />
                            </FormField>
                            <FormField label="Access level">
                                <FormSelect
                                    control={control}
                                    name="isOrgAdmin"
                                    options={ADMIN_OPTIONS}
                                />
                            </FormField>
                            <FormField label="Account status">
                                <FormSelect
                                    control={control}
                                    name="isActive"
                                    options={STATUS_OPTIONS}
                                />
                            </FormField>
                        </div>
                    </div>

                    {submitError && (
                        <p className="text-sm font-medium text-danger">{submitError}</p>
                    )}
                    </DrawerBody>

                    <DrawerFooter className="flex-row items-center justify-end gap-2.5">
                        <DrawerClose asChild>
                            <Button type="button" variant="outline">
                                Cancel
                            </Button>
                        </DrawerClose>
                        <Button type="submit" loading={submitting}>
                            Save Changes
                        </Button>
                    </DrawerFooter>
                </form>
            </DrawerContent>
        </Drawer>
    );
}
