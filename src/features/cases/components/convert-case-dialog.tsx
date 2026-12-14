'use client';

import { useState, type ReactNode } from 'react';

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
import { toast } from '@/components/ui/toast';
import { useCasesStore } from '@/store/cases-store';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import type { ServiceCase } from '../data/cases';

type Props = Readonly<{
    serviceCase: ServiceCase;
    trigger?: ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}>;

export function ConvertCaseDialog({
    serviceCase,
    trigger,
    open: controlledOpen,
    onOpenChange,
}: Props) {
    const [internalOpen, setInternalOpen] = useState(false);
    const open = controlledOpen ?? internalOpen;
    const setOpen = onOpenChange ?? setInternalOpen;

    const convert = useCasesStore((s) => s.convert);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | undefined>();

    const onConfirm = async () => {
        setSubmitting(true);
        setError(undefined);
        try {
            await convert(serviceCase.id);
            toast.success(`Case #${serviceCase.caseNo} converted to Work Order`);
            const refreshWorkOrders = useWorkOrdersStore.getState().fetch;
            if (typeof refreshWorkOrders === 'function') {
                await refreshWorkOrders();
            }
            setOpen(false);
        } catch (e) {
            const msg = (e as Error).message || 'Failed to convert case';
            setError(msg);
            toast.error(msg);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Drawer open={open} onOpenChange={setOpen}>
            {trigger && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
            <DrawerContent className="max-w-lg sm:max-w-lg">
                <DrawerHeader>
                    <DrawerTitle>
                        Convert Case #{serviceCase.caseNo || serviceCase.id} to Work Order
                    </DrawerTitle>
                    <DrawerDescription>
                        {serviceCase.subject} · {serviceCase.customerName}
                    </DrawerDescription>
                </DrawerHeader>

                <DrawerBody className="space-y-4">
                    <div className="rounded-xl border border-(--border-subtle) bg-background p-3 text-sm text-(--text-secondary)">
                        <p>
                            <span className="font-medium text-(--text-primary)">
                                {serviceCase.serviceType}
                            </span>{' '}
                            · {serviceCase.priority} priority
                        </p>
                        <p>{serviceCase.location}</p>
                    </div>

                    <p className="text-sm text-(--text-secondary)">
                        A new work order will be created from this case and the
                        case will be marked as converted.
                    </p>

                    {error && (
                        <p className="text-sm text-danger">{error}</p>
                    )}
                </DrawerBody>

                <DrawerFooter className="flex-row items-center justify-end gap-2.5">
                    <DrawerClose asChild>
                        <Button type="button" variant="ghost">
                            Cancel
                        </Button>
                    </DrawerClose>
                    <Button
                        type="button"
                        onClick={onConfirm}
                        disabled={submitting}
                    >
                        {submitting ? 'Converting…' : 'Create Work Order'}
                    </Button>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
}
