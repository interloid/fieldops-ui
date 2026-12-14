import type { LucideIcon } from 'lucide-react';

export type NeedsAttentionItem = {
    id: string;
    title: string;
    value: number;
    description: string;
    icon: LucideIcon;
    severity: 'danger' | 'warning' | 'info';
};
