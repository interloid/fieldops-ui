'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Boxes, Warehouse } from 'lucide-react';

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
import { useInventoryStore } from '@/store/inventory-store';

import {
    PART_CATEGORIES,
    STORAGE_LOCATIONS,
    type Part,
    type PartFormInput,
    partFormSchema,
} from '../data/inventory';

type Props = Readonly<{
    trigger?: ReactNode;
    part?: Part;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}>;

const fieldLabels: Partial<Record<keyof PartFormInput, string>> = {
    name: 'Part Name',
    sku: 'SKU',
    category: 'Category',
    location: 'Location',
    quantity: 'Quantity',
    reorderLevel: 'Reorder Level',
    unitPrice: 'Unit Price',
    supplier: 'Supplier',
};

const emptyDefaults: PartFormInput = {
    name: '',
    sku: '',
    category: 'Filters',
    location: 'Warehouse A',
    quantity: 0,
    reorderLevel: 10,
    unitPrice: 0,
    supplier: '',
};

export function PartFormDialog({
    trigger,
    part,
    open: controlledOpen,
    onOpenChange,
}: Props) {
    const [internalOpen, setInternalOpen] = useState(false);
    const open = controlledOpen ?? internalOpen;
    const setOpen = onOpenChange ?? setInternalOpen;
    const add = useInventoryStore((s) => s.add);
    const update = useInventoryStore((s) => s.update);
    const isEdit = Boolean(part);
    const [reviewing, setReviewing] = useState(false);
    const [pending, setPending] = useState<PartFormInput | null>(null);

    const defaults: PartFormInput = part
        ? { ...emptyDefaults, ...part }
        : emptyDefaults;

    const {
        register,
        handleSubmit,
        control,
        reset,
        formState: { errors },
    } = useForm<PartFormInput>({
        resolver: zodResolver(partFormSchema),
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

    const onSubmit = (values: PartFormInput) => {
        if (!isEdit) {
            add(values);
            toast.success(`Part "${values.name}" added successfully`);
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
        if (part && pending) {
            update(part.id, pending);
            toast.success(`Part "${part.name}" updated successfully`);
        }
        setOpen(false);
    };

    return (
        <Drawer open={open} onOpenChange={setOpen}>
            {trigger && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
            <DrawerContent className="max-w-2xl sm:max-w-2xl">
                <DrawerHeader>
                    <DrawerTitle>
                        {isEdit ? `Edit ${part?.name}` : 'Add Part'}
                    </DrawerTitle>
                    <DrawerDescription>
                        {isEdit
                            ? 'Update this inventory item.'
                            : 'Add a new part to inventory.'}
                    </DrawerDescription>
                </DrawerHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-1 flex-col overflow-hidden">
                    <DrawerBody className="space-y-6">
                    <div className={reviewing ? 'hidden' : 'space-y-7'}>
                        <FormSection
                            title="Part Details"
                            description="Identification and classification."
                            icon={<Boxes size={15} />}
                        >
                            <FormField
                                label="Part Name"
                                htmlFor="name"
                                required
                                error={errors.name?.message}
                            >
                                <Input id="name" placeholder="e.g. HEPA Air Filter" {...register('name')} />
                            </FormField>

                            <FormField
                                label="SKU"
                                htmlFor="sku"
                                required
                                error={errors.sku?.message}
                            >
                                <Input id="sku" placeholder="e.g. FLT-HEPA-400" {...register('sku')} />
                            </FormField>

                            <FormField label="Category" required>
                                <FormSelect
                                    control={control}
                                    name="category"
                                    options={PART_CATEGORIES}
                                />
                            </FormField>

                            <FormField label="Location" required>
                                <FormSelect
                                    control={control}
                                    name="location"
                                    options={STORAGE_LOCATIONS}
                                />
                            </FormField>

                            <FormField
                                label="Supplier"
                                htmlFor="supplier"
                                className="sm:col-span-2"
                            >
                                <Input
                                    id="supplier"
                                    placeholder="e.g. Carrier"
                                    {...register('supplier')}
                                />
                            </FormField>
                        </FormSection>

                        <FormSection
                            title="Stock & Pricing"
                            description="Quantity on hand and reorder thresholds."
                            icon={<Warehouse size={15} />}
                            columns={3}
                        >
                            <FormField
                                label="Quantity"
                                htmlFor="quantity"
                                required
                                error={errors.quantity?.message}
                            >
                                <Input
                                    id="quantity"
                                    type="number"
                                    min={0}
                                    {...register('quantity', {
                                        valueAsNumber: true,
                                    })}
                                />
                            </FormField>

                            <FormField
                                label="Reorder Level"
                                htmlFor="reorderLevel"
                                required
                                error={errors.reorderLevel?.message}
                            >
                                <Input
                                    id="reorderLevel"
                                    type="number"
                                    min={0}
                                    {...register('reorderLevel', {
                                        valueAsNumber: true,
                                    })}
                                />
                            </FormField>

                            <FormField
                                label="Unit Price ($)"
                                htmlFor="unitPrice"
                                required
                                error={errors.unitPrice?.message}
                            >
                                <Input
                                    id="unitPrice"
                                    type="number"
                                    step="0.01"
                                    min={0}
                                    {...register('unitPrice', {
                                        valueAsNumber: true,
                                    })}
                                />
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
                                    {isEdit ? 'Review Changes' : 'Add Part'}
                                </Button>
                            </>
                        )}
                    </DrawerFooter>
                </form>
            </DrawerContent>
        </Drawer>
    );
}
