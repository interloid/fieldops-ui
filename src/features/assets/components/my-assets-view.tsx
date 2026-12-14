'use client';

import { Boxes, ShieldCheck, Wrench } from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/ui/stat-card';
import { useMounted } from '@/hooks/use-mounted';
import { useAssetsStore } from '@/store/assets-store';

import { AssetDetailDialog } from './asset-detail-dialog';
import { AssetImage } from './asset-image';
import { AssetImagesDrawer } from './asset-images-drawer';
import type { Asset, AssetStatus } from '../data/assets';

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

function AssetCard({ asset }: Readonly<{ asset: Asset }>) {
    return (
        <Card className="space-y-3 overflow-hidden pt-0">
            <AssetImagesDrawer
                asset={asset}
                trigger={
                    <button
                        type="button"
                        className="group relative -mx-6 block h-32 w-[calc(100%+3rem)] cursor-pointer overflow-hidden"
                        aria-label={`View all images for ${asset.name}`}
                    >
                        <AssetImage
                            asset={asset}
                            className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                        />
                    </button>
                }
            />
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <AssetDetailDialog
                        asset={asset}
                        trigger={
                            <button className="truncate text-left text-sm font-semibold text-(--text-primary) transition-colors hover:text-primary hover:underline">
                                {asset.name}
                            </button>
                        }
                    />
                    <p className="text-xs text-(--text-secondary)">
                        {asset.category ?? 'Asset'} · {asset.serial}
                    </p>
                </div>
                <Badge variant={statusVariant[asset.status]}>
                    {asset.status}
                </Badge>
            </div>

            <div className="flex items-center gap-2 text-xs text-(--text-secondary)">
                <span className="h-1.5 flex-1 rounded-full bg-background">
                    <span
                        className="block h-1.5 rounded-full"
                        style={{
                            width: `${asset.health}%`,
                            backgroundColor: healthColor(asset.health),
                        }}
                    />
                </span>
                {asset.health}% health
            </div>

            {asset.location && (
                <p className="text-xs text-(--text-secondary)">
                    {asset.location}
                </p>
            )}
        </Card>
    );
}

export function MyAssetsView({ customerName }: Readonly<{ customerName: string }>) {
    const mounted = useMounted();
    const assets = useAssetsStore((s) => s.items);

    if (!mounted) {
        return <Skeleton className="h-105 w-full" />;
    }

    const mine = assets.filter((a) => a.customer === customerName);
    const operational = mine.filter((a) => a.status === 'Operational').length;
    const needsService = mine.filter(
        (a) => a.status !== 'Operational',
    ).length;

    return (
        <div className="space-y-6">
            <div style={autoGridStyle(220)}>
                <StatCard
                    title="Total Assets"
                    value={String(mine.length)}
                    icon={Boxes}
                    showChart={false}
                />
                <StatCard
                    title="Operational"
                    value={String(operational)}
                    icon={ShieldCheck}
                    showChart={false}
                />
                <StatCard
                    title="Needs Attention"
                    value={String(needsService)}
                    icon={Wrench}
                    showChart={false}
                />
            </div>

            {mine.length === 0 ? (
                <Card>
                    <p className="py-10 text-center text-sm text-(--text-secondary)">
                        No assets on file yet. Contact your account manager to
                        get your equipment registered.
                    </p>
                </Card>
            ) : (
                <div style={autoGridStyle(280)}>
                    {mine.map((a) => (
                        <AssetCard key={a.id} asset={a} />
                    ))}
                </div>
            )}
        </div>
    );
}
