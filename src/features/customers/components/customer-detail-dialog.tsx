'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import {
    Boxes,
    Building2,
    ExternalLink,
    Mail,
    MapPin,
    Navigation,
    Pencil,
    Phone,
    Wrench,
} from 'lucide-react';

import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Drawer,
    DrawerBody,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from '@/components/ui/drawer';
import { OrgAvatar } from '@/components/ui/org-avatar';
import { useAssetsStore } from '@/store/assets-store';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import { AssetDetailDialog } from '@/features/assets/components/asset-detail-dialog';
import { AssetImage } from '@/features/assets/components/asset-image';
import type { AssetStatus } from '@/features/assets/data/assets';
import {
    priorityVariant,
    statusVariant as woStatusVariant,
} from '@/features/work-orders/lib/badges';

import {
    getCustomerLogo,
    type ContractType,
    type Customer,
    type CustomerStatus,
} from '../data/customers';
import { EditCustomerDrawer } from './edit-customer-drawer';

const statusVariant: Record<CustomerStatus, BadgeVariant> = {
    Active: 'success',
    Prospect: 'primary',
    Inactive: 'neutral',
};

const contractVariant: Record<ContractType, BadgeVariant> = {
    Standard: 'neutral',
    Premium: 'warning',
    Enterprise: 'primary',
};

const assetStatusVariant: Record<AssetStatus, BadgeVariant> = {
    Operational: 'success',
    Maintenance: 'warning',
    'Out of Service': 'danger',
};

function healthColor(health: number) {
    if (health >= 80) return 'var(--success)';
    if (health >= 50) return 'var(--warning)';
    return 'var(--danger)';
}

function ContactItem({
    icon: Icon,
    label,
    value,
    href,
}: Readonly<{
    icon: typeof Mail;
    label: string;
    value?: string | null;
    href?: string;
}>) {
    if (!value) return null;
    return (
        <div className="flex items-start gap-2.5">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                <Icon size={14} />
            </span>
            <div className="min-w-0">
                <p className="text-xs uppercase tracking-wide text-(--text-secondary)">
                    {label}
                </p>
                {href ? (
                    <a
                        href={href}
                        className="truncate block text-sm font-medium text-primary hover:underline"
                    >
                        {value}
                    </a>
                ) : (
                    <p className="truncate text-sm font-medium text-(--text-primary)">
                        {value}
                    </p>
                )}
            </div>
        </div>
    );
}

type Props = Readonly<{
    customer: Customer;
    trigger?: ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}>;

export function CustomerDetailDialog({
    customer,
    trigger,
    open: controlledOpen,
    onOpenChange,
}: Props) {
    const [internalOpen, setInternalOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);

    const open = controlledOpen ?? internalOpen;
    const setOpen = onOpenChange ?? setInternalOpen;

    const assets = useAssetsStore((s) => s.items);
    const workOrders = useWorkOrdersStore((s) => s.items);

    const locations = customer.locations ?? [];
    const customerAssets = assets.filter((a) => a.customer === customer.name);
    const customerOrders = workOrders.filter(
        (wo) => wo.customer === customer.name,
    );
    const deliveryPointCount = locations.reduce(
        (sum, l) => sum + (l.deliveryPoints?.length ?? 0),
        0,
    );

    return (
        <>
            <Drawer open={open} onOpenChange={setOpen}>
                {trigger && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
                <DrawerContent className="max-w-2xl sm:max-w-3xl">
                    <DrawerHeader>
                        <DrawerTitle className="sr-only">
                            {customer.name} Details
                        </DrawerTitle>
                    </DrawerHeader>

                    <DrawerBody className="space-y-6">
                        {/* Header Profile Section */}
                        <div className="rounded-xl border border-(--border-subtle) bg-(--surface-muted) p-5">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div className="flex items-center gap-4">
                                    <OrgAvatar
                                        name={customer.name}
                                        logoUrl={
                                            customer.logoUrl ??
                                            getCustomerLogo(customer.name)
                                        }
                                        size={56}
                                        className="shadow-xs"
                                    />
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="text-xl font-bold text-(--text-primary)">
                                                {customer.name}
                                            </h2>
                                            <Badge
                                                variant={
                                                    statusVariant[
                                                        customer.status
                                                    ]
                                                }
                                            >
                                                {customer.status}
                                            </Badge>
                                            <Badge
                                                variant={
                                                    contractVariant[
                                                        customer.contractType
                                                    ]
                                                }
                                            >
                                                {customer.contractType}
                                            </Badge>
                                        </div>
                                        <p className="mt-1 text-sm text-(--text-secondary)">
                                            {customer.industry}
                                            {customer.city && ` · ${customer.city}`}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        leftIcon={<Pencil size={14} />}
                                        onClick={() => setEditOpen(true)}
                                    >
                                        Edit
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        asChild
                                    >
                                        <Link
                                            href={`/customers/detail?id=${customer.id}`}
                                            className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline"
                                        >
                                            Full Page
                                            <ExternalLink size={13} />
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        </div>

                        {/* KPI Summary Cards */}
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            <div className="rounded-xl border border-(--border-subtle) bg-surface p-3.5">
                                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-(--text-secondary)">
                                    <MapPin size={13} className="text-primary" />
                                    Sites
                                </p>
                                <p className="mt-1 text-2xl font-bold text-(--text-primary)">
                                    {locations.length}
                                </p>
                            </div>
                            <div className="rounded-xl border border-(--border-subtle) bg-surface p-3.5">
                                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-(--text-secondary)">
                                    <Navigation size={13} className="text-primary" />
                                    Delivery Points
                                </p>
                                <p className="mt-1 text-2xl font-bold text-(--text-primary)">
                                    {deliveryPointCount}
                                </p>
                            </div>
                            <div className="rounded-xl border border-(--border-subtle) bg-surface p-3.5">
                                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-(--text-secondary)">
                                    <Boxes size={13} className="text-primary" />
                                    Assets
                                </p>
                                <p className="mt-1 text-2xl font-bold text-(--text-primary)">
                                    {customerAssets.length}
                                </p>
                            </div>
                            <div className="rounded-xl border border-(--border-subtle) bg-surface p-3.5">
                                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-(--text-secondary)">
                                    <Wrench size={13} className="text-primary" />
                                    Work Orders
                                </p>
                                <p className="mt-1 text-2xl font-bold text-(--text-primary)">
                                    {customerOrders.length}
                                </p>
                            </div>
                        </div>

                        {/* Contact Information */}
                        <div className="rounded-xl border border-(--border) p-4">
                            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-(--text-secondary)">
                                Contact Information
                            </p>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <ContactItem
                                    icon={Building2}
                                    label="Primary Contact"
                                    value={customer.contactName}
                                />
                                <ContactItem
                                    icon={Mail}
                                    label="Email Address"
                                    value={customer.email}
                                    href={`mailto:${customer.email}`}
                                />
                                <ContactItem
                                    icon={Phone}
                                    label="Phone Number"
                                    value={customer.phone}
                                    href={`tel:${customer.phone}`}
                                />
                                <ContactItem
                                    icon={MapPin}
                                    label="Location / Address"
                                    value={
                                        [customer.address, customer.city]
                                            .filter(Boolean)
                                            .join(', ') || '—'
                                    }
                                />
                            </div>
                        </div>

                        {/* Sites & Delivery Points */}
                        <div className="rounded-xl border border-(--border) p-4">
                            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-(--text-secondary)">
                                Locations & Sites ({locations.length})
                            </p>
                            {locations.length === 0 ? (
                                <p className="text-sm text-(--text-secondary)">
                                    No locations or sites registered.
                                </p>
                            ) : (
                                <div className="space-y-3">
                                    {locations.map((loc) => (
                                        <div
                                            key={loc.id}
                                            className="rounded-lg border border-(--border-subtle) bg-(--surface-muted) p-3"
                                        >
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                                                        <MapPin size={14} />
                                                    </span>
                                                    <div>
                                                        <p className="text-sm font-semibold text-(--text-primary)">
                                                            {loc.name}
                                                        </p>
                                                        <p className="text-xs text-(--text-secondary)">
                                                            {loc.address}
                                                            {loc.address && ', '}
                                                            {loc.city}
                                                        </p>
                                                    </div>
                                                </div>
                                                <span className="text-xs text-(--text-secondary)">
                                                    {loc.deliveryPoints.length} points
                                                </span>
                                            </div>

                                            {loc.deliveryPoints.length > 0 && (
                                                <div className="mt-2.5 flex flex-wrap gap-1.5 pl-9">
                                                    {loc.deliveryPoints.map((dp) => (
                                                        <span
                                                            key={dp.id}
                                                            className="inline-flex items-center gap-1 rounded-md bg-surface px-2 py-0.5 text-xs text-(--text-secondary) border border-(--border-subtle)"
                                                        >
                                                            <Navigation
                                                                size={11}
                                                                className="text-primary"
                                                            />
                                                            {dp.name}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Associated Assets */}
                        <div>
                            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-(--text-secondary)">
                                Associated Assets ({customerAssets.length})
                            </p>
                            {customerAssets.length === 0 ? (
                                <p className="text-sm text-(--text-secondary)">
                                    No assets assigned to this customer.
                                </p>
                            ) : (
                                <div className="space-y-2">
                                    {customerAssets.slice(0, 5).map((asset) => (
                                        <div
                                            key={asset.id}
                                            className="flex items-center justify-between gap-3 rounded-lg border border-(--border-subtle) px-3 py-2"
                                        >
                                            <div className="flex min-w-0 items-center gap-3">
                                                <AssetImage
                                                    asset={asset}
                                                    className="h-8 w-11 shrink-0 rounded-md shadow-xs object-cover"
                                                />
                                                <div className="min-w-0">
                                                    <AssetDetailDialog
                                                        asset={asset}
                                                        trigger={
                                                            <button className="truncate text-left text-sm font-medium text-(--text-primary) transition-colors hover:text-primary hover:underline cursor-pointer">
                                                                {asset.name}
                                                            </button>
                                                        }
                                                    />
                                                    <p className="text-xs text-(--text-secondary)">
                                                        {asset.category} · {asset.serial}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex shrink-0 items-center gap-3">
                                                <span className="flex items-center gap-1.5 text-xs text-(--text-secondary)">
                                                    <span className="h-1.5 w-12 rounded-full bg-background">
                                                        <span
                                                            className="block h-1.5 rounded-full"
                                                            style={{
                                                                width: `${asset.health}%`,
                                                                backgroundColor: healthColor(asset.health),
                                                            }}
                                                        />
                                                    </span>
                                                    {asset.health}%
                                                </span>
                                                <Badge variant={assetStatusVariant[asset.status]}>
                                                    {asset.status}
                                                </Badge>
                                            </div>
                                        </div>
                                    ))}
                                    {customerAssets.length > 5 && (
                                        <p className="text-xs text-center text-(--text-secondary) pt-1">
                                            + {customerAssets.length - 5} more assets
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Recent Work Orders */}
                        <div>
                            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-(--text-secondary)">
                                Recent Work Orders ({customerOrders.length})
                            </p>
                            {customerOrders.length === 0 ? (
                                <p className="text-sm text-(--text-secondary)">
                                    No work orders found for this customer.
                                </p>
                            ) : (
                                <div className="space-y-2">
                                    {customerOrders.slice(0, 5).map((wo) => (
                                        <div
                                            key={wo.id}
                                            className="flex items-center justify-between rounded-lg border border-(--border-subtle) px-3 py-2 text-sm"
                                        >
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium text-(--text-primary)">
                                                    {wo.workOrderNo || wo.id}
                                                </span>
                                                {wo.serviceType && (
                                                    <span className="text-xs text-(--text-secondary)">
                                                        · {wo.serviceType}
                                                    </span>
                                                )}
                                            </div>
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
                    </DrawerBody>
                </DrawerContent>
            </Drawer>

            <EditCustomerDrawer
                customer={customer}
                open={editOpen}
                onOpenChange={setEditOpen}
            />
        </>
    );
}
