'use client';

import { useState } from 'react';
import {
    flexRender,
    type Table,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown, GripVertical } from 'lucide-react';
import { cn } from '@/lib/cn';
import { ColumnFilter } from './column-filter';

import type { TableDensity } from '../types';

type DataTableHeaderProps<T extends object> = Readonly<{
    table: Table<T>;
    density?: TableDensity;
    verticalLines?: boolean;
    enableColumnReordering?: boolean;
    onColumnOrderChange?: (columnOrder: string[]) => void;
}>;

const DENSITY_HEADER_CELL: Record<TableDensity, string> = {
    compact: 'px-3.5 py-2.5 text-xs sm:text-[13px] h-11',
    normal: 'px-4 py-3 text-[13px] sm:text-sm h-12.5',
    spacious: 'px-5 py-3.5 text-sm sm:text-[15px] h-14',
};

const HEADER_BG =
    'bg-[color-mix(in_srgb,var(--surface-container)_55%,var(--surface-muted))] dark:bg-[color-mix(in_srgb,var(--surface-container)_80%,#151718)]';

export function DataTableHeader<T extends object>({
    table,
    density = 'compact',
    verticalLines = true,
    enableColumnReordering = true,
    onColumnOrderChange,
}: DataTableHeaderProps<T>) {
    const [draggingColumnId, setDraggingColumnId] = useState<string | null>(null);
    const [dropTarget, setDropTarget] = useState<{ id: string; position: 'left' | 'right' } | null>(null);

    const handleDragStart = (e: React.DragEvent<HTMLElement>, columnId: string) => {
        e.dataTransfer.setData('text/plain', columnId);
        e.dataTransfer.effectAllowed = 'move';
        setDraggingColumnId(columnId);
    };

    const handleDragOver = (e: React.DragEvent<HTMLElement>, columnId: string) => {
        if (!draggingColumnId || draggingColumnId === columnId || columnId === 'select') return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        const rect = e.currentTarget.getBoundingClientRect();
        const position = e.clientX < rect.left + rect.width / 2 ? 'left' : 'right';
        setDropTarget({ id: columnId, position });
    };

    const handleDragLeave = (e: React.DragEvent<HTMLTableCellElement>) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            setDropTarget(null);
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLElement>, targetColumnId: string) => {
        e.preventDefault();
        if (!draggingColumnId || draggingColumnId === targetColumnId || targetColumnId === 'select') {
            setDraggingColumnId(null);
            setDropTarget(null);
            return;
        }

        const currentOrder = table.getState().columnOrder?.length
            ? [...table.getState().columnOrder]
            : table.getAllLeafColumns().map((c) => c.id);

        const fromIndex = currentOrder.indexOf(draggingColumnId);
        let toIndex = currentOrder.indexOf(targetColumnId);

        const rect = e.currentTarget.getBoundingClientRect();
        const isRightHalf = e.clientX > rect.left + rect.width / 2;

        if (fromIndex !== -1 && toIndex !== -1) {
            currentOrder.splice(fromIndex, 1);
            toIndex = currentOrder.indexOf(targetColumnId);
            if (isRightHalf) {
                toIndex += 1;
            }
            currentOrder.splice(toIndex, 0, draggingColumnId);

            // Ensure 'select' stays at index 0 if present
            const selectIndex = currentOrder.indexOf('select');
            if (selectIndex > 0) {
                currentOrder.splice(selectIndex, 1);
                currentOrder.unshift('select');
            }

            table.setColumnOrder(currentOrder);
            onColumnOrderChange?.(currentOrder);
        }

        setDraggingColumnId(null);
        setDropTarget(null);
    };

    const handleDragEnd = () => {
        setDraggingColumnId(null);
        setDropTarget(null);
    };
    return (
        <thead className={cn('sticky top-0 z-20', HEADER_BG)}>
            {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => {
                        const sortable = header.column.getCanSort();
                        const sorted = header.column.getIsSorted();

                        const meta = header.column.columnDef.meta;
                        const filterable =
                            !header.isPlaceholder && Boolean(meta?.filterVariant);

                        const justify = cn(
                            'flex w-full items-center gap-1.5',
                            meta?.align === 'center' && 'justify-center',
                            meta?.align === 'right' && 'justify-end',
                            (!meta?.align || meta.align === 'left') && 'justify-start',
                        );

                        const rawLabel = flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                        );

                        const label =
                            typeof rawLabel === 'string'
                                ? rawLabel
                                      .replace(/_/g, ' ')
                                      .replace(/([a-z])([A-Z])/g, '$1 $2')
                                      .replace(/\b([a-z])/g, (char) => char.toUpperCase())
                                : rawLabel;

                        const isSelect = header.column.id === 'select';
                        const canReorder = enableColumnReordering && !isSelect && !header.isPlaceholder;
                        const isDragging = draggingColumnId === header.column.id;
                        const isDropTarget = dropTarget?.id === header.column.id;

                        const dragHandle = canReorder ? (
                            <span
                                aria-hidden
                                className="opacity-0 group-hover/th:opacity-50 hover:!opacity-100 transition-opacity duration-150 shrink-0 text-(--text-muted) cursor-grab active:cursor-grabbing mr-0.5"
                            >
                                <GripVertical className="h-3 w-3" />
                            </span>
                        ) : null;

                        let content: React.ReactNode = null;
                        if (!header.isPlaceholder) {
                            content = sortable ? (
                                <div className={justify}>
                                    {dragHandle}
                                    <button
                                        type="button"
                                        onClick={header.column.getToggleSortingHandler()}
                                        className={cn(
                                            'group/btn flex min-w-0 items-center gap-1.5 cursor-pointer select-none transition-colors duration-150',
                                            sorted
                                                ? 'text-primary font-bold'
                                                : 'text-(--text-primary) hover:text-primary font-bold'
                                        )}
                                    >
                                        <span className="truncate">{label}</span>
                                        {sorted === 'asc' && (
                                            <ArrowUp className="h-3.5 w-3.5 shrink-0 text-primary animate-in fade-in zoom-in-75 duration-150" />
                                        )}
                                        {sorted === 'desc' && (
                                            <ArrowDown className="h-3.5 w-3.5 shrink-0 text-primary animate-in fade-in zoom-in-75 duration-150" />
                                        )}
                                        {!sorted && (
                                            <ArrowUpDown className="h-3.5 w-3.5 shrink-0 text-(--text-muted) opacity-0 group-hover/btn:opacity-80 transition-opacity duration-150" />
                                        )}
                                    </button>
                                    {filterable && (
                                        <ColumnFilter column={header.column} />
                                    )}
                                </div>
                            ) : (
                                <div className={justify}>
                                    {dragHandle}
                                    <span className="font-bold text-(--text-primary) truncate">
                                        {label}
                                    </span>
                                    {filterable && (
                                        <ColumnFilter column={header.column} />
                                    )}
                                </div>
                            );
                        }

                        const canResize = header.column.getCanResize();
                        return (
                            <th
                                key={header.id}
                                draggable={canReorder && !header.column.getIsResizing()}
                                onDragStart={canReorder ? (e) => handleDragStart(e, header.column.id) : undefined}
                                onDragOver={canReorder ? (e) => handleDragOver(e, header.column.id) : undefined}
                                onDragLeave={canReorder ? handleDragLeave : undefined}
                                onDrop={canReorder ? (e) => handleDrop(e, header.column.id) : undefined}
                                onDragEnd={canReorder ? handleDragEnd : undefined}
                                style={{
                                    width: isSelect ? 44 : header.getSize(),
                                    minWidth: isSelect ? 44 : meta?.minWidth,
                                    maxWidth: isSelect ? 44 : meta?.maxWidth,
                                }}
                                className={cn(
                                    'group/th relative overflow-hidden',
                                    isSelect
                                        ? 'w-11 min-w-11 max-w-11 px-0 text-center'
                                        : cn('max-w-0', DENSITY_HEADER_CELL[density] ?? DENSITY_HEADER_CELL.compact),
                                    HEADER_BG,
                                    'font-bold capitalize tracking-normal',
                                    'text-(--text-primary)',
                                    'whitespace-nowrap select-none',
                                    'border-b border-(--border-subtle)',
                                    verticalLines && 'border-r border-[color-mix(in_srgb,var(--text-primary)_5%,transparent)] last:border-r-0',
                                    !isSelect && meta?.align === 'center' && 'text-center',
                                    !isSelect && meta?.align === 'right' && 'text-right',
                                    !isSelect && (!meta?.align || meta.align === 'left') && 'text-left',

                                    canReorder && 'cursor-grab active:cursor-grabbing hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors',
                                    isDragging && 'opacity-40 bg-primary/10 border-dashed border-primary/50',
                                    isDropTarget && dropTarget?.position === 'left' && 'before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-primary before:z-30 before:shadow-[0_0_8px_var(--primary)]',
                                    isDropTarget && dropTarget?.position === 'right' && 'after:absolute after:right-0 after:top-0 after:bottom-0 after:w-1 after:bg-primary after:z-30 after:shadow-[0_0_8px_var(--primary)]',

                                    meta?.sticky === 'left' &&
                                        cn('sticky left-0 z-30 shadow-[1px_0_0_0_var(--border-subtle)]', HEADER_BG),

                                    meta?.sticky === 'right' &&
                                        cn('sticky right-0 z-30 shadow-[-1px_0_0_0_var(--border-subtle)]', HEADER_BG)
                                )}
                            >
                                {content}

                                {canResize && (
                                    <button
                                        type="button"
                                        draggable={false}
                                        aria-label="Resize column"
                                        onDragStart={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                        }}
                                        onMouseDown={(e) => {
                                            e.stopPropagation();
                                            header.getResizeHandler()(e);
                                        }}
                                        onTouchStart={(e) => {
                                            e.stopPropagation();
                                            header.getResizeHandler()(e);
                                        }}
                                        onClick={(e) => e.stopPropagation()}
                                        style={{ cursor: 'col-resize' }}
                                        className={cn(
                                            'absolute right-0 top-0 z-10 flex h-full w-2 touch-none select-none items-center justify-center',
                                            'opacity-0 transition-opacity group-hover/th:opacity-100',
                                            header.column.getIsResizing() && 'opacity-100',
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                'h-3/5 w-0.5 rounded-full bg-(--border) transition-colors',
                                                header.column.getIsResizing()
                                                    ? 'w-1 bg-primary'
                                                    : 'group-hover/th:bg-primary',
                                            )}
                                        />
                                    </button>
                                )}
                            </th>
                        );
                    })}
                </tr>
            ))}
        </thead>
    );
}
