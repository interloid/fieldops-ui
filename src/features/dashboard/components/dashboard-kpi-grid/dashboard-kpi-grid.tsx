'use client';

import type { ReactNode } from 'react';

import { Stagger } from '@/components/ui/motion';

type DashboardKpiGridProps = Readonly<{
    children: ReactNode;
}>;

export function DashboardKpiGrid({
    children,
}: DashboardKpiGridProps) {
    return (
        <Stagger
            className="
                grid
                gap-4
                grid-cols-1
                sm:grid-cols-2
                xl:grid-cols-4
            "
        >
            {children}
        </Stagger>
    );
}