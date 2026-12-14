'use client';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { FormField } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

import {
    defaultConfig,
    FORMAT_LABELS,
    SCHEDULE_LABELS,
    type ReportConfig,
    type ReportFormat,
    type ReportSchedule,
} from '../data/report-config';
import {
    REPORT_SOURCES,
    REPORT_SOURCE_LIST,
    type ReportSourceKey,
} from '../data/report-sources';
import type { ReportRow } from '../lib/use-report-rows';

import { ReportFilterBar } from './report-filter-bar';

type Props = Readonly<{
    config: ReportConfig;
    onChange: (config: ReportConfig) => void;
    rowsBySource: Record<ReportSourceKey, ReportRow[]>;
}>;

function Panel({
    title,
    action,
    children,
}: {
    title: string;
    action?: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <section className="form-fields min-w-0 space-y-3 rounded-xl border border-(--border-subtle) bg-[color-mix(in_srgb,var(--text-secondary)_5%,var(--surface))] p-4">
            <div className="flex min-h-8 items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-(--text-primary)">
                    {title}
                </h4>
                {action}
            </div>
            {children}
        </section>
    );
}

/**
 * The builder controls laid out as three side-by-side panels — setup, columns,
 * filters. Shared by the inline workbench and the edit dialog so both stay in
 * step; neither renders the preview, which each owner places itself.
 */
export function ReportBuilderForm({ config, onChange, rowsBySource }: Props) {
    const source = REPORT_SOURCES[config.source];
    const sourceRows = rowsBySource[config.source];

    // Switching source invalidates column and facet selections entirely.
    const changeSource = (key: ReportSourceKey) => {
        const fresh = defaultConfig(key);
        onChange({
            ...fresh,
            id: config.id,
            name:
                config.name === `${REPORT_SOURCES[config.source].label} Report`
                    ? fresh.name
                    : config.name,
            format: config.format,
            schedule: config.schedule,
        });
    };

    const toggleColumn = (key: string) => {
        onChange({
            ...config,
            columns: config.columns.includes(key)
                ? config.columns.filter((c) => c !== key)
                : // Keep the source's canonical column order, not click order.
                  source.columns
                      .filter(
                          (c) => config.columns.includes(c.key) || c.key === key,
                      )
                      .map((c) => c.key),
        });
    };

    return (
        <div className="grid gap-4 xl:grid-cols-[minmax(240px,1fr)_minmax(260px,1.1fr)_minmax(320px,1.6fr)]">
            {/* ── Setup ──────────────────────────────────────────────────── */}
            <Panel title="Setup">
                <div className="space-y-3">
                    <FormField label="Report name" required>
                        <Input
                            value={config.name}
                            onChange={(e) =>
                                onChange({ ...config, name: e.target.value })
                            }
                        />
                    </FormField>

                    <FormField label="Data source" required>
                        <Select
                            value={config.source}
                            onValueChange={(v) =>
                                changeSource(v as ReportSourceKey)
                            }
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {REPORT_SOURCE_LIST.map((s) => (
                                    <SelectItem key={s.key} value={s.key}>
                                        {s.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </FormField>

                    <div className="grid grid-cols-2 gap-3">
                        <FormField label="Format" required>
                            <Select
                                value={config.format}
                                onValueChange={(v) =>
                                    onChange({
                                        ...config,
                                        format: v as ReportFormat,
                                    })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {(
                                        Object.keys(FORMAT_LABELS) as ReportFormat[]
                                    ).map((f) => (
                                        <SelectItem key={f} value={f}>
                                            {FORMAT_LABELS[f]}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </FormField>

                        <FormField label="Schedule" required>
                            <Select
                                value={config.schedule}
                                onValueChange={(v) =>
                                    onChange({
                                        ...config,
                                        schedule: v as ReportSchedule,
                                    })
                                }
                            >
                                <SelectTrigger>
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
                        </FormField>
                    </div>

                    <p className="text-xs text-(--text-secondary)">
                        {source.description}
                    </p>
                </div>
            </Panel>

            {/* ── Columns ────────────────────────────────────────────────── */}
            <Panel
                title={`Columns (${config.columns.length}/${source.columns.length})`}
                action={
                    <div className="flex items-center gap-1">
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                                onChange({
                                    ...config,
                                    columns: source.columns.map((c) => c.key),
                                })
                            }
                        >
                            All
                        </Button>
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onChange({ ...config, columns: [] })}
                        >
                            None
                        </Button>
                    </div>
                }
            >
                {/* Scrolls instead of stretching, so the three panels stay
                    level regardless of how many columns a source has. */}
                <div className="grid max-h-[280px] gap-1 overflow-y-auto pr-1 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
                    {source.columns.map((c) => (
                        // Checkbox is a <button>, so a <label> wrapper wouldn't
                        // forward clicks from the text.
                        <div
                            key={c.key}
                            role="button"
                            tabIndex={0}
                            onClick={() => toggleColumn(c.key)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    toggleColumn(c.key);
                                }
                            }}
                            className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-sm text-(--text-primary) hover:bg-[color-mix(in_srgb,var(--primary)_8%,transparent)]"
                        >
                            <Checkbox
                                checked={config.columns.includes(c.key)}
                                ariaLabel={c.label}
                                onCheckedChange={() => toggleColumn(c.key)}
                            />
                            <span className="truncate">{c.label}</span>
                        </div>
                    ))}
                </div>
            </Panel>

            {/* ── Filters ────────────────────────────────────────────────── */}
            <Panel title="Filters">
                <ReportFilterBar
                    source={source}
                    rows={sourceRows}
                    filters={config.filters}
                    onChange={(filters) => onChange({ ...config, filters })}
                    compact
                />
            </Panel>
        </div>
    );
}
