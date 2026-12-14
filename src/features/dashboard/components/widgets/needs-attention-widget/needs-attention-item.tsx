'use client';

import { cn } from '@/lib/cn';

import type { NeedsAttentionItem as Item } from './needs-attention-widget.types';

type Props = Readonly<{
    item: Item;
}>;

/**
 * Compact list row styled to match the Recent Work Orders widget: a left icon
 * chip, title + description, and the count on the right. Severity is carried by
 * the icon/count colour and a soft outline rather than a filled background.
 */
const SEVERITY: Record<
    Item['severity'],
    { border: string; ring: string; text: string; hover: string }
> = {
    danger: {
        border: 'border-[color-mix(in_srgb,var(--danger)_35%,transparent)]',
        ring: 'ring-[color-mix(in_srgb,var(--danger)_45%,transparent)]',
        text: 'text-danger',
        hover: 'hover:bg-[color-mix(in_srgb,var(--danger)_10%,var(--surface))]',
    },
    warning: {
        border: 'border-[color-mix(in_srgb,var(--warning)_35%,transparent)]',
        ring: 'ring-[color-mix(in_srgb,var(--warning)_45%,transparent)]',
        text: 'text-warning',
        hover: 'hover:bg-[color-mix(in_srgb,var(--warning)_10%,var(--surface))]',
    },
    info: {
        border: 'border-[color-mix(in_srgb,var(--info)_35%,transparent)]',
        ring: 'ring-[color-mix(in_srgb,var(--info)_45%,transparent)]',
        text: 'text-[var(--info)]',
        hover: 'hover:bg-[color-mix(in_srgb,var(--info)_10%,var(--surface))]',
    },
};

export function NeedsAttentionItem({ item }: Props) {
    const Icon = item.icon;
    const meta = SEVERITY[item.severity];

    return (
        <div
            className={cn(
                'group flex flex-1 items-center gap-3 rounded-xl border bg-(--surface-muted)',
                'px-3.5 py-3 transition-all duration-150',
                meta.border,
                meta.hover,
            )}
        >
            <span
                className={cn(
                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1',
                    meta.ring,
                    meta.text,
                )}
            >
                <Icon className="size-4" />
            </span>

            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-(--text-primary)">
                    {item.title}
                </p>
                <p className="truncate text-xs text-(--text-secondary)">
                    {item.description}
                </p>
            </div>

            <span className={cn('shrink-0 text-lg font-bold tabular-nums', meta.text)}>
                {item.value}
            </span>
        </div>
    );
}
