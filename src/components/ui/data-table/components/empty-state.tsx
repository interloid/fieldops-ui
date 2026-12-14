'use client';

import { Inbox } from 'lucide-react';

interface DataTableEmptyStateProps {
    message?: string;
    description?: string;
}

export function DataTableEmptyState({
    message = 'No data available',
    description = 'Try adjusting your search query, clearing active filters, or switching views.',
}: Readonly<DataTableEmptyStateProps>) {
    return (
        <div className="sticky left-0 flex min-h-[340px] w-full flex-col items-center justify-center px-6 py-12 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-(--border) bg-(--surface-muted) text-(--text-muted) shadow-xs">
                <Inbox size={26} className="stroke-[1.75]" />
            </div>
            <p className="text-base font-semibold text-(--text-primary)">
                {message}
            </p>
            {description && (
                <p className="mt-1.5 max-w-sm text-xs sm:text-sm text-(--text-secondary) leading-relaxed">
                    {description}
                </p>
            )}
        </div>
    );
}
