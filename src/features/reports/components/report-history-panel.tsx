'use client';

import { History, Trash2 } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

import {
    FORMAT_LABELS,
    type ReportHistoryEntry,
} from '../data/report-config';
import { REPORT_SOURCES } from '../data/report-sources';

type Props = Readonly<{
    history: ReportHistoryEntry[];
    onClear: () => void;
}>;

function formatRunAt(iso: string): string {
    const date = new Date(iso);
    return Number.isNaN(date.getTime()) ? iso : date.toLocaleString();
}

export function ReportHistoryPanel({ history, onClear }: Props) {
    if (history.length === 0) {
        return (
            <Card>
                <div className="py-10 text-center">
                    <History
                        size={28}
                        className="mx-auto mb-3 text-(--text-secondary)"
                    />
                    <p className="font-medium text-(--text-primary)">
                        Nothing generated yet
                    </p>
                    <p className="mt-1 text-sm text-(--text-secondary)">
                        Every report you export is logged here with its row count
                        and timestamp.
                    </p>
                </div>
            </Card>
        );
    }

    return (
        <Card>
            <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                    <h3 className="font-semibold text-(--text-primary)">
                        Generated reports
                    </h3>
                    <p className="mt-0.5 text-sm text-(--text-secondary)">
                        Last {history.length} run
                        {history.length === 1 ? '' : 's'}, newest first. Stored in
                        this browser only.
                    </p>
                </div>

                <Button
                    size="sm"
                    variant="ghost"
                    leftIcon={<Trash2 size={15} />}
                    onClick={onClear}
                >
                    Clear
                </Button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-(--border) bg-surface shadow-[var(--shadow-md)] hover:shadow-[var(--shadow-hover)] hover:border-[var(--border-primary)] transition-[border-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]">
                <table className="w-full min-w-max text-sm">
                    <thead>
                        <tr className="border-b border-(--border) bg-[color-mix(in_srgb,var(--text-secondary)_6%,transparent)]">
                            {['Report', 'Source', 'Format', 'Rows', 'Generated'].map(
                                (h) => (
                                    <th
                                        key={h}
                                        className="whitespace-nowrap px-3 py-2.5 text-left text-xs font-semibold text-(--text-secondary)"
                                    >
                                        {h}
                                    </th>
                                ),
                            )}
                        </tr>
                    </thead>
                    <tbody>
                        {history.map((entry) => (
                            <tr
                                key={entry.id}
                                className="border-b border-(--border) last:border-0"
                            >
                                <td className="px-3 py-2.5 font-medium text-(--text-primary)">
                                    {entry.name}
                                </td>
                                <td className="px-3 py-2.5 text-(--text-secondary)">
                                    {REPORT_SOURCES[entry.source]?.label ??
                                        entry.source}
                                </td>
                                <td className="px-3 py-2.5">
                                    <Badge variant="neutral">
                                        {FORMAT_LABELS[entry.format]}
                                    </Badge>
                                </td>
                                <td className="px-3 py-2.5 tabular-nums text-(--text-primary)">
                                    {entry.rowCount}
                                </td>
                                <td className="whitespace-nowrap px-3 py-2.5 text-(--text-secondary)">
                                    {formatRunAt(entry.runAt)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Card>
    );
}
