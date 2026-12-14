'use client';

import { CalendarClock, Download, Info, Pencil, Trash2 } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

import {
    activeFilterCount,
    FORMAT_LABELS,
    SCHEDULE_LABELS,
    type ReportConfig,
    type ReportSchedule,
} from '../data/report-config';
import { REPORT_SOURCES, type ReportSourceKey } from '../data/report-sources';
import { runReport } from '../lib/run-report';
import type { ReportRow } from '../lib/use-report-rows';

type Props = Readonly<{
    saved: ReportConfig[];
    rowsBySource: Record<ReportSourceKey, ReportRow[]>;
    onRun: (config: ReportConfig, rows: ReportRow[]) => void;
    /** Loads the report into the builder on the Reports tab. */
    onEdit: (config: ReportConfig) => void;
    onRemove: (id: string) => void;
    onSchedule: (id: string, schedule: ReportSchedule) => void;
}>;

export function SavedReportsPanel({
    saved,
    rowsBySource,
    onRun,
    onEdit,
    onRemove,
    onSchedule,
}: Props) {
    if (saved.length === 0) {
        return (
            <Card>
                <div className="py-10 text-center">
                    <CalendarClock
                        size={28}
                        className="mx-auto mb-3 text-(--text-secondary)"
                    />
                    <p className="font-medium text-(--text-primary)">
                        No saved reports yet
                    </p>
                    <p className="mt-1 text-sm text-(--text-secondary)">
                        Build a report and choose “Save report” to keep its
                        columns, filters, and format for next time.
                    </p>
                </div>
            </Card>
        );
    }

    const scheduledCount = saved.filter((r) => r.schedule !== 'none').length;

    return (
        <div className="space-y-4">
            {scheduledCount > 0 && (
                <div className="flex items-start gap-2.5 rounded-xl border border-(--border) bg-[color-mix(in_srgb,var(--warning)_10%,transparent)] p-3.5">
                    <Info
                        size={16}
                        className="mt-0.5 shrink-0 text-warning"
                    />
                    <p className="text-sm text-(--text-primary)">
                        <span className="font-medium">
                            Schedules are saved but not yet delivered.
                        </span>{' '}
                        {scheduledCount} report
                        {scheduledCount === 1 ? ' has' : 's have'} a schedule set.
                        Recurring generation and email delivery need a backend job
                        in <code>fieldops-api</code>; until that exists these run
                        only when you click Run.
                    </p>
                </div>
            )}

            <div className="space-y-3">
                {saved.map((report) => {
                    const source = REPORT_SOURCES[report.source];
                    const rows = runReport(
                        rowsBySource[report.source],
                        source,
                        report.filters,
                        report.columns,
                    );
                    const filterCount = activeFilterCount(report.filters);

                    return (
                        <Card key={report.id}>
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                                            {source?.icon ? (
                                                <source.icon size={17} />
                                            ) : null}
                                        </span>
                                        <h3 className="font-semibold text-(--text-primary)">
                                            {report.name}
                                        </h3>
                                        <Badge variant="neutral">
                                            {FORMAT_LABELS[report.format]}
                                        </Badge>
                                        {report.schedule !== 'none' && (
                                            <Badge variant="primary">
                                                {SCHEDULE_LABELS[report.schedule]}
                                            </Badge>
                                        )}
                                    </div>

                                    <p className="mt-2 text-sm text-(--text-secondary)">
                                        {source?.label ?? report.source} ·{' '}
                                        {report.columns.length} column
                                        {report.columns.length === 1 ? '' : 's'} ·{' '}
                                        {filterCount === 0
                                            ? 'no filters'
                                            : `${filterCount} filter${filterCount === 1 ? '' : 's'}`}{' '}
                                        · {rows.length} row
                                        {rows.length === 1 ? '' : 's'} right now
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <Select
                                        value={report.schedule}
                                        onValueChange={(v) =>
                                            onSchedule(
                                                report.id,
                                                v as ReportSchedule,
                                            )
                                        }
                                    >
                                        <SelectTrigger className="h-9 w-[150px]">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {(
                                                Object.keys(
                                                    SCHEDULE_LABELS,
                                                ) as ReportSchedule[]
                                            ).map((s) => (
                                                <SelectItem key={s} value={s}>
                                                    {SCHEDULE_LABELS[s]}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>

                                    <Button
                                        size="sm"
                                        variant="outline"
                                        leftIcon={<Pencil size={15} />}
                                        onClick={() => onEdit(report)}
                                    >
                                        Edit
                                    </Button>

                                    <Button
                                        size="sm"
                                        disabled={rows.length === 0}
                                        leftIcon={<Download size={15} />}
                                        onClick={() => onRun(report, rows)}
                                    >
                                        Run
                                    </Button>

                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        aria-label={`Delete ${report.name}`}
                                        onClick={() => onRemove(report.id)}
                                    >
                                        <Trash2 size={15} />
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}
