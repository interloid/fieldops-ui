type Column<T> = { key: keyof T; label: string };

function escapeCell(value: unknown): string {
    const s =
        value == null
            ? ''
            : Array.isArray(value)
              ? value.join('; ')
              : String(value);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Builds a CSV from rows and triggers a browser download. Client-only. */
export function exportToCsv<T extends object>(
    filename: string,
    rows: T[],
    columns?: Column<T>[],
): void {
    if (rows.length === 0) return;

    const cols =
        columns ??
        (Object.keys(rows[0]) as (keyof T)[]).map((key) => ({
            key,
            label: String(key),
        }));

    const header = cols.map((c) => escapeCell(c.label)).join(',');
    const body = rows
        .map((row) => cols.map((c) => escapeCell(row[c.key])).join(','))
        .join('\n');

    const blob = new Blob([`${header}\n${body}`], {
        type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
}
