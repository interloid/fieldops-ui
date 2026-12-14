'use client';

import * as PopoverPrimitive from '@radix-ui/react-popover';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;
export const PopoverAnchor = PopoverPrimitive.Anchor;

export function PopoverContent({
    className,
    sideOffset = 8,
    align = 'start',
    ...props
}: ComponentProps<typeof PopoverPrimitive.Content>) {
    return (
        <PopoverPrimitive.Portal>
            <PopoverPrimitive.Content
                sideOffset={sideOffset}
                align={align}
                className={cn(
                    `
                    z-50 w-64 overflow-hidden
                    rounded-xl bg-surface p-3
                    shadow-[0_2px_8px_rgba(0,0,0,0.08),0_16px_40px_-12px_rgba(0,0,0,0.28)]
                    ring-1 ring-[var(--border-subtle)]
                    data-[state=open]:animate-[fadeInUp_0.15s_ease]
                    `,
                    className,
                )}
                {...props}
            />
        </PopoverPrimitive.Portal>
    );
}
