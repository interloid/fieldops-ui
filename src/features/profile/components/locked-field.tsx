'use client';

import type {
    InputHTMLAttributes,
    ReactNode,
    TextareaHTMLAttributes,
} from 'react';
import { Lock } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/cn';

type SharedFieldProps = Readonly<{
    /** Permanently non-editable system field (e.g. login email, system role). */
    blocked?: boolean;
    /** Locked at the form level until the user clicks the global Edit icon. */
    locked?: boolean;
    /** Optional trailing control rendered inside the field (e.g. password eye toggle). */
    trailingAction?: ReactNode;
}>;

type FormControlInputProps = SharedFieldProps &
    Omit<InputHTMLAttributes<HTMLInputElement>, 'disabled' | 'readOnly'>;

/**
 * Borderless input designed for grey `.form-fields` containers:
 * - `blocked`: permanently non-editable, shaded muted background + Lock icon.
 * - `locked`: clean white read-only field awaiting the global form Edit click.
 * - unlocked: active white surface with soft focus shadow/ring, zero border.
 */
export function LockableInput({
    blocked = false,
    locked = false,
    trailingAction,
    className,
    ...props
}: FormControlInputProps) {
    const hasTrailing = blocked || Boolean(trailingAction);

    return (
        <div className="relative">
            <Input
                readOnly={blocked || locked}
                disabled={blocked}
                tabIndex={blocked || locked ? -1 : 0}
                className={cn(
                    hasTrailing && 'pr-10',
                    '!border-0',
                    blocked &&
                        'cursor-not-allowed !bg-(--surface-secondary)/85 text-(--text-secondary) opacity-90 !shadow-none hover:!shadow-none',
                    !blocked &&
                        locked &&
                        'cursor-default select-none !bg-surface/90 text-(--text-primary) !shadow-[0_1px_2px_rgba(16,24,40,0.04)] hover:!shadow-[0_1px_2px_rgba(16,24,40,0.04)] focus-visible:ring-0',
                    !blocked &&
                        !locked &&
                        'ring-1 ring-(--primary)/20 focus-visible:ring-2 focus-visible:ring-(--primary-soft)',
                    className,
                )}
                {...props}
            />

            {blocked ? (
                <span
                    title="Locked — cannot be edited"
                    aria-label="Locked field"
                    className="pointer-events-none absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-(--text-muted)"
                >
                    <Lock size={13} />
                </span>
            ) : trailingAction ? (
                <div className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center">
                    {trailingAction}
                </div>
            ) : null}
        </div>
    );
}

type FormControlTextareaProps = SharedFieldProps &
    Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'disabled' | 'readOnly'>;

export function LockableTextarea({
    blocked = false,
    locked = false,
    className,
    ...props
}: FormControlTextareaProps) {
    return (
        <div className="relative">
            <Textarea
                readOnly={blocked || locked}
                disabled={blocked}
                tabIndex={blocked || locked ? -1 : 0}
                className={cn(
                    '!border-0',
                    blocked &&
                        'cursor-not-allowed !bg-(--surface-secondary)/85 pr-10 text-(--text-secondary) opacity-90 !shadow-none hover:!shadow-none',
                    !blocked &&
                        locked &&
                        'cursor-default select-none !bg-surface/90 text-(--text-primary) !shadow-[0_1px_2px_rgba(16,24,40,0.04)] hover:!shadow-[0_1px_2px_rgba(16,24,40,0.04)] focus-visible:ring-0',
                    !blocked &&
                        !locked &&
                        'ring-1 ring-(--primary)/20 focus-visible:ring-2 focus-visible:ring-(--primary-soft)',
                    className,
                )}
                {...props}
            />
            {blocked && (
                <span
                    title="Locked — cannot be edited"
                    aria-label="Locked field"
                    className="pointer-events-none absolute top-2.5 right-2.5 flex h-6 w-6 items-center justify-center rounded-md text-(--text-muted)"
                >
                    <Lock size={13} />
                </span>
            )}
        </div>
    );
}
