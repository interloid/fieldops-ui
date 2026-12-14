'use client';

import { Building2, CircleCheck, Crown, UserPlus } from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { StatCard } from '@/components/ui/stat-card';
import { FadeItem, Stagger } from '@/components/ui/motion';
import { useMounted } from '@/hooks/use-mounted';
import { useCustomersStore } from '@/store/customers-store';

export function CustomersKpis() {
    const mounted = useMounted();
    const items = useCustomersStore((s) => s.items);

    const active = items.filter((c) => c.status === 'Active').length;
    const prospects = items.filter((c) => c.status === 'Prospect').length;
    const enterprise = items.filter(
        (c) => c.contractType === 'Enterprise',
    ).length;
    const v = (value: string) => (mounted ? value : '—');

    const kpis = [
        { title: 'Total Customers', value: v(String(items.length)), icon: Building2, tone: 'primary' as const },
        { title: 'Active', value: v(String(active)), icon: CircleCheck, tone: 'success' as const },
        { title: 'Enterprise', value: v(String(enterprise)), icon: Crown, tone: 'info' as const },
        { title: 'Prospects', value: v(String(prospects)), icon: UserPlus, tone: 'warning' as const },
    ];

    return (
        <Stagger style={autoGridStyle(230)}>
            {kpis.map((kpi) => (
                <FadeItem key={kpi.title}>
                    <StatCard {...kpi} />
                </FadeItem>
            ))}
        </Stagger>
    );
}
