'use client';

import type { DataTableFooterProps } from '../types';
import { DataTablePagination } from './data-table-pagination';

export function DataTableFooter<T extends object>({
    table,
    recordLabel,
    loading = false,
}: Readonly<DataTableFooterProps<T>>) {
    if (loading) {
        return null;
    }

    const filteredCount = table.getFilteredRowModel().rows.length;
    const selectedCount = table.getFilteredSelectedRowModel().rows.length;
    const totalCount = table.getCoreRowModel().rows.length;

    return (
        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-(--border) bg-surface px-4 py-3">
            {/* Left: Row count & selected status badge */}
            <div className="flex items-center gap-3 text-xs sm:text-sm text-(--text-secondary)">
                <div>
                    {filteredCount === totalCount ? (
                        <>
                            Showing{' '}
                            <span className="font-semibold text-(--text-primary)">
                                {totalCount}
                            </span>{' '}
                            {recordLabel}
                            {totalCount === 1 ? '' : 's'}
                        </>
                    ) : (
                        <>
                            Showing{' '}
                            <span className="font-semibold text-(--text-primary)">
                                {filteredCount}
                            </span>{' '}
                            of{' '}
                            <span className="font-semibold text-(--text-primary)">
                                {totalCount}
                            </span>{' '}
                            {recordLabel}
                            {totalCount === 1 ? '' : 's'}
                        </>
                    )}
                </div>

                {selectedCount > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-(--primary-soft) px-2.5 py-0.5 text-xs font-semibold text-primary animate-in fade-in zoom-in-95 duration-150">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                        {selectedCount} selected
                    </span>
                )}
            </div>

            {/* Right: Pagination controls */}
            <DataTablePagination table={table} />
        </footer>
    );
}
