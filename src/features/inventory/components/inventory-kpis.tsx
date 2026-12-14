'use client';

import { AlertTriangle, DollarSign, Package, PackageX } from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { StatCard } from '@/components/ui/stat-card';
import { FadeItem, Stagger } from '@/components/ui/motion';
import { useMounted } from '@/hooks/use-mounted';
import { useInventoryStore } from '@/store/inventory-store';
import { stockStatus } from '@/features/inventory/data/inventory';

export function InventoryKpis() {
    const mounted = useMounted();
    const items = useInventoryStore((s) => s.items);

    const low = items.filter((p) => stockStatus(p) === 'Low Stock').length;
    const out = items.filter((p) => stockStatus(p) === 'Out of Stock').length;
    const value = items.reduce((sum, p) => sum + p.quantity * p.unitPrice, 0);
    const v = (val: string) => (mounted ? val : '—');

    const kpis = [
        {
            title: 'Total SKUs',
            value: v(String(items.length)),
            icon: Package,
            chartType: 'bar' as const,
            tone: 'primary' as const,
        },
        {
            title: 'Low Stock',
            value: v(String(low)),
            icon: AlertTriangle,
            tone: 'warning' as const,
            chartType: 'bar' as const,
            change: low > 0 ? `${low} items` : undefined,
        },
        {
            title: 'Out of Stock',
            value: v(String(out)),
            icon: PackageX,
            tone: 'danger' as const,
            chartType: 'bar' as const,
            change: out > 0 ? `-${out} critical` : 'All stocked',
        },
        {
            title: 'Inventory Value',
            value: v(`$${Math.round(value).toLocaleString()}`),
            icon: DollarSign,
            tone: 'success' as const,
            chartType: 'area' as const,
        },
    ];

    return (
        <Stagger style={autoGridStyle(230)}>
            {kpis.map((kpi) => (
                <FadeItem key={kpi.title}>
                    <StatCard {...kpi} showChart={false} />
                </FadeItem>
            ))}
        </Stagger>
    );
}
