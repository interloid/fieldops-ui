import type { CSSProperties } from 'react';

/** Brand-aligned palette for multi-series charts. */
export const CHART_COLORS = [
    '#009797',
    '#14b8b8',
    '#0b525b',
    '#f59e0b',
    '#6366f1',
    '#ef4444',
];

export const axisProps = {
    tickLine: false,
    axisLine: false,
    tick: { fill: 'var(--text-secondary)', fontSize: 12 },
} as const;

export const gridProps = {
    strokeDasharray: '4 4',
    stroke: 'var(--border)',
    vertical: false,
} as const;

export const tooltipContentStyle: CSSProperties = {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: '0.75rem',
    boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
    color: 'var(--text-primary)',
    fontSize: '0.8rem',
};

export const tooltipCursor = {
    fill: 'color-mix(in srgb, var(--primary) 8%, transparent)',
};
