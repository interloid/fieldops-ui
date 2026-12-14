import "@tanstack/react-table";
import type { RowData } from "@tanstack/react-table";

declare module "@tanstack/react-table" {
    interface ColumnMeta<TData extends RowData, TValue> {
        align?: "left" | "center" | "right";

        truncate?: boolean;

        sticky?: "left" | "right";

        variant?:
            | "text"
            | "badge"
            | "status"
            | "avatar"
            | "progress"
            | "date"
            | "actions";

        minWidth?: number;

        maxWidth?: number;

        className?: string;

        /** Whether this column represents a related entity join */
        relation?: boolean | string;

        /** Specific relation query identifier to include from backend (e.g. 'customer', 'technician') */
        include?: string;

        /** Display name of the parent relation table (e.g. 'Customer', 'Technician') */
        relationTable?: string;

        /** Human-readable label in the column visibility menu */
        columnLabel?: string;

        /** Whether column is hidden by default */
        defaultHidden?: boolean;

        /** Filter configuration */
        filterVariant?: string;
        filterLabel?: string;
        filterOptions?: readonly string[] | string[];
    }
}
