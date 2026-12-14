'use client';

import { Boxes, MapPin, Navigation } from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/ui/stat-card';
import { useMounted } from '@/hooks/use-mounted';
import { useAssetsStore } from '@/store/assets-store';
import { useCustomersStore } from '@/store/customers-store';

import { AssetDetailDialog } from '@/features/assets/components/asset-detail-dialog';
import { AssetImage } from '@/features/assets/components/asset-image';
import type { Asset, AssetStatus } from '@/features/assets/data/assets';
import { findCustomerByName } from '../data/customers';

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

function AssetRow({ asset }: Readonly<{ asset: Asset }>) {
    return (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-(--border-subtle) px-3 py-2">
            <div className="flex min-w-0 items-center gap-3">
                <AssetImage
                    asset={asset}
                    className="h-9 w-12 shrink-0 rounded-md shadow-sm"
                />
                <div className="min-w-0">
                    <AssetDetailDialog
                        asset={asset}
                        trigger={
                            <button className="truncate text-left text-sm font-medium text-(--text-primary) transition-colors hover:text-primary hover:underline">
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
    );
}

export function CustomerSitesView({ customerName }: Readonly<{ customerName: string }>) {
    const mounted = useMounted();
    const customers = useCustomersStore((s) => s.items);
    const assets = useAssetsStore((s) => s.items);

    if (!mounted) {
        return <Skeleton className="h-105 w-full" />;
    }

    const customer = findCustomerByName(customers, customerName);
    const locations = customer?.locations ?? [];
    const customerAssets = assets.filter((a) => a.customer === customerName);
    const deliveryPointCount = locations.reduce(
        (sum, l) => sum + l.deliveryPoints.length,
        0,
    );
    const unplacedAssets = customerAssets.filter(
        (a) => !locations.some((l) => l.id === a.locationId),
    );

    return (
        <div className="space-y-6">
            <div style={autoGridStyle(220)}>
                <StatCard title="Locations" value={String(locations.length)} icon={MapPin} />
                <StatCard title="Delivery Points" value={String(deliveryPointCount)} icon={Navigation} />
                <StatCard title="Assets" value={String(customerAssets.length)} icon={Boxes} />
            </div>

            {locations.length === 0 && customerAssets.length === 0 ? (
                <Card>
                    <p className="py-10 text-center text-sm text-(--text-secondary)">
                        No sites or assets on file yet. Contact your account
                        manager to get set up.
                    </p>
                </Card>
            ) : (
                <div className="space-y-4">
                    {locations.map((location) => {
                        const locationAssets = customerAssets.filter(
                            (a) => a.locationId === location.id,
                        );
                        return (
                            <Card key={location.id} className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <span className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                                        <MapPin size={18} />
                                    </span>
                                    <div>
                                        <p className="font-semibold text-(--text-primary)">
                                            {location.name}
                                        </p>
                                        <p className="text-sm text-(--text-secondary)">
                                            {location.address}
                                            {location.address && ', '}
                                            {location.city}
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-(--text-secondary)">
                                        Delivery Points (
                                        {location.deliveryPoints.length})
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {location.deliveryPoints.map((dp) => (
                                            <span
                                                key={dp.id}
                                                className="inline-flex items-center gap-1.5 rounded-full bg-[color-mix(in_srgb,var(--text-secondary)_12%,transparent)] px-2.5 py-1 text-xs text-(--text-primary)"
                                            >
                                                <Navigation
                                                    size={11}
                                                    className="text-primary"
                                                />
                                                {dp.name}
                                            </span>
                                        ))}
                                        {location.deliveryPoints.length === 0 && (
                                            <span className="text-xs text-(--text-secondary)">
                                                No delivery points
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-(--text-secondary)">
                                        <Boxes size={13} />
                                        Assets ({locationAssets.length})
                                    </p>
                                    {locationAssets.length === 0 ? (
                                        <p className="text-xs text-(--text-secondary)">
                                            No assets at this location.
                                        </p>
                                    ) : (
                                        <div className="space-y-2">
                                            {locationAssets.map((a) => (
                                                <AssetRow key={a.id} asset={a} />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </Card>
                        );
                    })}

                    {unplacedAssets.length > 0 && (
                        <Card className="space-y-3">
                            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-(--text-secondary)">
                                <Boxes size={13} />
                                Other Assets ({unplacedAssets.length})
                            </p>
                            <div className="space-y-2">
                                {unplacedAssets.map((a) => (
                                    <AssetRow key={a.id} asset={a} />
                                ))}
                            </div>
                        </Card>
                    )}
                </div>
            )}
        </div>
    );
}
