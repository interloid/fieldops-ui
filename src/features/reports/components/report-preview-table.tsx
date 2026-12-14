'use client';

import { Skeleton } from '@/components/ui/skeleton/skeleton';
import { cn } from '@/lib/cn';

import type { ReportColumn } from '../data/report-sources';
import type { ReportRow } from '../lib/use-report-rows';

type Props = Readonly<{
    columns: ReportColumn[];
    rows: ReportRow[];
    /** Rows rendered on screen; the export still covers the full result set. */
    limit?: number;
    loading?: boolean;
}>;

function cellText(value: unknown): string {
    if (value == null || value === '') return '—';
    if (Array.isArray(value)) return value.join('; ');
    return String(value);
}

export function ReportPreviewTable({
    columns,
    rows,
    limit = 10,
    loading = false,
}: Props) {
    if (loading) {
        return (
            <div className="space-y-3">
                {Array.from({ length: 6 }).map((_, i) => (
                    <Skeleton key={i} className="h-9 w-full" />
                ))}
            </div>
        );
    }

    if (columns.length === 0) {
        return (
            <p className="py-10 text-center text-sm text-(--text-secondary)">
                Select at least one column to preview this report.
            </p>
        );
    }

    if (rows.length === 0) {
        return (
            <p className="py-10 text-center text-sm text-(--text-secondary)">
                No rows match the current filters.
            </p>
        );
    }

    const visible = rows.slice(0, limit);

    return (
        <div className="space-y-3">
            <div className="overflow-x-auto rounded-xl border border-(--border) bg-surface shadow-[var(--shadow-md)] hover:shadow-[var(--shadow-hover)] hover:border-[var(--border-primary)] transition-[border-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]">
                <table className="w-full min-w-max text-sm">
                    <thead>
                        <tr className="border-b border-(--border) bg-[color-mix(in_srgb,var(--text-secondary)_6%,transparent)]">
                            {columns.map((c) => (
                                <th
                                    key={c.key}
                                    className={cn(
                                        'whitespace-nowrap px-3 py-2.5 text-xs font-semibold text-(--text-secondary)',
                                        c.numeric ? 'text-right' : 'text-left',
                                    )}
                                >
                                    {c.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {visible.map((row, i) => (
                            <tr
                                key={i}
                                className="border-b border-(--border) last:border-0"
                            >
                                {columns.map((c) => (
                                    <td
                                        key={c.key}
                                        className={cn(
                                            'max-w-[260px] truncate px-3 py-2.5 text-(--text-primary)',
                                            c.numeric &&
                                                'text-right tabular-nums',
                                        )}
                                        title={cellText(row[c.key])}
                                    >
                                        {cellText(row[c.key])}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {rows.length > visible.length && (
                <p className="text-xs text-(--text-secondary)">
                    Showing {visible.length} of {rows.length} rows — the export
                    includes all {rows.length}.
                </p>
            )}
        </div>
    );
}
