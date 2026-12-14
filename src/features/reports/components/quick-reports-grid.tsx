'use client';

import Link from 'next/link';
import { BarChart3, Download, LineChart } from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton/skeleton';

import { defaultConfig, type ReportConfig } from '../data/report-config';
import { REPORT_SOURCE_LIST, type ReportSourceKey } from '../data/report-sources';
import { runReport } from '../lib/run-report';
import type { ReportRow } from '../lib/use-report-rows';

type Props = Readonly<{
    rowsBySource: Record<ReportSourceKey, ReportRow[]>;
    hydrated: boolean;
    onExport: (config: ReportConfig, rows: ReportRow[]) => void;
}>;

const DASHBOARD_LINKS = [
    {
        icon: LineChart,
        title: 'SLA Compliance',
        description: 'Monthly SLA trend and breaches.',
        href: '/analytics',
    },
    {
        icon: BarChart3,
        title: 'Revenue Analytics',
        description: 'Revenue by month and KPIs.',
        href: '/analytics',
    },
];

/** One-click exports of each source with its default columns and no filters. */
export function QuickReportsGrid({ rowsBySource, hydrated, onExport }: Props) {
    return (
        <div style={autoGridStyle(260)}>
            {REPORT_SOURCE_LIST.map((source) => {
                const config = defaultConfig(source.key);
                const rows = runReport(
                    rowsBySource[source.key],
                    source,
                    config.filters,
                    config.columns,
                );

                return (
                    <Card key={source.key} hover>
                        <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                                <source.icon size={17} />
                            </span>

                            <div className="min-w-0 flex-1">
                                <h4 className="truncate text-sm font-semibold text-(--text-primary)">
                                    {source.label}
                                </h4>
                                {hydrated ? (
                                    <p className="text-xs text-(--text-secondary)">
                                        {rows.length} row
                                        {rows.length === 1 ? '' : 's'} ·{' '}
                                        {config.columns.length} columns
                                    </p>
                                ) : (
                                    <Skeleton className="mt-1 h-3 w-24" />
                                )}
                            </div>

                            <Button
                                size="sm"
                                variant="outline"
                                disabled={!hydrated || rows.length === 0}
                                onClick={() => onExport(config, rows)}
                                leftIcon={<Download size={15} />}
                            >
                                CSV
                            </Button>
                        </div>
                    </Card>
                );
            })}

            {DASHBOARD_LINKS.map((link) => (
                <Card key={link.title} hover>
                    <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                            <link.icon size={17} />
                        </span>

                        <div className="min-w-0 flex-1">
                            <h4 className="truncate text-sm font-semibold text-(--text-primary)">
                                {link.title}
                            </h4>
                            <p className="truncate text-xs text-(--text-secondary)">
                                {link.description}
                            </p>
                        </div>

                        <Button size="sm" variant="ghost" asChild>
                            <Link href={link.href}>Open</Link>
                        </Button>
                    </div>
                </Card>
            ))}
        </div>
    );
}
