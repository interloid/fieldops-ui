'use client';

import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

export const Select = SelectPrimitive.Root;
export const SelectGroup = SelectPrimitive.Group;
export const SelectValue = SelectPrimitive.Value;

export function SelectTrigger({
    className,
    children,
    ...props
}: ComponentProps<typeof SelectPrimitive.Trigger>) {
    return (
        <SelectPrimitive.Trigger
            className={cn(
                `
                flex h-10 w-full items-center justify-between gap-2
                rounded-lg border border-transparent
                bg-surface px-3 py-2 text-sm text-(--text-primary)
                shadow-[0_1px_2px_rgba(16,24,40,0.06),0_6px_16px_-6px_rgba(16,24,40,0.16)]
                transition-all duration-200
                data-placeholder:text-(--text-secondary)
                hover:shadow-[0_2px_4px_rgba(16,24,40,0.08),0_10px_24px_-6px_rgba(16,24,40,0.22)]
                focus:outline-none focus:border-primary
                focus:ring-2 focus:ring-[color-mix(in_srgb,var(--primary)_30%,transparent)]
                focus:shadow-[0_2px_4px_rgba(16,24,40,0.08),0_12px_28px_-6px_rgba(16,24,40,0.24)]
                disabled:cursor-not-allowed disabled:opacity-50
                [&>span]:line-clamp-1
                `,
                className,
            )}
            {...props}
        >
            {children}
            <SelectPrimitive.Icon asChild>
                <ChevronDown
                    size={16}
                    className="shrink-0 text-(--text-secondary)"
                />
            </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
    );
}

export function SelectContent({
    className,
    children,
    position = 'popper',
    ...props
}: ComponentProps<typeof SelectPrimitive.Content>) {
    return (
        <SelectPrimitive.Portal>
            <SelectPrimitive.Content
                position={position}
                className={cn(
                    `
                    relative z-50 max-h-72 min-w-32 overflow-hidden
                    rounded-lg border border-(--border)
                    bg-surface p-1 shadow-xl
                    data-[state=open]:animate-[fadeInUp_0.15s_ease]
                    `,
                    position === 'popper' &&
                        'data-[side=bottom]:translate-y-1 data-[side=top]:-translate-y-1',
                    className,
                )}
                {...props}
            >
                <SelectPrimitive.Viewport
                    className={cn(
                        'p-0',
                        position === 'popper' &&
                            'h-(--radix-select-trigger-height) w-full min-w-(--radix-select-trigger-width)',
                    )}
                >
                    {children}
                </SelectPrimitive.Viewport>
            </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
    );
}

export function SelectItem({
    className,
    children,
    ...props
}: ComponentProps<typeof SelectPrimitive.Item>) {
    return (
        <SelectPrimitive.Item
            className={cn(
                `
                relative flex w-full cursor-pointer select-none items-center
                rounded-md py-2 pl-3 pr-8 text-sm text-(--text-primary)
                outline-none transition-colors
                focus:bg-[color-mix(in_srgb,var(--primary)_10%,transparent)]
                focus:text-primary
                data-disabled:pointer-events-none data-disabled:opacity-50
                `,
                className,
            )}
            {...props}
        >
            <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
            <span className="absolute right-2 flex h-4 w-4 items-center justify-center">
                <SelectPrimitive.ItemIndicator>
                    <Check size={15} className="text-primary" />
                </SelectPrimitive.ItemIndicator>
            </span>
        </SelectPrimitive.Item>
    );
}

export function SelectLabel({
    className,
    ...props
}: ComponentProps<typeof SelectPrimitive.Label>) {
    return (
        <SelectPrimitive.Label
            className={cn(
                'px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-(--text-secondary)',
                className,
            )}
            {...props}
        />
    );
}
