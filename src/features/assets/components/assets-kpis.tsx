'use client';

import { Boxes, CircleCheck, Wrench, XCircle } from 'lucide-react';

import { StatCard } from '@/components/ui/stat-card';
import { FadeItem, Stagger } from '@/components/ui/motion';
import { autoGridStyle } from '@/components/ui/auto-grid';
import { useMounted } from '@/hooks/use-mounted';
import { useAssetsStore } from '@/store/assets-store';

export function AssetsKpis() {
    const mounted = useMounted();
    const items = useAssetsStore((s) => s.items);

    const count = (status: string) => items.filter((a) => a.status === status).length;
    const v = (value: string) => (mounted ? value : '—');

    const kpis = [
        { title: 'Total Assets', value: v(String(items.length)), icon: Boxes },
        { title: 'Operational', value: v(String(count('Operational'))), icon: CircleCheck },
        { title: 'Under Maintenance', value: v(String(count('Maintenance'))), icon: Wrench },
        { title: 'Out of Service', value: v(String(count('Out of Service'))), icon: XCircle },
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
