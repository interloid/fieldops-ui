'use client';

import { useState, type ReactNode } from 'react';
import { Building2, Images, MapPin, Navigation } from 'lucide-react';

import { Badge, type BadgeVariant } from '@/components/ui/badge';
import {
    Drawer,
    DrawerBody,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from '@/components/ui/drawer';
import { findCustomerByName } from '@/features/customers/data/customers';
import {
    priorityVariant,
    statusVariant as woStatusVariant,
} from '@/features/work-orders/lib/badges';
import { useCustomersStore } from '@/store/customers-store';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import { type Asset, type AssetStatus } from '../data/assets';
import { AssetImage } from './asset-image';
import { AssetImagesDrawer } from './asset-images-drawer';
import { AttachmentsManager } from '@/features/shared/attachments';

const statusVariant: Record<AssetStatus, BadgeVariant> = {
    Operational: 'success',
    Maintenance: 'warning',
    'Out of Service': 'danger',
};

function healthColor(health: number) {
    if (health >= 80) return 'var(--success)';
    if (health >= 50) return 'var(--warning)';
    return 'var(--danger)';
}

function Spec({ label, value }: Readonly<{ label: string; value?: string | number }>) {
    return (
        <div>
            <p className="text-xs uppercase tracking-wide text-(--text-secondary)">
                {label}
            </p>
            <p className="mt-0.5 text-sm font-medium text-(--text-primary)">
                {value != null && value !== '' ? value : '—'}
            </p>
        </div>
    );
}

type Props = Readonly<{
    asset: Asset;
    trigger?: ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}>;

export function AssetDetailDialog({
    asset,
    trigger,
    open: controlledOpen,
    onOpenChange,
}: Props) {
    const [internalOpen, setInternalOpen] = useState(false);
    const open = controlledOpen ?? internalOpen;
    const setOpen = onOpenChange ?? setInternalOpen;

    const customers = useCustomersStore((s) => s.items);
    const workOrders = useWorkOrdersStore((s) => s.items);

    const customer = findCustomerByName(customers, asset.customer);
    const location = customer?.locations?.find(
        (l) => l.id === asset.locationId,
    );
    const deliveryPoint = location?.deliveryPoints.find(
        (d) => d.id === asset.deliveryPointId,
    );

    const relatedOrders = workOrders.filter(
        (wo) => wo.customer === asset.customer,
    );

    return (
        <Drawer open={open} onOpenChange={setOpen}>
            {trigger && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
            <DrawerContent className="max-w-xl sm:max-w-2xl">
                <DrawerHeader>
                    <DrawerTitle>{asset.name}</DrawerTitle>
                </DrawerHeader>

                <DrawerBody className="space-y-6">
                    {/* Photo */}
                    <AssetImagesDrawer
                        asset={asset}
                        trigger={
                            <button
                                type="button"
                                className="group relative flex h-52 w-full cursor-pointer items-end overflow-hidden rounded-xl p-5 text-left text-white"
                            >
                                <AssetImage
                                    asset={asset}
                                    className="absolute inset-0 h-full w-full transition-transform duration-300 group-hover:scale-105"
                                />
                                {/* scrim so the overlaid text stays legible on any photo */}
                                <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent" />
                                <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm transition-colors group-hover:bg-black/75">
                                    <Images size={13} />
                                    All Images
                                </span>
                                <div className="relative">
                                    <Badge variant={statusVariant[asset.status]}>
                                        {asset.status}
                                    </Badge>
                                    <p className="mt-2 text-lg font-semibold">
                                        {asset.manufacturer} {asset.model}
                                    </p>
                                    <p className="text-sm text-white/80">
                                        {asset.category} · {asset.serial}
                                    </p>
                                </div>
                            </button>
                        }
                    />

                    {/* Health */}
                    <div className="rounded-2xl bg-[color-mix(in_srgb,var(--text-secondary)_7%,var(--surface))] p-5">
                        <div className="mb-1.5 flex items-center justify-between text-sm">
                            <span className="font-medium text-(--text-primary)">
                                Health
                            </span>
                            <span className="text-(--text-secondary)">
                                {asset.health}%
                            </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-background">
                            <div
                                className="h-2.5 rounded-full transition-all"
                                style={{
                                    width: `${asset.health}%`,
                                    backgroundColor: healthColor(asset.health),
                                }}
                            />
                        </div>
                    </div>

                    {/* Place hierarchy */}
                    <div className="rounded-2xl bg-[color-mix(in_srgb,var(--text-secondary)_7%,var(--surface))] p-5">
                        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-(--text-secondary)">
                            Installed Location
                        </p>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                                    <Building2 size={16} />
                                </span>
                                <div>
                                    <p className="text-sm font-medium text-(--text-primary)">
                                        {asset.customer}
                                    </p>
                                    <p className="text-xs text-(--text-secondary)">
                                        Customer
                                    </p>
                                </div>
                            </div>

                            {location && (
                                <div className="flex items-center gap-3 border-l border-dashed border-(--border) pl-3.5 ml-4">
                                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                                        <MapPin size={16} />
                                    </span>
                                    <div>
                                        <p className="text-sm font-medium text-(--text-primary)">
                                            {location.name}
                                        </p>
                                        <p className="text-xs text-(--text-secondary)">
                                            {location.address}, {location.city}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {deliveryPoint && (
                                <div className="flex items-center gap-3 border-l border-dashed border-(--border) pl-3.5 ml-4">
                                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                                        <Navigation size={16} />
                                    </span>
                                    <div>
                                        <p className="text-sm font-medium text-(--text-primary)">
                                            {deliveryPoint.name}
                                        </p>
                                        <p className="text-xs text-(--text-secondary)">
                                            Delivery Point
                                        </p>
                                    </div>
                                </div>
                            )}

                            {!location && (
                                <p className="text-sm text-(--text-secondary)">
                                    No specific location assigned.
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Specs */}
                    <div className="space-y-4 rounded-2xl bg-[color-mix(in_srgb,var(--text-secondary)_7%,var(--surface))] p-5">
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                            <Spec label="Manufacturer" value={asset.manufacturer} />
                            <Spec label="Model" value={asset.model} />
                            <Spec label="Serial" value={asset.serial} />
                            <Spec label="Warranty" value={asset.warranty} />
                            <Spec label="Purchased" value={asset.purchaseDate} />
                            <Spec label="Next Service" value={asset.nextServiceDate} />
                        </div>

                        {asset.notes && (
                            <div>
                                <p className="text-xs uppercase tracking-wide text-(--text-secondary)">
                                    Notes
                                </p>
                                <p className="mt-1 text-sm text-(--text-primary)">
                                    {asset.notes}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Related work orders */}
                    <div className="rounded-2xl bg-[color-mix(in_srgb,var(--text-secondary)_7%,var(--surface))] p-5">
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-(--text-secondary)">
                            Related Work Orders ({relatedOrders.length})
                        </p>
                        {relatedOrders.length === 0 ? (
                            <p className="text-sm text-(--text-secondary)">
                                No work orders for this customer.
                            </p>
                        ) : (
                            <div className="space-y-2">
                                {relatedOrders.slice(0, 5).map((wo) => (
                                    <div
                                        key={wo.id}
                                        className="flex items-center justify-between rounded-lg border border-(--border) px-3 py-2 text-sm"
                                    >
                                        <span className="font-medium text-(--text-primary)">
                                            {wo.workOrderNo || wo.id}
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <Badge
                                                variant={
                                                    priorityVariant[wo.priority]
                                                }
                                            >
                                                {wo.priority}
                                            </Badge>
                                            <Badge
                                                variant={
                                                    woStatusVariant[wo.status]
                                                }
                                            >
                                                {wo.status}
                                            </Badge>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Equipment Documents & Manuals */}
                    <div className="rounded-2xl bg-[color-mix(in_srgb,var(--text-secondary)_7%,var(--surface))] p-5">
                        <AttachmentsManager
                            entityType="asset"
                            entityId={asset.id}
                            title="Manuals & Documents"
                            defaultType="manual"
                        />
                    </div>
                </DrawerBody>
            </DrawerContent>
        </Drawer>
    );
}
