import { useEffect, useMemo, useRef, useState } from "react";
import {
    getCoreRowModel,
    getFilteredRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
    type ColumnDef,
    type ColumnFiltersState,
    type VisibilityState,
} from "@tanstack/react-table";
import { DataTableProps, type TableDensity } from "./types";
import { DataTableToolbar } from "./components/data-table-toolbar";
import { DataTableHeader } from "./components/data-table-header";
import { DataTableBody } from "./components/data-table-body";
import { DataTableFooter } from "./components/data-table-footer";
import { filterFnForVariant } from "./components/column-filter";
import { extractVisibleIncludes } from "./utils/include-utils";
import { Checkbox } from "../checkbox/checkbox";
import { cn } from "@/lib/cn";


export function DataTable<T extends object>({
    columns: userColumns,
    data,
    className,
    getRowId,
    loading = false,
    emptyMessage = "No data available",
    recordLabel = "record",
    searchPlaceholder,
    actions,
    toolbarEnd,
    onDeleteSelected,
    exportFileName,
    exportColumns,
    views,
    viewsKey,
    enableViews = true,
    enableExport = true,
    initialFilters,
    defaultPageSize = 25,
    density: propDensity = 'compact',
    onDensityChange: propOnDensityChange,
    enableDensityToggle = true,
    striped = true,
    selectionColor = 'primary',
    verticalLines = true,
    onIncludesChange,
    columnVisibility: propColumnVisibility,
    onColumnVisibilityChange: propOnColumnVisibilityChange,
    columnOrder: propColumnOrder,
    onColumnOrderChange: propOnColumnOrderChange,
    enableColumnReordering = true,
}: Readonly<DataTableProps<T>>) {

    const [internalDensity, setInternalDensity] = useState<TableDensity>(propDensity ?? 'compact');
    const density = propDensity !== 'compact' && propDensity !== internalDensity ? propDensity : internalDensity;
    const handleDensityChange = (d: TableDensity) => {
        setInternalDensity(d);
        propOnDensityChange?.(d);
    };

    const [globalFilter, setGlobalFilter] = useState("");
    const [rowSelection, setRowSelection] = useState({});
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>(
        initialFilters ?? [],
    );

    const columns = useMemo<ColumnDef<T>[]>(() => {
        const selectColumn: ColumnDef<T> = {
            id: 'select',
            header: ({ table }) => (
                <div className="flex items-center justify-center w-full">
                    <Checkbox
                        checked={table.getIsAllPageRowsSelected()}
                        indeterminate={table.getIsSomePageRowsSelected()}
                        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                        ariaLabel="Select all"
                        variant="header"
                    />
                </div>
            ),
            cell: ({ row }) => (
                <div className="flex items-center justify-center w-full">
                    <Checkbox
                        checked={row.getIsSelected()}
                        indeterminate={row.getIsSomeSelected()}
                        onCheckedChange={(value) => row.toggleSelected(!!value)}
                        ariaLabel="Select row"
                        variant="row"
                    />
                </div>
            ),
            enableSorting: false,
            enableHiding: false,
            enableResizing: false,
            size: 44,
            minSize: 44,
            maxSize: 44,
            meta: {
                minWidth: 44,
                maxWidth: 44,
                align: 'center',
            },
        };

        // Attach the appropriate filter fn to any column that declares a variant.
        const withFilters = userColumns.map((col) => {
            const variant = col.meta?.filterVariant;
            if (!variant || col.filterFn) return col;
            return { ...col, filterFn: filterFnForVariant<T>(variant) };
        });

        return [selectColumn, ...withFilters];
    }, [userColumns]);

    const initialHidden = useMemo(
        () =>
            Object.fromEntries(
                userColumns
                    .filter((c) => c.meta?.defaultHidden && c.id)
                    .map((c) => [c.id as string, false]),
            ),
        [userColumns],
    );

    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
        propColumnVisibility ?? initialHidden,
    );

    useEffect(() => {
        if (propColumnVisibility) {
            setColumnVisibility(propColumnVisibility);
        }
    }, [propColumnVisibility]);

    const lastIncludesRef = useRef<string | null>(null);

    useEffect(() => {
        if (!onIncludesChange) return;
        const visibleIncludes = extractVisibleIncludes(userColumns, columnVisibility);
        const key = [...visibleIncludes].sort().join(',');
        if (lastIncludesRef.current !== key) {
            lastIncludesRef.current = key;
            onIncludesChange(visibleIncludes);
        }
    }, [columnVisibility, userColumns, onIncludesChange]);

    const [columnOrder, setColumnOrder] = useState<string[]>(() => {
        if (propColumnOrder) return propColumnOrder;
        if (viewsKey && typeof window !== 'undefined') {
            try {
                const saved = localStorage.getItem(`fieldops_col_order_${viewsKey}`);
                if (saved) {
                    const parsed = JSON.parse(saved);
                    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
                }
            } catch {}
        }
        return [];
    });

    useEffect(() => {
        if (propColumnOrder) {
            setColumnOrder(propColumnOrder);
            return;
        }
        const currentIds = columns
            .map((c) => (c.id ?? (c as { accessorKey?: string }).accessorKey ?? ''))
            .filter(Boolean);

        setColumnOrder((prev) => {
            if (!prev.length) return currentIds;
            const valid = prev.filter((id) => currentIds.includes(id));
            const newCols = currentIds.filter((id) => !valid.includes(id));
            return [...valid, ...newCols];
        });
    }, [columns, propColumnOrder]);

    const handleColumnOrderChange = (newOrder: string[]) => {
        setColumnOrder(newOrder);
        propOnColumnOrderChange?.(newOrder);
        if (viewsKey && typeof window !== 'undefined') {
            try {
                localStorage.setItem(`fieldops_col_order_${viewsKey}`, JSON.stringify(newOrder));
            } catch {}
        }
    };

    const table = useReactTable<T>({
        data,
        columns,
        getRowId,
        enableRowSelection: true,
        enableColumnResizing: true,
        columnResizeMode: 'onChange',
        defaultColumn: {
            minSize: 80,
            size: 180,
            maxSize: 640,
        },
        onRowSelectionChange: setRowSelection,
        onGlobalFilterChange: setGlobalFilter,
        onColumnFiltersChange: setColumnFilters,
        onColumnVisibilityChange: (updaterOrValue) => {
            const next =
                typeof updaterOrValue === 'function'
                    ? updaterOrValue(columnVisibility)
                    : updaterOrValue;

            // Ensure every table always has at least one content column visible
            const hideableCols = table
                .getAllLeafColumns()
                .filter((c) => c.getCanHide() && c.id !== '__select' && c.id !== 'select');
            const hasRemaining = hideableCols.some((col) => next[col.id] !== false);
            if (!hasRemaining && hideableCols.length > 0) {
                return;
            }

            setColumnVisibility(next);
            propOnColumnVisibilityChange?.(next);
        },
        onColumnOrderChange: (updaterOrValue) => {
            const next =
                typeof updaterOrValue === 'function'
                    ? updaterOrValue(columnOrder)
                    : updaterOrValue;
            handleColumnOrderChange(next);
        },
        state: {
            globalFilter,
            rowSelection,
            columnFilters,
            columnVisibility,
            columnOrder,
        },
        initialState: {
            pagination: {
                pageSize: defaultPageSize,
            },
        },
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
        getPaginationRowModel: getPaginationRowModel(),
    });

    const selectedRows = table
        .getFilteredSelectedRowModel()
        .rows.map((r) => r.original);

    const handleDeleteSelected = () => {
        if (!onDeleteSelected || selectedRows.length === 0) return;
        onDeleteSelected(selectedRows);
        setRowSelection({});
    };

    const effectiveViewsKey =
        viewsKey ??
        (recordLabel
            ? `${recordLabel.toLowerCase().replace(/\s+/g, '-')}-views`
            : undefined);

    const handleExport = () => {
        // Collect all visible leaf columns that are actual data columns
        const visibleCols = table
            .getVisibleLeafColumns()
            .filter((col) => {
                if (
                    col.id === 'select' ||
                    col.id === '__select' ||
                    col.id === 'actions' ||
                    col.id === 'action'
                ) {
                    return false;
                }
                if (col.id.toLowerCase().includes('action')) {
                    return false;
                }
                return true;
            });

        if (visibleCols.length === 0) return;

        // If user has checked specific rows, export only those; otherwise all filtered rows
        const targetRows =
            table.getFilteredSelectedRowModel().rows.length > 0
                ? table.getFilteredSelectedRowModel().rows
                : table.getFilteredRowModel().rows;

        if (targetRows.length === 0) return;

        const colsWithLabels = visibleCols.map((col) => {
            const matchingExportCol = exportColumns?.find(
                (ec) => String(ec.key) === col.id,
            );
            const meta = col.columnDef.meta;
            const header = col.columnDef.header;
            let label =
                matchingExportCol?.label ??
                meta?.columnLabel ??
                meta?.filterLabel;
            if (!label) {
                if (typeof header === 'string' && header.trim()) {
                    label = header;
                } else {
                    label = col.id
                        .replace(/_/g, ' ')
                        .replace(/([a-z])([A-Z])/g, '$1 $2')
                        .replace(/\b([a-z])/g, (c) => c.toUpperCase());
                }
            }
            return {
                id: col.id,
                label,
            };
        });

        const escape = (v: unknown): string => {
            if (v == null) return '""';
            if (v instanceof Date) return `"${v.toISOString()}"`;
            if (Array.isArray(v)) {
                return `"${v.map((item) => String(item ?? '')).join('; ').replace(/"/g, '""')}"`;
            }
            if (typeof v === 'object') {
                const obj = v as Record<string, unknown>;
                if (typeof obj.name === 'string') return `"${obj.name.replace(/"/g, '""')}"`;
                if (typeof obj.label === 'string') return `"${obj.label.replace(/"/g, '""')}"`;
                if (typeof obj.title === 'string') return `"${obj.title.replace(/"/g, '""')}"`;
                return `"${JSON.stringify(v).replace(/"/g, '""')}"`;
            }
            return `"${String(v).replace(/"/g, '""')}"`;
        };

        const header = colsWithLabels.map((c) => escape(c.label)).join(',');
        const body = targetRows
            .map((row) =>
                colsWithLabels
                    .map((c) => {
                        let val: unknown = undefined;
                        try {
                            val = row.getValue(c.id);
                        } catch {}
                        if (val === undefined || val === null) {
                            val = (row.original as Record<string, unknown>)[c.id];
                        }
                        return escape(val);
                    })
                    .join(','),
            )
            .join('\n');

        const csv = `${header}\n${body}`;
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        const defaultFilename = `${recordLabel ? recordLabel.replace(/\s+/g, '-') : 'export'}.csv`;
        link.download = exportFileName ?? defaultFilename;
        link.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className={cn('flex min-h-[calc(100vh-180px)] flex-col gap-3', className)}>
            <DataTableToolbar
                table={table}
                actions={actions}
                searchPlaceholder={searchPlaceholder}
                globalFilter={globalFilter}
                selectedCount={selectedRows.length}
                filteredRowCount={table.getFilteredRowModel().rows.length}
                onGlobalFilterChange={setGlobalFilter}
                onDeleteSelected={onDeleteSelected ? handleDeleteSelected : undefined}
                onExport={enableExport ? handleExport : undefined}
                toolbarEnd={toolbarEnd}
                views={views}
                viewsKey={effectiveViewsKey}
                enableViews={enableViews}
                columnFilters={columnFilters}
                onApplyView={(v) => setColumnFilters(v ?? [])}
                density={density}
                onDensityChange={handleDensityChange}
                enableDensityToggle={enableDensityToggle}
                recordLabel={recordLabel}
            />

            {/* Table container: height adapts to rows and scrolls when exceeding viewport */}
            <div className="flex flex-col overflow-hidden rounded-2xl border border-(--border) bg-surface shadow-[var(--shadow-md)] hover:shadow-[var(--shadow-hover)] hover:border-[var(--border-primary)] transition-[border-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]">
                <div className="overflow-auto max-h-[calc(100vh-260px)]">
                    <table
                        className="min-w-full table-fixed border-separate border-spacing-0"
                        style={{ width: table.getCenterTotalSize() }}
                    >
                        <colgroup>
                            {table.getVisibleLeafColumns().map((col) => {
                                const meta = col.columnDef.meta;
                                const isSelect = col.id === 'select';
                                return (
                                    <col
                                        key={col.id}
                                        className={isSelect ? 'w-11 min-w-11 max-w-11' : undefined}
                                        style={{
                                            width: isSelect ? 44 : (col.getIsResizing() || col.columnDef.size !== undefined ? col.getSize() : undefined),
                                            minWidth: isSelect ? 44 : meta?.minWidth,
                                            maxWidth: isSelect ? 44 : meta?.maxWidth,
                                        }}
                                    />
                                );
                            })}
                        </colgroup>
                        <DataTableHeader
                            table={table}
                            density={density}
                            verticalLines={verticalLines}
                            enableColumnReordering={enableColumnReordering}
                            onColumnOrderChange={handleColumnOrderChange}
                        />
                        <DataTableBody
                            table={table}
                            loading={loading}
                            emptyMessage={emptyMessage}
                            columnCount={table.getVisibleLeafColumns().length}
                            density={density}
                            striped={striped}
                            selectionColor={selectionColor}
                            verticalLines={verticalLines}
                        />
                    </table>
                </div>
            </div>

            <div className="sticky bottom-2 z-20 mt-auto overflow-hidden rounded-2xl border border-(--border) bg-surface shadow-[var(--shadow-md)]">
                <DataTableFooter
                    table={table}
                    recordLabel={recordLabel}
                    loading={loading}
                />
            </div>
        </div>
    );
}
