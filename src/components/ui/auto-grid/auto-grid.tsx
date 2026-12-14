import type { CSSProperties, ReactNode } from 'react';

import { cn } from '@/lib/cn';

/**
 * Reusable fluid-grid style for use on any container (e.g. animated wrappers).
 *
 * `fill` controls how partly-filled rows behave:
 * - `auto-fit` (default) collapses empty tracks, so a few items stretch to fill
 *   the row — ideal for KPI strips that should span the full width.
 * - `auto-fill` keeps the empty tracks, so items stay at their natural column
 *   width instead of ballooning — use it for card lists that can filter down to
 *   a single card.
 */
export function autoGridStyle(
    min = 260,
    gap = '14px',
    fill: 'auto-fit' | 'auto-fill' = 'auto-fit',
): CSSProperties {
    return {
        display: 'grid',
        gap,
        gridTemplateColumns: `repeat(${fill}, minmax(min(${min}px, 100%), 1fr))`,
    };
}

type AutoGridProps = Readonly<{
    children: ReactNode;
    /** Minimum column width before wrapping (px). */
    min?: number;
    /** Max columns to cap density on ultrawide / 4K. */
    maxColumns?: number;
    className?: string;
    style?: CSSProperties;
}>;

/**
 * Responsive grid that fills available width using auto-fit + minmax,
 * so it scales smoothly from mobile to 4K without fixed breakpoints.
 * `maxColumns` caps how dense it gets on very wide screens.
 */
export function AutoGrid({
    children,
    min = 260,
    maxColumns,
    className,
    style,
}: AutoGridProps) {
    const gridStyle: CSSProperties = {
        ...autoGridStyle(min),
        ...(maxColumns
            ? { maxWidth: `calc(${maxColumns} * (${min}px + 1.5rem))` }
            : null),
        ...style,
    };

    return (
        <div className={cn(className)} style={gridStyle}>
            {children}
        </div>
    );
}
