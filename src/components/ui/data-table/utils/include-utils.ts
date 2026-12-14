import type { ColumnDef, VisibilityState } from '@tanstack/react-table';

export function getColumnIncludeRelation(column: {
    id?: string;
    meta?: any;
}): string | undefined {
    const meta = column.meta;
    if (!meta) return undefined;
    if (typeof meta.include === 'string') return meta.include.toLowerCase();
    if (typeof meta.relation === 'string') return meta.relation.toLowerCase();
    if (meta.relation === true && column.id) {
        // Parse prefix from camelCase IDs like "customerCity" -> "customer", "technicianStatus" -> "technician"
        const match = column.id.match(
            /^([a-zA-Z]+?)(City|Contact|Name|Status|Rating|Serial|Category|Phone|Email|Location|Point|Address|Orders|Cases|Events|Contract)$/,
        );
        if (match) return match[1].toLowerCase();
        return column.id.toLowerCase();
    }
    return undefined;
}

export function getRelationTableLabel(column: {
    id?: string;
    meta?: any;
}): string {
    if (column.meta?.relationTable) return column.meta.relationTable;
    const rel = getColumnIncludeRelation(column);
    if (!rel) return 'Related';
    return rel
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/[-_]/g, ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function extractVisibleIncludes<T extends object>(
    columns: ColumnDef<T>[],
    visibility: VisibilityState,
): string[] {
    const includes = new Set<string>();

    for (const col of columns) {
        const id = (col.id ?? (col as any).accessorKey) as string;
        if (!id) continue;
        // If visibility[id] is explicitly false, it's hidden. If undefined or true, check defaultHidden
        const isVisible =
            visibility[id] !== undefined
                ? visibility[id]
                : !col.meta?.defaultHidden;
        if (isVisible) {
            const rel = getColumnIncludeRelation({ id, meta: col.meta });
            if (rel) includes.add(rel);
        }
    }

    return Array.from(includes);
}
