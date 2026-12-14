'use client';

import { useCallback, useEffect, useState } from 'react';
import { Bookmark, FileStack, History } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from '@/components/ui/toast';
import { useReportsStore } from '@/store/reports-store';

import {
    defaultConfig,
    newReportId,
    type ReportConfig,
} from '../data/report-config';
import { REPORT_SOURCES } from '../data/report-sources';
import { exportReport } from '../lib/export-report';
import { useReportData, type ReportRow } from '../lib/use-report-rows';

import { ReportHistoryPanel } from './report-history-panel';
import { ReportWorkbench } from './report-workbench';
import { SavedReportsPanel } from './saved-reports-panel';
import { reportsService } from '@/services/reports.service';

type Notice = { kind: 'ok' | 'warn'; text: string };

export function ReportsView() {
    const { rowsBySource, hydrated } = useReportData();

    const saved = useReportsStore((s) => s.saved);
    const history = useReportsStore((s) => s.history);
    const saveReport = useReportsStore((s) => s.saveReport);
    const removeReport = useReportsStore((s) => s.removeReport);
    const setSchedule = useReportsStore((s) => s.setSchedule);
    const recordRun = useReportsStore((s) => s.recordRun);
    const clearHistory = useReportsStore((s) => s.clearHistory);

    const [notice, setNotice] = useState<Notice | null>(null);
    const [tab, setTab] = useState('reports');

    useEffect(() => {
        void reportsService
            .list()
            .then((items) => {
                items.forEach((item) => saveReport(item));
            })
            .catch(() => {});
        void reportsService
            .listHistory()
            .then((runs) => {
                runs.forEach((run) => recordRun(run));
            })
            .catch(() => {});
    }, [saveReport, recordRun]);

    // The builder config lives here so the Saved tab can load a report into it.
    const [config, setConfig] = useState<ReportConfig>(() =>
        defaultConfig('work-orders'),
    );
    const [editingId, setEditingId] = useState<string | null>(null);

    const flash = useCallback((next: Notice) => {
        setNotice(next);
        setTimeout(() => setNotice(null), 4000);
    }, []);

    /** Loads a saved report into the builder and jumps to the Reports tab. */
    const handleEdit = useCallback((report: ReportConfig) => {
        setConfig(report);
        setEditingId(report.id);
        setTab('reports');
    }, []);

    const stopEditing = useCallback(() => {
        setEditingId(null);
        setConfig(defaultConfig('work-orders'));
    }, []);

    /** Drops the editing state too when the loaded report is the one deleted. */
    const handleRemove = useCallback(
        (id: string) => {
            removeReport(id);
            void reportsService.remove(id).catch(() => {});
            if (editingId === id) stopEditing();
            toast.success('Report removed from saved reports');
        },
        [editingId, removeReport, stopEditing],
    );

    /** Single funnel for every export on the page, so history is never missed. */
    const handleExport = useCallback(
        (config: ReportConfig, rows: ReportRow[]) => {
            const source = REPORT_SOURCES[config.source];
            const columns = config.columns
                .map((key) => source.columns.find((c) => c.key === key))
                .filter((c): c is NonNullable<typeof c> => Boolean(c));

            const result = exportReport(
                config.name,
                config.format,
                rows,
                columns,
            );

            if (!result.ok) {
                const warnMsg =
                    result.reason === 'empty'
                        ? 'Nothing to export — no rows match the current filters.'
                        : 'Your browser blocked the print window. Allow pop-ups for this site and try again.';
                flash({
                    kind: 'warn',
                    text: warnMsg,
                });
                toast.warning(warnMsg);
                return;
            }

            recordRun({
                id: newReportId(),
                name: config.name,
                source: config.source,
                format: config.format,
                rowCount: rows.length,
                runAt: new Date().toISOString(),
            });
            void reportsService
                .generate({ config, rowCount: rows.length })
                .catch(() => {});

            const successMsg = `${config.name} exported — ${rows.length} row${rows.length === 1 ? '' : 's'}.`;
            flash({
                kind: 'ok',
                text: successMsg,
            });
            toast.success(successMsg);
        },
        [flash, recordRun],
    );

    const handleSave = useCallback(
        (next: ReportConfig) => {
            const isUpdate = saved.some((r) => r.id === next.id);
            saveReport(next);
            void reportsService.save(next).catch(() => {});
            const msg = isUpdate
                ? `Updated "${next.name}" in saved reports.`
                : `Saved "${next.name}" to your reports.`;
            flash({
                kind: 'ok',
                text: msg,
            });
            toast.success(msg);
        },
        [flash, saveReport, saved],
    );

    return (
        <div className="space-y-5">
            {notice && (
                <div
                    role="status"
                    className={
                        notice.kind === 'ok'
                            ? 'rounded-xl border border-(--border) bg-[color-mix(in_srgb,var(--success)_12%,transparent)] px-4 py-3 text-sm text-(--text-primary)'
                            : 'rounded-xl border border-(--border) bg-[color-mix(in_srgb,var(--warning)_14%,transparent)] px-4 py-3 text-sm text-(--text-primary)'
                    }
                >
                    {notice.text}
                </div>
            )}

            <Tabs defaultValue="reports" value={tab} onValueChange={setTab}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <TabsList>
                        <TabsTrigger value="reports">
                            <span className="flex items-center gap-2">
                                <FileStack size={15} />
                                Reports
                            </span>
                        </TabsTrigger>
                        <TabsTrigger value="saved">
                            <span className="flex items-center gap-2">
                                <Bookmark size={15} />
                                Saved
                                {saved.length > 0 && (
                                    <Badge variant="neutral">
                                        {saved.length}
                                    </Badge>
                                )}
                            </span>
                        </TabsTrigger>
                        <TabsTrigger value="history">
                            <span className="flex items-center gap-2">
                                <History size={15} />
                                History
                                {history.length > 0 && (
                                    <Badge variant="neutral">
                                        {history.length}
                                    </Badge>
                                )}
                            </span>
                        </TabsTrigger>
                    </TabsList>
                </div>

                <TabsContent value="reports" className="mt-5 space-y-6">
                    <ReportWorkbench
                        config={config}
                        onConfigChange={setConfig}
                        rowsBySource={rowsBySource}
                        hydrated={hydrated}
                        editing={editingId !== null}
                        onExport={handleExport}
                        onSave={handleSave}
                        onStopEditing={stopEditing}
                    />
                </TabsContent>

                <TabsContent value="saved" className="mt-5">
                    <SavedReportsPanel
                        saved={saved}
                        rowsBySource={rowsBySource}
                        onRun={handleExport}
                        onEdit={handleEdit}
                        onRemove={handleRemove}
                        onSchedule={setSchedule}
                    />
                </TabsContent>

                <TabsContent value="history" className="mt-5">
                    <ReportHistoryPanel
                        history={history}
                        onClear={clearHistory}
                    />
                </TabsContent>
            </Tabs>
        </div>
    );
}
