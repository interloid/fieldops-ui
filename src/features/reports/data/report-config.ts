import { REPORT_SOURCES, type ReportSourceKey } from './report-sources';

export type ReportFormat = 'csv' | 'json' | 'print';

export type ReportSchedule = 'none' | 'daily' | 'weekly' | 'monthly';

export type ReportFilters = {
    /** Inclusive ISO date bounds applied to the source's `dateField`. */
    from: string;
    to: string;
    search: string;
    /** field key -> selected values (OR within a field, AND across fields). */
    facets: Record<string, string[]>;
};

export type ReportConfig = {
    id: string;
    name: string;
    source: ReportSourceKey;
    columns: string[];
    filters: ReportFilters;
    format: ReportFormat;
    schedule: ReportSchedule;
    createdAt: string;
};

export type ReportHistoryEntry = {
    id: string;
    name: string;
    source: ReportSourceKey;
    format: ReportFormat;
    rowCount: number;
    runAt: string;
};

export const emptyFilters = (): ReportFilters => ({
    from: '',
    to: '',
    search: '',
    facets: {},
});

export function hasActiveFilters(filters: ReportFilters): boolean {
    return Boolean(
        filters.from ||
            filters.to ||
            filters.search.trim() ||
            Object.values(filters.facets).some((v) => v.length > 0),
    );
}

export function activeFilterCount(filters: ReportFilters): number {
    return (
        (filters?.from ? 1 : 0) +
        (filters?.to ? 1 : 0) +
        ((filters?.search ?? '').trim() ? 1 : 0) +
        Object.values(filters?.facets ?? {}).reduce((n, v) => n + v.length, 0)
    );
}

/** Ids are only ever used as local React keys / localStorage keys. */
export function newReportId(): string {
    return `rpt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function defaultConfig(source: ReportSourceKey): ReportConfig {
    return {
        id: newReportId(),
        name: `${REPORT_SOURCES[source].label} Report`,
        source,
        columns: [...REPORT_SOURCES[source].defaultColumns],
        filters: emptyFilters(),
        format: 'csv',
        schedule: 'none',
        createdAt: new Date().toISOString(),
    };
}

export const SCHEDULE_LABELS: Record<ReportSchedule, string> = {
    none: 'Manual only',
    daily: 'Daily',
    weekly: 'Weekly',
    monthly: 'Monthly',
};

export const FORMAT_LABELS: Record<ReportFormat, string> = {
    csv: 'CSV',
    json: 'JSON',
    print: 'PDF / Print',
};
