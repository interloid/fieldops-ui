'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarClock, Loader2, MapPin, Package, Upload, Wrench } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { ChangesReview } from '@/components/ui/changes-review';
import { uploadsService } from '@/services/uploads.service';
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
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/toast';
import { computeChanges } from '@/lib/diff';
import { findCustomerByName } from '@/features/customers/data/customers';
import { useAssetsStore } from '@/store/assets-store';
import { useCustomersStore } from '@/store/customers-store';

import {
    ASSET_CATEGORIES,
    ASSET_STATUSES,
    ASSET_WARRANTIES,
    type Asset,
    type AssetFormInput,
    assetFormSchema,
} from '../data/assets';
import { AssetImage } from './asset-image';

type Props = Readonly<{
    trigger?: ReactNode;
    asset?: Asset;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}>;

const fieldLabels: Partial<Record<keyof AssetFormInput, string>> = {
    name: 'Asset Name',
    category: 'Category',
    serial: 'Serial Number',
    customer: 'Customer',
    locationId: 'Location',
    deliveryPointId: 'Delivery Point',
    manufacturer: 'Manufacturer',
    model: 'Model',
    health: 'Health (%)',
    warranty: 'Warranty',
    status: 'Status',
    purchaseDate: 'Purchase Date',
    lastServiceDate: 'Last Service',
    nextServiceDate: 'Next Service',
    notes: 'Notes',
    photoUrl: 'Photo',
};

const emptyDefaults: AssetFormInput = {
    name: '',
    category: 'HVAC',
    serial: '',
    customer: '',
    locationId: '',
    deliveryPointId: '',
    manufacturer: '',
    model: '',
    health: 100,
    warranty: 'Active',
    status: 'Operational',
    purchaseDate: '',
    lastServiceDate: '',
    nextServiceDate: '',
    notes: '',
    photoUrl: '',
};

export function AssetFormDialog({
    trigger,
    asset,
    open: controlledOpen,
    onOpenChange,
}: Props) {
    const [internalOpen, setInternalOpen] = useState(false);
    const open = controlledOpen ?? internalOpen;
    const setOpen = onOpenChange ?? setInternalOpen;
    const add = useAssetsStore((s) => s.add);
    const update = useAssetsStore((s) => s.update);
    const customers = useCustomersStore((s) => s.items);
    const isEdit = Boolean(asset);
    const [reviewing, setReviewing] = useState(false);
    const [pending, setPending] = useState<AssetFormInput | null>(null);
    const [uploadingImage, setUploadingImage] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            setUploadingImage(true);
            const result = await uploadsService.uploadFile(file, 'assets');
            setValue('photoUrl', result.url, { shouldDirty: true, shouldValidate: true });
        } catch (err) {
            console.error('Failed to upload asset image:', err);
        } finally {
            setUploadingImage(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const defaults: AssetFormInput = asset
        ? { ...emptyDefaults, ...asset }
        : emptyDefaults;

    const {
        register,
        handleSubmit,
        control,
        watch,
        setValue,
        reset,
        formState: { errors },
    } = useForm<AssetFormInput>({
        resolver: zodResolver(assetFormSchema),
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

    // Cascading place hierarchy
    const selectedCustomer = findCustomerByName(customers, watch('customer'));
    const locations = selectedCustomer?.locations ?? [];
    const selectedLocation = locations.find(
        (l) => l.id === watch('locationId'),
    );
    const deliveryPoints = selectedLocation?.deliveryPoints ?? [];

    const customerOptions = customers.map((c) => c.name);
    const locationOptions = locations.map((l) => ({
        label: `${l.name} — ${l.city}`,
        value: l.id,
    }));
    const deliveryPointOptions = deliveryPoints.map((d) => ({
        label: d.name,
        value: d.id,
    }));

    /** Resolve ids → names so the change review reads cleanly. */
    const toDisplay = (v: AssetFormInput) => {
        const cust = findCustomerByName(customers, v.customer);
        const loc = cust?.locations?.find((l) => l.id === v.locationId);
        const dp = loc?.deliveryPoints.find((d) => d.id === v.deliveryPointId);
        return { ...v, locationId: loc?.name ?? '', deliveryPointId: dp?.name ?? '' };
    };

    const changes = pending
        ? computeChanges(toDisplay(defaults), toDisplay(pending), fieldLabels)
        : [];

    const onSubmit = (values: AssetFormInput) => {
        if (!isEdit) {
            add(values);
            toast.success(`Asset "${values.name}" added successfully`);
            setOpen(false);
            return;
        }
        const diff = computeChanges(
            toDisplay(defaults),
            toDisplay(values),
            fieldLabels,
        );
        if (diff.length === 0) {
            setOpen(false);
            return;
        }
        setPending(values);
        setReviewing(true);
    };

    const confirmUpdate = () => {
        if (asset && pending) {
            update(asset.id, pending);
            toast.success(`Asset "${asset.name}" updated successfully`);
        }
        setOpen(false);
    };

    return (
        <Drawer open={open} onOpenChange={setOpen}>
            {trigger && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
            <DrawerContent className="max-w-3xl sm:max-w-3xl">
                <DrawerHeader>
                    <DrawerTitle>
                        {isEdit ? `Edit ${asset?.name}` : 'Register Asset'}
                    </DrawerTitle>
                    <DrawerDescription>
                        {isEdit
                            ? 'Update this asset’s details.'
                            : 'Add a new piece of equipment to track.'}
                    </DrawerDescription>
                </DrawerHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-1 flex-col overflow-hidden">
                    <DrawerBody className="space-y-6">
                    {/* Two-column split on wide screens: the 4 sections flow
                        into two balanced columns (multi-column avoids row
                        alignment gaps between uneven sections). Collapses to a
                        single column on narrow screens. */}
                    <div
                        className={
                            reviewing
                                ? 'hidden'
                                : 'gap-6 lg:columns-2 [&>section]:mb-6 [&>section]:break-inside-avoid'
                        }
                    >
                        <FormSection
                            title="Identification"
                            description="What the asset is."
                            icon={<Package size={15} />}
                            columns={1}
                        >
                            <FormField
                                label="Asset Name"
                                htmlFor="name"
                                required
                                error={errors.name?.message}
                            >
                                <Input id="name" {...register('name')} />
                            </FormField>

                            <FormField label="Category" required>
                                <FormSelect
                                    control={control}
                                    name="category"
                                    options={ASSET_CATEGORIES}
                                />
                            </FormField>

                            <FormField
                                label="Serial Number"
                                htmlFor="serial"
                                required
                                error={errors.serial?.message}
                            >
                                <Input id="serial" {...register('serial')} />
                            </FormField>

                            <FormField label="Manufacturer" htmlFor="manufacturer">
                                <Input
                                    id="manufacturer"
                                    placeholder="e.g. Carrier"
                                    {...register('manufacturer')}
                                />
                            </FormField>

                            <FormField
                                label="Model"
                                htmlFor="model"
                                className="sm:col-span-2"
                            >
                                <Input
                                    id="model"
                                    placeholder="e.g. 30XA-1002"
                                    {...register('model')}
                                />
                            </FormField>

                            <FormField
                                label="Photo"
                                htmlFor="photoUrl"
                                className="sm:col-span-2"
                                hint="Upload an asset image or paste an image URL. Without one, a category illustration is used."
                            >
                                <div className="flex items-center gap-3">
                                    <Input
                                        id="photoUrl"
                                        placeholder="https://…/equipment.jpg"
                                        {...register('photoUrl')}
                                    />
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handleFileUpload}
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        disabled={uploadingImage}
                                        onClick={() => fileInputRef.current?.click()}
                                        className="gap-1.5 shrink-0"
                                        leftIcon={uploadingImage ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <Upload className="h-4 w-4" />
                                        )}
                                    >
                                        Upload
                                    </Button>
                                    <AssetImage
                                        key={watch('photoUrl') || 'fallback'}
                                        asset={{
                                            name: watch('name') || 'Asset photo',
                                            photoUrl:
                                                watch('photoUrl') || undefined,
                                            category: watch('category'),
                                        }}
                                        className="h-10 w-16 shrink-0 rounded-lg shadow-sm"
                                    />
                                </div>
                            </FormField>
                        </FormSection>

                        <FormSection
                            title="Place"
                            description="Where this asset is installed."
                            icon={<MapPin size={15} />}
                            columns={1}
                        >
                            <FormField
                                label="Customer"
                                required
                                error={errors.customer?.message}
                            >
                                <FormSelect
                                    control={control}
                                    name="customer"
                                    options={customerOptions}
                                    placeholder="Select customer"
                                    onValueChange={() => {
                                        setValue('locationId', '');
                                        setValue('deliveryPointId', '');
                                    }}
                                />
                            </FormField>

                            <FormField label="Location">
                                <FormSelect
                                    control={control}
                                    name="locationId"
                                    options={locationOptions}
                                    placeholder={
                                        locationOptions.length
                                            ? 'Select location'
                                            : 'No locations'
                                    }
                                    disabled={locationOptions.length === 0}
                                    onValueChange={() =>
                                        setValue('deliveryPointId', '')
                                    }
                                />
                            </FormField>

                            <FormField
                                label="Delivery Point"
                                className="sm:col-span-2"
                            >
                                <FormSelect
                                    control={control}
                                    name="deliveryPointId"
                                    options={deliveryPointOptions}
                                    placeholder={
                                        deliveryPointOptions.length
                                            ? 'Select delivery point'
                                            : 'No delivery points'
                                    }
                                    disabled={deliveryPointOptions.length === 0}
                                />
                            </FormField>
                        </FormSection>

                        <FormSection
                            title="Condition"
                            description="Operational health and warranty coverage."
                            icon={<Wrench size={15} />}
                            columns={1}
                        >
                            <FormField
                                label="Health (%)"
                                htmlFor="health"
                                required
                                error={errors.health?.message}
                            >
                                <Input
                                    id="health"
                                    type="number"
                                    min={0}
                                    max={100}
                                    {...register('health', {
                                        valueAsNumber: true,
                                    })}
                                />
                            </FormField>

                            <FormField label="Status" required>
                                <FormSelect
                                    control={control}
                                    name="status"
                                    options={ASSET_STATUSES}
                                />
                            </FormField>

                            <FormField label="Warranty" required>
                                <FormSelect
                                    control={control}
                                    name="warranty"
                                    options={ASSET_WARRANTIES}
                                />
                            </FormField>
                        </FormSection>

                        <FormSection
                            title="Service Schedule"
                            description="Purchase and maintenance timeline."
                            icon={<CalendarClock size={15} />}
                            columns={1}
                        >
                            <FormField label="Purchase Date" htmlFor="purchaseDate">
                                <Input
                                    id="purchaseDate"
                                    type="date"
                                    {...register('purchaseDate')}
                                />
                            </FormField>

                            <FormField label="Last Service" htmlFor="lastServiceDate">
                                <Input
                                    id="lastServiceDate"
                                    type="date"
                                    {...register('lastServiceDate')}
                                />
                            </FormField>

                            <FormField label="Next Service" htmlFor="nextServiceDate">
                                <Input
                                    id="nextServiceDate"
                                    type="date"
                                    {...register('nextServiceDate')}
                                />
                            </FormField>

                            <FormField
                                label="Notes"
                                htmlFor="notes"
                                className="sm:col-span-2"
                            >
                                <Textarea
                                    id="notes"
                                    placeholder="Any maintenance notes or known issues…"
                                    {...register('notes')}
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
                                <Button
                                    type="button"
                                    onClick={confirmUpdate}
                                >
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
                                    {isEdit ? 'Review Changes' : 'Register Asset'}
                                </Button>
                            </>
                        )}
                    </DrawerFooter>
                </form>
            </DrawerContent>
        </Drawer>
    );
}
