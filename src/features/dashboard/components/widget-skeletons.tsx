'use client';

import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton/skeleton';

import { DashboardKpiGrid } from './dashboard-kpi-grid/dashboard-kpi-grid';

/**
 * Placeholders for the dashboard widgets. Each one mirrors the real widget's
 * body only — the enclosing DashboardSection (title + subtitle) stays rendered
 * so headings never pop in and out while data loads.
 */

/** Gauge/donut chart beside a legend column, e.g. SLA Performance. */
export function ChartWithLegendSkeleton({
    legendRows = 5,
    height = 220,
}: Readonly<{
    legendRows?: number;
    height?: number;
}>) {
    return (
        <div className="grid grid-cols-[380px_1fr] items-center gap-6">
            <div className="flex items-center justify-center" style={{ height }}>
                <Skeleton
                    className="aspect-square rounded-full"
                    style={{ height: height * 0.8 }}
                />
            </div>

            <div className="space-y-3">
                {Array.from({ length: legendRows }).map((_, i) => (
                    <div key={i} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Skeleton className="h-3 w-3 rounded-full" />
                            <Skeleton className="h-4 w-24" />
                        </div>
                        <Skeleton className="h-4 w-8" />
                    </div>
                ))}

                <div className="mt-5 space-y-2 border-t pt-4">
                    <div className="flex justify-between">
                        <Skeleton className="h-4 w-16" />
                        <Skeleton className="h-4 w-10" />
                    </div>
                    <div className="flex justify-between">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-4 w-10" />
                    </div>
                </div>
            </div>
        </div>
    );
}

/** Plain chart body with no legend, e.g. Work Order Status, Priority Breakdown. */
export function ChartSkeleton({ height = 260 }: Readonly<{ height?: number }>) {
    return (
        <div
            className="flex items-center justify-center"
            style={{ height }}
        >
            <Skeleton
                className="aspect-square rounded-full"
                style={{ height: height * 0.75 }}
            />
        </div>
    );
}

/** Stacked rows of icon + two lines + value, e.g. Needs Attention. */
export function ListSkeleton({ rows = 4 }: Readonly<{ rows?: number }>) {
    return (
        <div className="flex h-full flex-col gap-2">
            {Array.from({ length: rows }).map((_, i) => (
                <div
                    key={i}
                    className="flex items-center gap-3 rounded-xl border border-(--border) p-3.5"
                >
                    <Skeleton className="h-9 w-9 shrink-0 rounded-lg" />
                    <div className="min-w-0 flex-1 space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-40" />
                    </div>
                    <Skeleton className="h-6 w-8" />
                </div>
            ))}
        </div>
    );
}

/** Header row plus body rows, e.g. Recent Work Orders. */
export function TableSkeleton({
    rows = 5,
    columns = 5,
}: Readonly<{
    rows?: number;
    columns?: number;
}>) {
    return (
        <div className="space-y-3">
            <div
                className="grid gap-4 border-b border-(--border) pb-3"
                style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
            >
                {Array.from({ length: columns }).map((_, i) => (
                    <Skeleton key={i} className="h-3.5 w-20" />
                ))}
            </div>

            {Array.from({ length: rows }).map((_, r) => (
                <div
                    key={r}
                    className="grid gap-4"
                    style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
                >
                    {Array.from({ length: columns }).map((_, c) => (
                        <Skeleton key={c} className="h-4 w-full max-w-[120px]" />
                    ))}
                </div>
            ))}
        </div>
    );
}

/** The four KPI cards above the widget grid. */
export function KpiGridSkeleton({ cards = 4 }: Readonly<{ cards?: number }>) {
    return (
        <DashboardKpiGrid>
            {Array.from({ length: cards }).map((_, i) => (
                <Card key={i}>
                    <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1 space-y-3">
                            <Skeleton className="h-3.5 w-28" />
                            <Skeleton className="h-8 w-20" />
                            <Skeleton className="h-3 w-24" />
                        </div>
                        <Skeleton className="h-10 w-10 rounded-xl" />
                    </div>
                </Card>
            ))}
        </DashboardKpiGrid>
    );
}
