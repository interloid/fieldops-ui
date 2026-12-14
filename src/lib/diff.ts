export type FieldChange = {
    key: string;
    label: string;
    from: string;
    to: string;
};

function formatValue(value: unknown): string {
    if (value === null || value === undefined || value === '') return '—';
    if (Array.isArray(value)) return value.join(', ') || '—';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    return String(value);
}

/**
 * Compares two form-shaped objects and returns the fields that changed,
 * using the provided label map for display. Keys absent from `labels`
 * are ignored.
 */
export function computeChanges<T extends Record<string, unknown>>(
    original: T,
    updated: T,
    labels: Partial<Record<keyof T, string>>,
): FieldChange[] {
    const changes: FieldChange[] = [];

    for (const key of Object.keys(labels) as (keyof T)[]) {
        const from = formatValue(original[key]);
        const to = formatValue(updated[key]);
        if (from !== to) {
            changes.push({
                key: String(key),
                label: labels[key] as string,
                from,
                to,
            });
        }
    }

    return changes;
}
