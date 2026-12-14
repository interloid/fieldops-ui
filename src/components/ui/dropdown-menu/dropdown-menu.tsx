'use client';

import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

export const DropdownMenu = DropdownMenuPrimitive.Root;
export const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;
export const DropdownMenuSeparator = function Separator({
    className,
    ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
    return (
        <DropdownMenuPrimitive.Separator
            className={cn('my-1 h-px bg-(--border)', className)}
            {...props}
        />
    );
};

export function DropdownMenuContent({
    className,
    sideOffset = 8,
    align = 'end',
    ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Content>) {
    return (
        <DropdownMenuPrimitive.Portal>
            <DropdownMenuPrimitive.Content
                sideOffset={sideOffset}
                align={align}
                className={cn(
                    `
                    z-50 min-w-48 overflow-hidden
                    rounded-xl border border-(--border)
                    bg-surface p-1.5 shadow-xl
                    data-[state=open]:animate-[fadeInUp_0.15s_ease]
                    `,
                    className,
                )}
                {...props}
            />
        </DropdownMenuPrimitive.Portal>
    );
}

export function DropdownMenuItem({
    className,
    ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Item>) {
    return (
        <DropdownMenuPrimitive.Item
            className={cn(
                `
                relative flex cursor-pointer select-none items-center gap-2
                rounded-lg px-3 py-2 text-sm text-(--text-primary)
                outline-none transition-colors
                focus:bg-[color-mix(in_srgb,var(--primary)_10%,transparent)]
                focus:text-primary
                data-disabled:pointer-events-none
                `,
                className,
            )}
            {...props}
        />
    );
}

export function DropdownMenuLabel({
    className,
    ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Label>) {
    return (
        <DropdownMenuPrimitive.Label
            className={cn(
                'px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-(--text-secondary)',
                className,
            )}
            {...props}
        />
    );
}
