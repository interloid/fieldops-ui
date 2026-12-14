import type { ReactNode } from 'react';

export type DashboardSectionProps = Readonly<{
    title: string;
    subtitle?: string;
    actions?: ReactNode;
    children: ReactNode;
    className?: string;
    hover?: boolean;
}>;
