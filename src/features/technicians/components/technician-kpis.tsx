'use client';

import { CircleCheck, UserCheck, Users } from 'lucide-react';

import { StatCard } from '@/components/ui/stat-card';
import { FadeItem, Stagger } from '@/components/ui/motion';
import { autoGridStyle } from '@/components/ui/auto-grid';
import { useMounted } from '@/hooks/use-mounted';
import { useTechniciansStore } from '@/store/technicians-store';

export function TechnicianKpis() {
  const mounted = useMounted();
  const items = useTechniciansStore((s) => s.items);

  const available = items.filter((t) => t.status === 'Available').length;
  const onJob = items.filter((t) => t.status === 'On Job').length;

  const v = (value: string) => (mounted ? value : '—');

  const kpis = [
    {
      title: 'Total Technicians',
      value: v(String(items.length)),
      icon: Users,
      tone: 'primary' as const,
    },
    {
      title: 'Available Now',
      value: v(String(available)),
      icon: UserCheck,
      tone: 'success' as const,
    },
    {
      title: 'On Job',
      value: v(String(onJob)),
      icon: CircleCheck,
      tone: 'info' as const,
    },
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
