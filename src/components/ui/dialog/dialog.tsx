'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/cn';

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

/** True when an event originates inside a portaled Radix popper (Select,
 * Dropdown, Popover, Tooltip). Those render outside the dialog's DOM subtree,
 * so without this guard interacting with them dismisses the dialog. */
function isInsidePopper(target: EventTarget | null): boolean {
    return Boolean(
        (target as HTMLElement | null)?.closest?.(
            '[data-radix-select-content],[data-radix-popper-content-wrapper],[data-radix-menu-content],[data-radix-popover-content]',
        ),
    );
}

export function DialogContent({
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
                    bg-black/50 backdrop-blur-sm
                    data-[state=open]:animate-[fadeInUp_0.2s_ease]
                "
            />
            <DialogPrimitive.Content
                className={cn(
                    `
                    fixed left-1/2 top-1/2 z-50
                    w-full max-w-lg -translate-x-1/2 -translate-y-1/2
                    rounded-2xl border border-(--border)
                    bg-surface p-6 shadow-2xl
                    duration-200
                    data-[state=open]:animate-[fadeInUp_0.25s_ease]
                    focus:outline-none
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
                        absolute right-4 top-4 rounded-lg p-1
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

export function DialogHeader({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return <div className={cn('mb-5 space-y-1', className)}>{children}</div>;
}

export function DialogTitle({
    className,
    ...props
}: ComponentProps<typeof DialogPrimitive.Title>) {
    return (
        <DialogPrimitive.Title
            className={cn(
                'text-lg font-semibold text-(--text-primary)',
                className,
            )}
            {...props}
        />
    );
}

export function DialogDescription({
    className,
    ...props
}: ComponentProps<typeof DialogPrimitive.Description>) {
    return (
        <DialogPrimitive.Description
            className={cn('text-sm text-(--text-secondary)', className)}
            {...props}
        />
    );
}

export function DialogFooter({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className={cn('mt-6 flex justify-end gap-3', className)}>{children}</div>
    );
}
