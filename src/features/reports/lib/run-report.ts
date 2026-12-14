import type { ReportFilters } from '../data/report-config';
import type { ReportSource } from '../data/report-sources';
import type { ReportRow } from './use-report-rows';

function cellText(value: unknown): string {
    if (value == null) return '';
    if (Array.isArray(value)) return value.join('; ');
    return String(value);
}

/**
 * Parses the loose date strings used across the app ('2026-08-03', ISO
 * timestamps). Returns null for anything unparseable so rows with missing or
 * malformed dates are kept rather than silently dropped.
 */
function toTime(value: unknown): number | null {
    if (!value) return null;
    const t = new Date(String(value)).getTime();
    return Number.isNaN(t) ? null : t;
}

/** Distinct values for a facet field, for populating the filter dropdowns. */
export function facetValues(rows: ReportRow[], key: string): string[] {
    const seen = new Set<string>();
    for (const row of rows) {
        const text = cellText(row[key]).trim();
        if (text) seen.add(text);
    }
    return [...seen].sort((a, b) => a.localeCompare(b));
}

/** Applies date range, search, and facet filters. Column projection is separate. */
export function filterRows(
    rows: ReportRow[],
    source: ReportSource,
    filters: ReportFilters,
): ReportRow[] {
    const search = (filters?.search ?? '').trim().toLowerCase();

    // Bounds are inclusive: `to` covers the whole day it names.
    const fromTime = filters.from ? toTime(filters.from) : null;
    const toTimeBound = filters.to
        ? (toTime(filters.to) ?? 0) + 24 * 60 * 60 * 1000 - 1
        : null;

    if (!rows?.length) return [];

    return rows.filter((row) => {
        if (source.dateField && (fromTime !== null || toTimeBound !== null)) {
            const rowTime = toTime(row[source.dateField]);
            // Undated rows are excluded only when a range is actually set.
            if (rowTime === null) return false;
            if (fromTime !== null && rowTime < fromTime) return false;
            if (toTimeBound !== null && rowTime > toTimeBound) return false;
        }

        for (const [key, values] of Object.entries(filters.facets)) {
            if (values.length === 0) continue;
            if (!values.includes(cellText(row[key]))) return false;
        }

        if (search) {
            const haystack = source.searchFields
                .map((f) => cellText(row[f]))
                .join(' ')
                .toLowerCase();
            if (!haystack.includes(search)) return false;
        }

        return true;
    });
}

/** Narrows each row to the selected columns, in the order given. */
export function projectRows(
    rows: ReportRow[],
    columns: string[],
): ReportRow[] {
    return rows.map((row) => {
        const out: ReportRow = {};
        for (const key of columns) out[key] = row[key];
        return out;
    });
}

export function runReport(
    rows: ReportRow[],
    source: ReportSource,
    filters: ReportFilters,
    columns: string[],
): ReportRow[] {
    return projectRows(filterRows(rows, source, filters), columns);
}
