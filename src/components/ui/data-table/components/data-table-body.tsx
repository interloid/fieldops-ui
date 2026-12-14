'use client';

import { flexRender, Table } from '@tanstack/react-table';
import { cn } from '@/lib/cn';
import { DataTableEmptyState } from './empty-state';
import { DataTableLoadingState } from './loading-state';
import type { TableDensity, TableSelectionColor } from '../types';

type DataTableBodyProps<T extends object> = Readonly<{
    table: Table<T>;
    loading: boolean;
    emptyMessage: string;
    columnCount: number;
    density?: TableDensity;
    striped?: boolean;
    selectionColor?: TableSelectionColor;
    verticalLines?: boolean;
}>;

const DENSITY_BODY_CELL: Record<TableDensity, string> = {
    compact: 'px-3.5 py-2 text-xs',
    normal: 'px-4 py-2.5 text-sm',
    spacious: 'px-5 py-3.5 text-sm',
};

const SELECTION_STYLES: Record<TableSelectionColor, { row: string; firstCell: string }> = {
    primary: {
        row: 'bg-[color-mix(in_srgb,var(--primary)_9%,var(--surface))] dark:bg-[color-mix(in_srgb,var(--primary)_18%,var(--surface))] hover:bg-[color-mix(in_srgb,var(--primary)_13%,var(--surface))]',
        firstCell: 'shadow-[inset_3.5px_0_0_var(--primary)] bg-[color-mix(in_srgb,var(--primary)_14%,var(--surface))] dark:bg-[color-mix(in_srgb,var(--primary)_24%,var(--surface))]',
    },
    blue: {
        row: 'bg-blue-50/90 dark:bg-blue-950/40 hover:bg-blue-100/80 dark:hover:bg-blue-950/60',
        firstCell: 'shadow-[inset_3.5px_0_0_#3b82f6] bg-blue-100/90 dark:bg-blue-900/40',
    },
    indigo: {
        row: 'bg-indigo-50/90 dark:bg-indigo-950/40 hover:bg-indigo-100/80 dark:hover:bg-indigo-950/60',
        firstCell: 'shadow-[inset_3.5px_0_0_#6366f1] bg-indigo-100/90 dark:bg-indigo-900/40',
    },
    emerald: {
        row: 'bg-emerald-50/90 dark:bg-emerald-950/40 hover:bg-emerald-100/80 dark:hover:bg-emerald-950/60',
        firstCell: 'shadow-[inset_3.5px_0_0_#10b981] bg-emerald-100/90 dark:bg-emerald-900/40',
    },
    amber: {
        row: 'bg-amber-50/90 dark:bg-amber-950/40 hover:bg-amber-100/80 dark:hover:bg-amber-950/60',
        firstCell: 'shadow-[inset_3.5px_0_0_#f59e0b] bg-amber-100/90 dark:bg-amber-900/40',
    },
    neutral: {
        row: 'bg-slate-100/90 dark:bg-neutral-800/60 hover:bg-slate-200/80 dark:hover:bg-neutral-800/80',
        firstCell: 'shadow-[inset_3.5px_0_0_#64748b] bg-slate-200/90 dark:bg-neutral-700/60',
    },
};

export function DataTableBody<T extends object>({
    table,
    loading,
    emptyMessage,
    columnCount,
    density = 'compact',
    striped = true,
    selectionColor = 'primary',
    verticalLines = true,
}: DataTableBodyProps<T>) {
    const rows = table.getRowModel().rows;
    const selectionStyle = SELECTION_STYLES[selectionColor] ?? SELECTION_STYLES.primary;
    const densityCell = DENSITY_BODY_CELL[density] ?? DENSITY_BODY_CELL.compact;

    if (loading) {
        return <DataTableLoadingState columnCount={columnCount} verticalLines={verticalLines} />;
    }

    if (rows.length === 0) {
        return (
            <tbody>
                <tr>
                    <td colSpan={columnCount} className="p-0">
                        <DataTableEmptyState message={emptyMessage} />
                    </td>
                </tr>
            </tbody>
        );
    }

    return (
        <tbody className="divide-y divide-[color-mix(in_srgb,var(--text-primary)_4%,transparent)]">
            {rows.map((row, rowIndex) => {
                const isSelected = row.getIsSelected();
                const isEven = rowIndex % 2 === 0;

                const rowBg = isSelected
                    ? selectionStyle.row
                    : striped && !isEven
                        ? 'bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] dark:bg-[color-mix(in_srgb,var(--surface-secondary)_50%,var(--surface))] hover:bg-white dark:hover:bg-surface'
                        : 'bg-surface hover:bg-white dark:hover:bg-surface';

                return (
                    <tr
                        key={row.id}
                        onClick={row.getToggleSelectedHandler()}
                        className={cn(
                            'group relative cursor-pointer transition-all duration-150 hover:z-10 hover:-translate-y-px hover:shadow-xs',
                            rowBg
                        )}
                    >
                        {row.getVisibleCells().map((cell, cellIndex) => {
                            const isFirstCell = cellIndex === 0;
                            const isSelect = cell.column.id === 'select';
                            const meta = cell.column.columnDef.meta;

                            return (
                                <td
                                    key={cell.id}
                                    style={{
                                        width: isSelect ? 44 : cell.column.getSize(),
                                        minWidth: isSelect ? 44 : meta?.minWidth,
                                        maxWidth: isSelect ? 44 : meta?.maxWidth,
                                    }}
                                    className={cn(
                                        isSelect
                                            ? 'w-11 min-w-11 max-w-11 px-0 text-center'
                                            : cn('overflow-hidden max-w-0', densityCell),
                                        'align-middle text-(--text-primary) leading-tight',
                                        'border-b border-[color-mix(in_srgb,var(--text-primary)_4%,transparent)]',
                                        verticalLines && 'border-r border-[color-mix(in_srgb,var(--text-primary)_3.5%,transparent)] last:border-r-0',
                                        'transition-colors duration-150',
                                        isSelected && isFirstCell && selectionStyle.firstCell,
                                        !isSelect && meta?.align === 'center' && 'text-center',
                                        !isSelect && meta?.align === 'right' && 'text-right',
                                        !isSelect && (!meta?.align || meta.align === 'left') && 'text-left',

                                        meta?.sticky === 'left' &&
                                            'sticky left-0 z-10 bg-inherit shadow-[1px_0_0_0_color-mix(in_srgb,var(--text-primary)_4%,transparent)]',

                                        meta?.sticky === 'right' &&
                                            'sticky right-0 z-10 bg-inherit shadow-[-1px_0_0_0_color-mix(in_srgb,var(--text-primary)_4%,transparent)]'
                                    )}
                                >
                                    <div
                                        className={cn(
                                            'w-full min-w-0 overflow-hidden',
                                            isSelect && 'flex items-center justify-center',
                                            meta?.truncate !== false &&
                                                !isSelect &&
                                                cell.column.id !== 'actions' &&
                                                'truncate',
                                            !isSelect && meta?.align === 'center' &&
                                                'flex items-center justify-center',
                                            !isSelect && meta?.align === 'right' &&
                                                'flex items-center justify-end',
                                        )}
                                    >
                                        {flexRender(
                                            cell.column.columnDef.cell,
                                            cell.getContext(),
                                        )}
                                    </div>
                                </td>
                            );
                        })}
                    </tr>
                );
            })}
        </tbody>
    );
}
