'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, FileText, MapPin } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { ChangesReview } from '@/components/ui/changes-review';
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
import { FormField, FormSection, FormSelect } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/toast';
import { computeChanges } from '@/lib/diff';
import { useCustomersStore } from '@/store/customers-store';

import {
    CONTRACT_TYPES,
    CUSTOMER_STATUSES,
    INDUSTRIES,
    type Customer,
    type CustomerFormInput,
    customerFormSchema,
} from '../data/customers';

type Props = Readonly<{
    trigger?: ReactNode;
    customer?: Customer;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}>;

const fieldLabels: Partial<Record<keyof CustomerFormInput, string>> = {
    name: 'Company',
    industry: 'Industry',
    status: 'Status',
    contractType: 'Contract',
    contactName: 'Primary Contact',
    email: 'Email',
    phone: 'Phone',
    city: 'City',
    address: 'Address',
};

const emptyDefaults: CustomerFormInput = {
    name: '',
    industry: 'Food & Beverage',
    status: 'Active',
    contractType: 'Standard',
    contactName: '',
    email: '',
    phone: '',
    city: '',
    address: '',
};

export function CustomerFormDialog({
    trigger,
    customer,
    open: controlledOpen,
    onOpenChange,
}: Props) {
    const [internalOpen, setInternalOpen] = useState(false);
    const open = controlledOpen ?? internalOpen;
    const setOpen = onOpenChange ?? setInternalOpen;
    const add = useCustomersStore((s) => s.add);
    const update = useCustomersStore((s) => s.update);
    const isEdit = Boolean(customer);
    const [reviewing, setReviewing] = useState(false);
    const [pending, setPending] = useState<CustomerFormInput | null>(null);

    const defaults: CustomerFormInput = customer
        ? { ...emptyDefaults, ...customer }
        : emptyDefaults;

    const {
        register,
        handleSubmit,
        control,
        reset,
        formState: { errors },
    } = useForm<CustomerFormInput>({
        resolver: zodResolver(customerFormSchema),
        defaultValues: defaults,
    });

    useEffect(() => {
        if (open) {
            reset(defaults);
            /* eslint-disable-next-line react-hooks/set-state-in-effect */
            setReviewing(false);
            /* eslint-disable-next-line react-hooks/set-state-in-effect */
            setPending(null);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    const changes = pending
        ? computeChanges(defaults, pending, fieldLabels)
        : [];

    const onSubmit = (values: CustomerFormInput) => {
        if (!isEdit) {
            add(values);
            toast.success(`Customer "${values.name}" added successfully`);
            setOpen(false);
            return;
        }
        const diff = computeChanges(defaults, values, fieldLabels);
        if (diff.length === 0) {
            setOpen(false);
            return;
        }
        setPending(values);
        setReviewing(true);
    };

    const confirmUpdate = () => {
        if (customer && pending) {
            update(customer.id, pending);
            toast.success(`Customer "${customer.name}" updated successfully`);
        }
        setOpen(false);
    };

    return (
        <Drawer open={open} onOpenChange={setOpen}>
            {trigger && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
            <DrawerContent className="max-w-2xl sm:max-w-2xl">
                <DrawerHeader>
                    <DrawerTitle>
                        {isEdit ? `Edit ${customer?.name}` : 'Add Customer'}
                    </DrawerTitle>
                    <DrawerDescription>
                        {isEdit
                            ? 'Update this customer account.'
                            : 'Create a new customer account.'}
                    </DrawerDescription>
                </DrawerHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-1 flex-col overflow-hidden">
                    <DrawerBody className="space-y-6">
                    <div className={reviewing ? 'hidden' : 'space-y-7'}>
                        <FormSection
                            title="Company"
                            description="Account and contract details."
                            icon={<Building2 size={15} />}
                        >
                            <FormField
                                label="Company Name"
                                htmlFor="name"
                                required
                                error={errors.name?.message}
                            >
                                <Input id="name" {...register('name')} />
                            </FormField>

                            <FormField label="Industry" required>
                                <FormSelect
                                    control={control}
                                    name="industry"
                                    options={INDUSTRIES}
                                />
                            </FormField>

                            <FormField label="Contract Type" required>
                                <FormSelect
                                    control={control}
                                    name="contractType"
                                    options={CONTRACT_TYPES}
                                />
                            </FormField>

                            <FormField label="Status" required>
                                <FormSelect
                                    control={control}
                                    name="status"
                                    options={CUSTOMER_STATUSES}
                                />
                            </FormField>
                        </FormSection>

                        <FormSection
                            title="Primary Contact"
                            description="Who to reach at this account."
                            icon={<FileText size={15} />}
                        >
                            <FormField
                                label="Contact Name"
                                htmlFor="contactName"
                                required
                                error={errors.contactName?.message}
                            >
                                <Input
                                    id="contactName"
                                    {...register('contactName')}
                                />
                            </FormField>

                            <FormField
                                label="Email"
                                htmlFor="email"
                                required
                                error={errors.email?.message}
                            >
                                <Input
                                    id="email"
                                    type="email"
                                    {...register('email')}
                                />
                            </FormField>

                            <FormField
                                label="Phone"
                                htmlFor="phone"
                                required
                                error={errors.phone?.message}
                            >
                                <Input id="phone" {...register('phone')} />
                            </FormField>
                        </FormSection>

                        <FormSection
                            title="Location"
                            description="Where this customer is based."
                            icon={<MapPin size={15} />}
                        >
                            <FormField label="City" htmlFor="city">
                                <Input id="city" {...register('city')} />
                            </FormField>

                            <FormField
                                label="Address"
                                htmlFor="address"
                                className="sm:col-span-2"
                            >
                                <Input id="address" {...register('address')} />
                            </FormField>
                        </FormSection>
                    </div>

                    {reviewing && <ChangesReview changes={changes} />}
                    </DrawerBody>

                    <DrawerFooter className="flex-row items-center justify-end gap-2.5">
                        {reviewing ? (
                            <>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={() => setReviewing(false)}
                                >
                                    Back
                                </Button>
                                <Button type="button" onClick={confirmUpdate}>
                                    Confirm Update
                                </Button>
                            </>
                        ) : (
                            <>
                                <DrawerClose asChild>
                                    <Button type="button" variant="ghost">
                                        Cancel
                                    </Button>
                                </DrawerClose>
                                <Button type="submit">
                                    {isEdit ? 'Review Changes' : 'Add Customer'}
                                </Button>
                            </>
                        )}
                    </DrawerFooter>
                </form>
            </DrawerContent>
        </Drawer>
    );
}
