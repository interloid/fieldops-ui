import { cn } from '@/lib/cn';

export function Skeleton({
    className,
    style,
}: {
    className?: string;
    style?: React.CSSProperties;
}) {
    return (
        <div
            style={style}
            className={cn(
                'animate-pulse rounded-md bg-[color-mix(in_srgb,var(--text-secondary)_18%,transparent)]',
                className,
            )}
        />
    );
}
