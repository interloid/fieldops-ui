'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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
import { useOperatorsStore } from '@/store/operators-store';

import {
    CATEGORY_LABELS,
    OPERATOR_STATUSES,
    SERVICE_CATEGORIES,
    operatorFormSchema,
    type Operator,
    type OperatorFormInput,
    type ServiceCategory,
} from '../data/operators';
import { CoverageEditor } from './coverage-editor';

const empty: OperatorFormInput = {
    name: '',
    categories: [],
    status: 'Active',
    contactName: '',
    email: '',
    phone: '',
    region: '',
};

export function OperatorFormDialog({
    trigger,
    operator,
}: {
    trigger: ReactNode;
    operator?: Operator;
}) {
    const [open, setOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const add = useOperatorsStore((s) => s.add);
    const update = useOperatorsStore((s) => s.update);
    const isEdit = Boolean(operator);

    const {
        register,
        handleSubmit,
        control,
        reset,
        watch,
        setValue,
        formState: { errors },
    } = useForm<OperatorFormInput>({
        resolver: zodResolver(operatorFormSchema),
        defaultValues: empty,
    });

    useEffect(() => {
        if (!open) return;
        reset(
            operator
                ? {
                      name: operator.name,
                      categories: operator.categories as ServiceCategory[],
                      status: operator.status,
                      contactName: operator.contactName ?? '',
                      email: operator.email ?? '',
                      phone: operator.phone ?? '',
                      region: operator.region ?? '',
                  }
                : empty,
        );
        setError(null);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    const categories = watch('categories');

    const toggleCategory = (cat: ServiceCategory, checked: boolean) => {
        const next = checked
            ? [...categories, cat]
            : categories.filter((c) => c !== cat);
        setValue('categories', next, { shouldValidate: true });
    };

    const onSubmit = async (values: OperatorFormInput) => {
        setSaving(true);
        setError(null);
        try {
            if (operator) await update(operator.id, values);
            else await add(values);
            setOpen(false);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Could not save operator.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <Drawer open={open} onOpenChange={setOpen}>
            <DrawerTrigger asChild>{trigger}</DrawerTrigger>
            <DrawerContent className="max-w-xl sm:max-w-xl">
                <DrawerHeader>
                    <DrawerTitle>
                        {isEdit ? 'Edit operator' : 'Add operator'}
                    </DrawerTitle>
                    <DrawerDescription>
                        Service company that jobs can be dispatched to, by
                        category and coverage area.
                    </DrawerDescription>
                </DrawerHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-1 flex-col overflow-hidden">
                    <DrawerBody className="space-y-4">
                    {/* Shaded field group — same treatment as FormSection. */}
                    <div className="form-fields space-y-4 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_5%,var(--surface))] p-5">
                    <FormField
                        label="Name"
                        htmlFor="name"
                        required
                        error={errors.name?.message}
                    >
                        <Input
                            id="name"
                            placeholder="e.g. CoolAir HVAC Services"
                            {...register('name')}
                        />
                    </FormField>

                    <FormField
                        label="Categories"
                        required
                        error={errors.categories?.message}
                    >
                        <div className="flex flex-wrap gap-2">
                            {SERVICE_CATEGORIES.map((cat) => {
                                const checked = categories.includes(cat);
                                return (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() =>
                                            toggleCategory(cat, !checked)
                                        }
                                        className="flex items-center gap-2 rounded-lg border border-(--border) px-3 py-1.5 text-sm"
                                    >
                                        <Checkbox
                                            checked={checked}
                                            onCheckedChange={(v) =>
                                                toggleCategory(cat, v)
                                            }
                                        />
                                        {CATEGORY_LABELS[cat]}
                                    </button>
                                );
                            })}
                        </div>
                    </FormField>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormField label="Status" required>
                            <FormSelect
                                control={control}
                                name="status"
                                options={OPERATOR_STATUSES}
                            />
                        </FormField>
                        <FormField label="Region" htmlFor="region">
                            <Input
                                id="region"
                                placeholder="e.g. West Zone"
                                {...register('region')}
                            />
                        </FormField>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormField label="Contact name" htmlFor="contactName">
                            <Input id="contactName" {...register('contactName')} />
                        </FormField>
                        <FormField
                            label="Email"
                            htmlFor="email"
                            error={errors.email?.message}
                        >
                            <Input
                                id="email"
                                type="email"
                                {...register('email')}
                            />
                        </FormField>
                    </div>

                    <FormField label="Phone" htmlFor="phone">
                        <Input id="phone" {...register('phone')} />
                    </FormField>
                    </div>

                    {error && (
                        <p className="rounded-lg border border-[color-mix(in_srgb,var(--danger)_40%,transparent)] bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] px-3 py-2 text-sm text-danger">
                            {error}
                        </p>
                    )}

                    {/* Coverage areas are managed once the operator exists. */}
                    {operator && <CoverageEditor operator={operator} />}
                    </DrawerBody>

                    <DrawerFooter className="flex-row items-center justify-end gap-2.5">
                        <DrawerClose asChild>
                            <Button type="button" variant="ghost">
                                Cancel
                            </Button>
                        </DrawerClose>
                        <Button type="submit" loading={saving}>
                            {isEdit ? 'Save' : 'Add operator'}
                        </Button>
                    </DrawerFooter>
                </form>
            </DrawerContent>
        </Drawer>
    );
}
