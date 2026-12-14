'use client';

import { useMemo } from 'react';
import { Copy, Download, Pencil, RotateCcw, Save, X } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

import {
    activeFilterCount,
    defaultConfig,
    FORMAT_LABELS,
    newReportId,
    type ReportConfig,
} from '../data/report-config';
import { REPORT_SOURCES, type ReportSourceKey } from '../data/report-sources';
import { runReport } from '../lib/run-report';
import type { ReportRow } from '../lib/use-report-rows';

import { ReportBuilderForm } from './report-builder-form';
import { ReportPreviewTable } from './report-preview-table';

type Props = Readonly<{
    config: ReportConfig;
    onConfigChange: (config: ReportConfig) => void;
    rowsBySource: Record<ReportSourceKey, ReportRow[]>;
    hydrated: boolean;
    /** True when `config` came from an existing saved report. */
    editing: boolean;
    onExport: (config: ReportConfig, rows: ReportRow[]) => void;
    onSave: (config: ReportConfig) => void;
    onStopEditing: () => void;
}>;

/**
 * The always-visible builder. Controls sit across the top, the resulting report
 * renders underneath. Doubles as the editor for saved reports — the parent
 * loads a saved config in and flips `editing`.
 */
export function ReportWorkbench({
    config,
    onConfigChange,
    rowsBySource,
    hydrated,
    editing,
    onExport,
    onSave,
    onStopEditing,
}: Props) {
    const source = REPORT_SOURCES[config.source];

    const selectedColumns = useMemo(
        () =>
            config.columns
                .map((key) => source.columns.find((c) => c.key === key))
                .filter((c): c is NonNullable<typeof c> => Boolean(c)),
        [config.columns, source],
    );

    const rows = useMemo(
        () =>
            runReport(
                rowsBySource[config.source],
                source,
                config.filters,
                config.columns,
            ),
        [rowsBySource, config.source, config.filters, config.columns, source],
    );

    const filterCount = activeFilterCount(config.filters);
    const total = rowsBySource[config.source].length;

    return (
        <div className="space-y-4">
            <Card>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                        <h3 className="flex flex-wrap items-center gap-2 font-semibold text-(--text-primary)">
                            {editing ? 'Editing report' : 'Report builder'}
                            {editing && (
                                <Badge variant="primary">
                                    <span className="flex items-center gap-1">
                                        <Pencil size={12} />
                                        {config.name || 'Untitled'}
                                    </span>
                                </Badge>
                            )}
                        </h3>
                        <p className="mt-0.5 text-sm text-(--text-secondary)">
                            {editing
                                ? 'Changes apply to the saved report when you press Update.'
                                : 'Choose a source, pick columns, and filter — the result updates below as you go.'}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {editing ? (
                            <Button
                                variant="ghost"
                                leftIcon={<X size={15} />}
                                onClick={onStopEditing}
                            >
                                Cancel
                            </Button>
                        ) : (
                            <Button
                                variant="ghost"
                                leftIcon={<RotateCcw size={15} />}
                                onClick={() =>
                                    onConfigChange(defaultConfig(config.source))
                                }
                            >
                                Reset
                            </Button>
                        )}

                        {editing && (
                            <Button
                                variant="ghost"
                                leftIcon={<Copy size={15} />}
                                disabled={!config.name.trim()}
                                onClick={() =>
                                    onSave({
                                        ...config,
                                        id: newReportId(),
                                        name: `${config.name} (copy)`,
                                        createdAt: new Date().toISOString(),
                                    })
                                }
                            >
                                Save as copy
                            </Button>
                        )}

                        <Button
                            variant="outline"
                            leftIcon={<Save size={15} />}
                            disabled={!config.name.trim()}
                            onClick={() => {
                                onSave(config);
                                // A fresh id keeps the next save from
                                // overwriting the one just stored.
                                if (!editing) {
                                    onConfigChange({
                                        ...config,
                                        id: newReportId(),
                                    });
                                }
                            }}
                        >
                            {editing ? 'Update' : 'Save'}
                        </Button>

                        <Button
                            leftIcon={<Download size={15} />}
                            disabled={
                                rows.length === 0 || config.columns.length === 0
                            }
                            onClick={() => onExport(config, rows)}
                        >
                            Export {FORMAT_LABELS[config.format]}
                        </Button>
                    </div>
                </div>

                <ReportBuilderForm
                    config={config}
                    onChange={onConfigChange}
                    rowsBySource={rowsBySource}
                />
            </Card>

            <Card>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-(--text-primary)">
                            {config.name.trim() || 'Untitled report'}
                        </h3>
                        <Badge variant="neutral">
                            {rows.length} row{rows.length === 1 ? '' : 's'}
                        </Badge>
                        {filterCount > 0 && (
                            <Badge variant="primary">
                                filtered from {total}
                            </Badge>
                        )}
                    </div>

                    <p className="text-sm text-(--text-secondary)">
                        {selectedColumns.length} column
                        {selectedColumns.length === 1 ? '' : 's'} · {source.label}
                    </p>
                </div>

                <ReportPreviewTable
                    columns={selectedColumns}
                    rows={rows}
                    limit={25}
                    loading={!hydrated}
                />
            </Card>
        </div>
    );
}
