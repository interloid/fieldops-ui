'use client';

import { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function PageBtn({
    label,
    onClick,
    disabled,
    children,
}: Readonly<{
    label: string;
    onClick: () => void;
    disabled: boolean;
    children: ReactNode;
}>) {
    return (
        <button
            type="button"
            aria-label={label}
            onClick={onClick}
            disabled={disabled}
            className={cn(
                'flex h-8 w-8 items-center justify-center rounded-lg border border-(--border) bg-surface text-(--text-secondary) shadow-xs transition-all duration-150',
                'hover:bg-(--surface-hover) hover:text-(--text-primary) hover:border-[color-mix(in_srgb,var(--text-secondary)_30%,var(--border))]',
                'active:scale-95 disabled:pointer-events-none disabled:opacity-30',
            )}
        >
            {children}
        </button>
    );
}
