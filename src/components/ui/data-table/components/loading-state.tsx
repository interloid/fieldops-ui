'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/cn';

interface DataTableLoadingStateProps {
    columnCount: number;
    rowCount?: number;
    verticalLines?: boolean;
}

const WIDTH_CLASSES = ['w-20', 'w-32', 'w-24', 'w-36', 'w-28', 'w-16'];

export function DataTableLoadingState({
    columnCount,
    rowCount = 6,
    verticalLines = true,
}: Readonly<DataTableLoadingStateProps>) {
    return (
        <tbody>
            {Array.from({ length: rowCount }).map((_, rowIndex) => (
                <tr
                    key={rowIndex}
                    className="border-b border-[color-mix(in_srgb,var(--text-primary)_4%,transparent)]"
                >
                    {Array.from({ length: columnCount }).map((_, colIndex) => {
                        const isFirst = colIndex === 0;
                        const widthClass =
                            WIDTH_CLASSES[(rowIndex + colIndex) % WIDTH_CLASSES.length];
                        return (
                            <td
                                key={colIndex}
                                style={{ width: isFirst ? 44 : undefined }}
                                className={cn(
                                    isFirst ? 'w-11 min-w-11 max-w-11 px-0 text-center' : 'px-4 py-3.5',
                                    'align-middle',
                                    'border-b border-[color-mix(in_srgb,var(--text-primary)_4%,transparent)]',
                                    verticalLines && 'border-r border-[color-mix(in_srgb,var(--text-primary)_3.5%,transparent)] last:border-r-0'
                                )}
                            >
                                {isFirst ? (
                                    <Skeleton className="h-5 w-5 rounded-md mx-auto" />
                                ) : (
                                    <Skeleton className={cn('h-4 rounded-md', widthClass)} />
                                )}
                            </td>
                        );
                    })}
                </tr>
            ))}
        </tbody>
    );
}
