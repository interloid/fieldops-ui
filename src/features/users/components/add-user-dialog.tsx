'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Building2 } from 'lucide-react';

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
import { useRolesStore } from '@/features/admin/store/roles-store';

const schema = z.object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    email: z.string().email('Enter a valid email'),
    phone: z.string().optional(),
    password: z.string().min(8, 'At least 8 characters'),
    role: z.string().optional(),
    isOrgAdmin: z.string().optional(),
    organizationId: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const defaults: FormValues = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    role: '',
    isOrgAdmin: 'no',
    organizationId: '',
};

const PLATFORM_ROLES = [
    { value: '', label: 'Default role' },
    { value: 'Admin', label: 'Admin' },
    { value: 'Manager', label: 'Manager' },
    { value: 'Dispatcher', label: 'Dispatcher' },
    { value: 'Technician', label: 'Technician' },
    { value: 'Customer', label: 'Customer' },
];

const OPERATOR_ROLES = [
    { value: '', label: 'Default (Technician)' },
    { value: 'Admin', label: 'Admin (Operations Lead)' },
    { value: 'Manager', label: 'Manager' },
    { value: 'Dispatcher', label: 'Dispatcher' },
    { value: 'Technician', label: 'Technician' },
];

const CUSTOMER_ROLES = [
    { value: '', label: 'Default (Member)' },
    { value: 'Admin', label: 'Admin (Customer Lead)' },
    { value: 'Customer', label: 'Member' },
];

const ADMIN_OPTIONS = [
    { value: 'no', label: 'Member (Standard access)' },
    { value: 'yes', label: 'Org Admin (Can manage users)' },
];

export function AddUserDialog({
    trigger,
    defaultOrganizationId,
}: Readonly<{
    trigger: ReactNode;
    defaultOrganizationId?: string;
}>) {
    const [open, setOpen] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const currentUser = useAuthStore((s) => s.user);
    const currentRole = useAuthStore((s) => s.role);
    const isPlatformAdmin =
        currentUser?.orgType === 'platform' ||
        (currentRole === 'admin' && !currentUser?.orgType);

    const orgs = useOrgVerificationStore((s) => s.items);
    const add = useOrgUsersStore((s) => s.add);
    const roles = useRolesStore((s) => s.roles);
    const rolesHydrated = useRolesStore((s) => s.hydrated);
    const fetchRoles = useRolesStore((s) => s.fetch);

    useEffect(() => {
        if (open && !rolesHydrated) {
            void fetchRoles();
        }
    }, [open, rolesHydrated, fetchRoles]);

    const {
        register,
        handleSubmit,
        control,
        reset,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            ...defaults,
            organizationId: defaultOrganizationId ?? '',
        },
    });

    const handleOpenChange = (nextOpen: boolean) => {
        if (nextOpen) {
            reset({
                ...defaults,
                organizationId: defaultOrganizationId ?? '',
            });
            setSubmitError(null);
        }
        setOpen(nextOpen);
    };

    const fallbackRoles = isPlatformAdmin
        ? PLATFORM_ROLES
        : currentUser?.orgType === 'customer'
          ? CUSTOMER_ROLES
          : OPERATOR_ROLES;

    const roleOptions =
        roles.length > 0
            ? [
                  { value: '', label: 'Default role' },
                  ...roles.map((r) => ({ value: r.name, label: r.name })),
              ]
            : fallbackRoles;

    const orgOptions = [
        { value: '', label: 'Platform Operations (HQ)' },
        ...orgs.map((o) => ({
            value: o.id,
            label: `${o.name} (${o.type})`,
        })),
    ];

    const onSubmit = async (values: FormValues) => {
        setSubmitting(true);
        setSubmitError(null);
        try {
            await add({
                firstName: values.firstName,
                lastName: values.lastName,
                email: values.email,
                phone: values.phone || undefined,
                password: values.password,
                role: values.role || undefined,
                isOrgAdmin: values.isOrgAdmin === 'yes',
                organizationId: isPlatformAdmin
                    ? values.organizationId || undefined
                    : defaultOrganizationId || undefined,
            });
            toast.success(
                `User ${values.firstName} ${values.lastName} added successfully`,
                { heading: 'User Management' },
            );
            setOpen(false);
        } catch (e) {
            const msg =
                e instanceof Error ? e.message : 'Could not add the user.';
            setSubmitError(msg);
            toast.error(msg, { heading: 'User Management' });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Drawer open={open} onOpenChange={handleOpenChange}>
            <DrawerTrigger asChild>{trigger}</DrawerTrigger>
            <DrawerContent className="max-w-xl sm:max-w-xl">
                <DrawerHeader>
                    <DrawerTitle>Add a User</DrawerTitle>
                    <DrawerDescription>
                        {isPlatformAdmin
                            ? 'Provision a user account across the platform or assign to any tenant organization.'
                            : `Invite a teammate to ${currentUser?.organizationName || 'your organization'}. They can sign in with the temporary password.`}
                    </DrawerDescription>
                </DrawerHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-1 flex-col overflow-hidden">
                    <DrawerBody className="space-y-4">
                    <div className="form-fields space-y-4 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_5%,var(--surface))] p-5">
                        {isPlatformAdmin ? (
                            <FormField
                                label="Target Organization"
                                htmlFor="organizationId"
                            >
                                <FormSelect
                                    control={control}
                                    name="organizationId"
                                    options={orgOptions}
                                />
                            </FormField>
                        ) : (
                            <div className="flex items-center gap-2 p-2.5 rounded-lg border border-(--border-subtle) bg-(--surface) text-xs text-(--text-secondary)">
                                <Building2 size={16} className="text-primary shrink-0" />
                                <span>
                                    Adding member to{' '}
                                    <strong className="text-(--text-primary)">
                                        {currentUser?.organizationName || 'Your Organization'}
                                    </strong>
                                </span>
                            </div>
                        )}

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FormField
                                label="First name"
                                htmlFor="firstName"
                                required
                                error={errors.firstName?.message}
                            >
                                <Input id="firstName" placeholder="e.g. Jordan" {...register('firstName')} />
                            </FormField>
                            <FormField
                                label="Last name"
                                htmlFor="lastName"
                                required
                                error={errors.lastName?.message}
                            >
                                <Input id="lastName" placeholder="e.g. Rivera" {...register('lastName')} />
                            </FormField>
                        </div>

                        <FormField
                            label="Email"
                            htmlFor="email"
                            required
                            error={errors.email?.message}
                        >
                            <Input
                                id="email"
                                type="email"
                                placeholder="name@company.com"
                                {...register('email')}
                            />
                        </FormField>

                        <FormField
                            label="Phone"
                            htmlFor="phone"
                            error={errors.phone?.message}
                        >
                            <Input
                                id="phone"
                                placeholder="+1 (555) 000-0000"
                                {...register('phone')}
                            />
                        </FormField>

                        <FormField
                            label="Temporary password"
                            htmlFor="password"
                            required
                            error={errors.password?.message}
                        >
                            <Input
                                id="password"
                                type="password"
                                placeholder="Min. 8 characters"
                                {...register('password')}
                            />
                        </FormField>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FormField label="Role">
                                <FormSelect
                                    control={control}
                                    name="role"
                                    options={roleOptions}
                                />
                            </FormField>

                            <FormField label="Access level">
                                <FormSelect
                                    control={control}
                                    name="isOrgAdmin"
                                    options={ADMIN_OPTIONS}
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
                            Add User
                        </Button>
                    </DrawerFooter>
                </form>
            </DrawerContent>
        </Drawer>
    );
}
