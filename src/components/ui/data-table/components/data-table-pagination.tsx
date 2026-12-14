'use client';

import {
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Check,
} from 'lucide-react';

import type { DataTablePaginationProps } from '../types';
import { PageBtn } from '../data-table-page-button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu/dropdown-menu';

const PAGE_SIZES = [10, 25, 50, 100];

export function DataTablePagination<T extends object>({
    table,
}: Readonly<DataTablePaginationProps<T>>) {
    const { pageIndex, pageSize } = table.getState().pagination;
    const pageCount = Math.max(table.getPageCount(), 1);

    return (
        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-2 text-xs sm:text-sm">
                <span className="text-(--text-secondary) font-medium">Rows</span>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button
                            type="button"
                            className="
                                flex
                                h-8
                                items-center
                                gap-1.5
                                rounded-lg
                                border
                                border-(--border)
                                bg-surface
                                px-2.5
                                text-xs
                                font-medium
                                text-(--text-primary)
                                shadow-xs
                                transition-all
                                hover:border-primary
                                hover:bg-(--surface-hover)
                                focus:outline-none
                            "
                        >
                            <span>{pageSize}</span>
                            <ChevronDown size={13} className="text-(--text-muted)" />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="min-w-28 p-1">
                        {PAGE_SIZES.map((size) => (
                            <DropdownMenuItem
                                key={size}
                                onClick={() => table.setPageSize(size)}
                                className="flex items-center justify-between text-xs py-1.5"
                            >
                                <span>{size} rows</span>
                                {pageSize === size && (
                                    <Check size={13} className="text-primary" />
                                )}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <span className="text-xs sm:text-sm text-(--text-secondary)">
                Page{' '}
                <span className="font-semibold text-(--text-primary)">
                    {pageIndex + 1}
                </span>{' '}
                of{' '}
                <span className="font-semibold text-(--text-primary)">
                    {pageCount}
                </span>
            </span>

            <div className="flex items-center gap-1">
                <PageBtn
                    label="First page"
                    onClick={() => table.setPageIndex(0)}
                    disabled={!table.getCanPreviousPage()}
                >
                    <ChevronsLeft size={15} />
                </PageBtn>

                <PageBtn
                    label="Previous page"
                    onClick={() => table.previousPage()}
                    disabled={!table.getCanPreviousPage()}
                >
                    <ChevronLeft size={15} />
                </PageBtn>

                <PageBtn
                    label="Next page"
                    onClick={() => table.nextPage()}
                    disabled={!table.getCanNextPage()}
                >
                    <ChevronRight size={15} />
                </PageBtn>

                <PageBtn
                    label="Last page"
                    onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                    disabled={!table.getCanNextPage()}
                >
                    <ChevronsRight size={15} />
                </PageBtn>
            </div>
        </div>
    );
}
