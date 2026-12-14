'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export const Drawer = DialogPrimitive.Root;
export const DrawerTrigger = DialogPrimitive.Trigger;
export const DrawerClose = DialogPrimitive.Close;

function isInsidePopper(target: EventTarget | null): boolean {
    return Boolean(
        (target as HTMLElement | null)?.closest?.(
            '[data-radix-select-content],[data-radix-popper-content-wrapper],[data-radix-menu-content],[data-radix-popover-content]',
        ),
    );
}

export function DrawerContent({
    className,
    children,
    onPointerDownOutside,
    onInteractOutside,
    ...props
}: ComponentProps<typeof DialogPrimitive.Content> & {
    children: ReactNode;
}) {
    return (
        <DialogPrimitive.Portal>
            <DialogPrimitive.Overlay
                className="
                    fixed inset-0 z-50
                    bg-black/35 backdrop-blur-[2px]
                    data-[state=open]:animate-[fadeIn_0.3s_cubic-bezier(0.16,1,0.3,1)]
                    data-[state=closed]:animate-[fadeOut_0.2s_cubic-bezier(0.16,1,0.3,1)_forwards]
                "
            />
            <DialogPrimitive.Content
                className={cn(
                    `
                    fixed inset-y-2.5 right-2.5 z-50
                    flex h-[calc(100vh-1.25rem)] w-[calc(100vw-1.25rem)] max-w-lg sm:max-w-xl flex-col
                    rounded-2xl border border-(--border)
                    bg-surface shadow-2xl
                    data-[state=open]:animate-[slideInRight_0.35s_cubic-bezier(0.16,1,0.3,1)]
                    data-[state=closed]:animate-[slideOutRight_0.25s_cubic-bezier(0.16,1,0.3,1)_forwards]
                    focus:outline-none overflow-hidden
                    `,
                    className,
                )}
                onPointerDownOutside={(e) => {
                    if (isInsidePopper(e.target)) e.preventDefault();
                    onPointerDownOutside?.(e);
                }}
                onInteractOutside={(e) => {
                    if (isInsidePopper(e.target)) e.preventDefault();
                    onInteractOutside?.(e);
                }}
                {...props}
            >
                {children}
                <DialogPrimitive.Close
                    className="
                        absolute right-4 top-4 rounded-lg p-1.5
                        text-(--text-secondary)
                        transition-colors
                        hover:bg-[color-mix(in_srgb,var(--text-secondary)_12%,transparent)]
                        hover:text-(--text-primary)
                        focus:outline-none
                    "
                >
                    <X size={18} />
                    <span className="sr-only">Close</span>
                </DialogPrimitive.Close>
            </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
    );
}

export function DrawerHeader({
    className,
    children,
}: Readonly<{
    className?: string;
    children: ReactNode;
}>) {
    return (
        <div
            className={cn(
                'border-b border-(--border-subtle) px-6 py-5 pr-14',
                className,
            )}
        >
            {children}
        </div>
    );
}

export function DrawerTitle({
    className,
    ...props
}: ComponentProps<typeof DialogPrimitive.Title>) {
    return (
        <DialogPrimitive.Title
            className={cn(
                'text-lg font-bold text-(--text-primary)',
                className,
            )}
            {...props}
        />
    );
}

export function DrawerDescription({
    className,
    ...props
}: ComponentProps<typeof DialogPrimitive.Description>) {
    return (
        <DialogPrimitive.Description
            className={cn('text-sm text-(--text-secondary) mt-1', className)}
            {...props}
        />
    );
}

export function DrawerBody({
    className,
    children,
}: Readonly<{
    className?: string;
    children: ReactNode;
}>) {
    return (
        <div className={cn('form-fields flex-1 overflow-y-auto px-6 py-5', className)}>
            {children}
        </div>
    );
}

export function DrawerFooter({
    className,
    children,
}: Readonly<{
    className?: string;
    children: ReactNode;
}>) {
    return (
        <div
            className={cn(
                'flex flex-col gap-2.5 border-t border-(--border-subtle) bg-surface p-5',
                className,
            )}
        >
            {children}
        </div>
    );
}
