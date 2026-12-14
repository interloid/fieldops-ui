import { exportToCsv } from '@/lib/export-csv';

import type { ReportFormat } from '../data/report-config';
import type { ReportColumn } from '../data/report-sources';
import type { ReportRow } from './use-report-rows';

function slugify(name: string): string {
    return (
        name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '') || 'report'
    );
}

function downloadBlob(filename: string, blob: Blob): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
}

function escapeHtml(value: unknown): string {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

/**
 * Opens a print-ready window and invokes the browser print dialog, where the
 * user picks "Save as PDF". We deliberately don't bundle a PDF library — this
 * keeps the page dependency-free and always matches the browser's own output.
 */
function printReport(
    name: string,
    rows: ReportRow[],
    columns: ReportColumn[],
): boolean {
    const win = window.open('', '_blank');
    if (!win) return false;

    const head = columns.map((c) => `<th>${escapeHtml(c.label)}</th>`).join('');
    const body = rows
        .map(
            (row) =>
                `<tr>${columns
                    .map((c) => {
                        const value = Array.isArray(row[c.key])
                            ? (row[c.key] as unknown[]).join('; ')
                            : row[c.key];
                        return `<td class="${c.numeric ? 'num' : ''}">${escapeHtml(value)}</td>`;
                    })
                    .join('')}</tr>`,
        )
        .join('');

    win.document.write(`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(name)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; margin: 32px; color: #111; }
  h1 { font-size: 20px; margin: 0 0 4px; }
  p.meta { margin: 0 0 20px; color: #666; font-size: 12px; }
  table { border-collapse: collapse; width: 100%; font-size: 11px; }
  th, td { border: 1px solid #ddd; padding: 6px 8px; text-align: left; vertical-align: top; }
  th { background: #f4f4f5; font-weight: 600; }
  td.num { text-align: right; font-variant-numeric: tabular-nums; }
  tr:nth-child(even) td { background: #fafafa; }
  @page { margin: 12mm; }
  @media print { body { margin: 0; } thead { display: table-header-group; } }
</style>
</head>
<body>
  <h1>${escapeHtml(name)}</h1>
  <p class="meta">${rows.length} row${rows.length === 1 ? '' : 's'} &middot; generated ${escapeHtml(new Date().toLocaleString())}</p>
  <table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>
</body>
</html>`);

    win.document.close();
    win.focus();
    // Give the new document a tick to lay out before the print dialog opens.
    win.setTimeout(() => win.print(), 250);
    return true;
}

export type ExportResult =
    | { ok: true }
    | { ok: false; reason: 'empty' | 'popup-blocked' };

export function exportReport(
    name: string,
    format: ReportFormat,
    rows: ReportRow[],
    columns: ReportColumn[],
): ExportResult {
    if (rows.length === 0) return { ok: false, reason: 'empty' };

    const base = slugify(name);

    if (format === 'csv') {
        exportToCsv(
            `${base}.csv`,
            rows,
            columns.map((c) => ({ key: c.key, label: c.label })),
        );
        return { ok: true };
    }

    if (format === 'json') {
        // Re-key by human label so the JSON reads the same as the CSV header.
        const labelled = rows.map((row) => {
            const out: Record<string, unknown> = {};
            for (const c of columns) out[c.label] = row[c.key];
            return out;
        });
        downloadBlob(
            `${base}.json`,
            new Blob([JSON.stringify(labelled, null, 2)], {
                type: 'application/json;charset=utf-8;',
            }),
        );
        return { ok: true };
    }

    return printReport(name, rows, columns)
        ? { ok: true }
        : { ok: false, reason: 'popup-blocked' };
}
