import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export type BadgeVariant =
    | 'neutral'
    | 'primary'
    | 'success'
    | 'warning'
    | 'danger';

const badgeVariants: Record<BadgeVariant, string> = {
    neutral:
        'bg-[color-mix(in_srgb,var(--text-secondary)_15%,transparent)] text-(--text-secondary)',
    primary:
        'bg-[color-mix(in_srgb,var(--primary)_15%,transparent)] text-primary',
    success:
        'bg-[color-mix(in_srgb,var(--success)_15%,transparent)] text-success',
    warning:
        'bg-[color-mix(in_srgb,var(--warning)_18%,transparent)] text-warning',
    danger:
        'bg-[color-mix(in_srgb,var(--danger)_15%,transparent)] text-danger',
};

/** Dot color per variant, used by the `dot` style. */
const dotColors: Record<BadgeVariant, string> = {
    neutral: 'bg-[var(--text-secondary)]',
    primary: 'bg-primary',
    success: 'bg-success',
    warning: 'bg-warning',
    danger: 'bg-danger',
};

type BadgeProps = Readonly<{
    children: ReactNode;
    variant?: BadgeVariant;
    /**
     * Render as a colored status dot followed by the label (no fill),
     * instead of a filled pill. Best for status/priority columns.
     */
    dot?: boolean;
    className?: string;
}>;

export function Badge({
    children,
    variant = 'neutral',
    dot = false,
    className,
}: BadgeProps) {
    if (dot) {
        return (
            <span
                className={cn(
                    `
                    inline-flex
                    items-center
                    gap-1.5
                    text-xs
                    font-medium
                    text-(--text-primary)
                    `,
                    className,
                )}
            >
                <span
                    className={cn(
                        'h-1.5 w-1.5 shrink-0 rounded-full',
                        dotColors[variant],
                    )}
                    aria-hidden
                />
                {children}
            </span>
        );
    }

    return (
        <span
            className={cn(
                `
                inline-flex
                items-center
                rounded-full
                px-2.5
                py-0.5
                text-xs
                font-medium
                `,
                badgeVariants[variant],
                className,
            )}
        >
            {children}
        </span>
    );
}
