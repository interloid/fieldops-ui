import type { ReactNode } from "react";
import type {
    ColumnDef,
    ColumnFiltersState,
    Table,
 } from "@tanstack/react-table";
import type { SavedView } from "@/store/table-views-store";

export type DataTableAlignment =
  | "left"
  | "center"
  | "right";

export type DataTableVariant =
  | "text"
  | "badge"
  | "status"
  | "avatar"
  | "progress"
  | "date"
  | "actions";

export type TableDensity = 'compact' | 'normal' | 'spacious';

export type TableSelectionColor = 'primary' | 'blue' | 'indigo' | 'emerald' | 'amber' | 'neutral';

export interface DataTableProps<T extends object> {
    columns: DataTableColumnDef<T>[];
    data: T[];
    toolbar?: DataTableToolbarOptions;
    loading?: boolean;
    emptyMessage?: string;
    recordLabel?: string;
    getRowId?: (row: T) => string;
    className?: string;
    selection?: DataTableSelectionProps<T>;
    export?: DataTableExportProps<T>;

    /* Convenience flat props used by feature tables. */
    searchPlaceholder?: string;
    actions?: ReactNode;
    /** Extra controls rendered at the end (right) of the toolbar. */
    toolbarEnd?: ReactNode;
    onDeleteSelected?: (rows: T[]) => void;
    exportFileName?: string;
    exportColumns?: ExportColumn<T>[];

    /* Saved filter-view presets (optional). */
    views?: SavedView[];
    viewsKey?: string;
    /** Whether saved filter views are enabled. Defaults to true. */
    enableViews?: boolean;
    /** Whether CSV export is enabled. Defaults to true. */
    enableExport?: boolean;
    /** Initial column filters — used to open on a default view. */
    initialFilters?: ColumnFiltersState;
    /** Default page size, defaults to 25. */
    defaultPageSize?: number;

    /* Configurable table features */
    /** Row density: compact (small padding, tight single-line rows), normal (standard), spacious. Default is 'compact'. */
    density?: TableDensity;
    onDensityChange?: (density: TableDensity) => void;
    /** Whether to show the density toggle in the toolbar. Defaults to true. */
    enableDensityToggle?: boolean;
    /** Whether to alternate row colors (white & light grey zebra striping). Defaults to true. */
    striped?: boolean;
    /** Color scheme for selected rows/cells. Defaults to 'primary'. */
    selectionColor?: TableSelectionColor;
    /** Whether to render lighter vertical column separator lines for column visibility. Defaults to true. */
    verticalLines?: boolean;
    /** Notified when visible relation inclusion requirements change (for dynamic ?include= queries) */
    onIncludesChange?: (includes: string[]) => void;
    /** Controlled column visibility if provided */
    columnVisibility?: Record<string, boolean>;
    onColumnVisibilityChange?: (visibility: Record<string, boolean>) => void;
    /** Controlled or initial column order (array of column IDs). */
    columnOrder?: string[];
    onColumnOrderChange?: (columnOrder: string[]) => void;
    /** Whether columns can be reordered via drag-and-drop. Defaults to true. */
    enableColumnReordering?: boolean;
}

interface DataTableSelectionProps<T extends object> {
    onDeleteSelected?: (rows: T[]) => void;
}

interface DataTableExportProps<T extends object> {
    fileName?: string;
    columns?: ExportColumn<T>[];
}

export type ExportColumn<T> = {
    key: keyof T;
    label: string;
};

export type DataTableColumnDef<T extends object> = ColumnDef<T>;

export interface DataTableToolbarProps<T extends object> {
    table: Table<T>;
    actions?: ReactNode;
    searchPlaceholder?: string;
    globalFilter?: string;
    filteredRowCount?: number;
    selectedCount?: number;
    onGlobalFilterChange?: (value: string) => void;
    onExport?: () => void;
    onDeleteSelected?: () => void;
    toolbarEnd?: ReactNode;
    /* Saved views rendered inline in the same bar. */
    views?: SavedView[];
    viewsKey?: string;
    columnFilters?: ColumnFiltersState;
    onApplyView?: (value: ColumnFiltersState) => void;
    enableViews?: boolean;

    /* Configurable table options */
    density?: TableDensity;
    onDensityChange?: (density: TableDensity) => void;
    enableDensityToggle?: boolean;
    recordLabel?: string;
}

export interface DataTableToolbarOptions {
    searchPlaceholder?: string;
    actions?: ReactNode;
    enableSearch?: boolean;
    enableExport?: boolean;
    onExport?: () => void;
}

export interface DataTableFooterProps<T extends object> {
    table: Table<T>;
    recordLabel: string;
    loading?: boolean;
}

export interface DataTablePaginationProps<T extends object> {
    table: Table<T>;
}
