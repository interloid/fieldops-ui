'use client';

import { cn } from '@/lib/cn';

type SwitchProps = Readonly<{
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
    id?: string;
    disabled?: boolean;
}>;

export function Switch({
    checked,
    onCheckedChange,
    id,
    disabled,
}: SwitchProps) {
    return (
        <button
            id={id}
            type="button"
            role="switch"
            aria-checked={checked}
            disabled={disabled}
            onClick={() => onCheckedChange(!checked)}
            className={cn(
                `
                relative inline-flex h-6 w-11 shrink-0 items-center rounded-full
                transition-colors duration-200
                focus-visible:outline-none focus-visible:ring-2
                focus-visible:ring-[color-mix(in_srgb,var(--primary)_35%,transparent)]
                disabled:cursor-not-allowed disabled:opacity-50
                `,
                checked
                    ? 'bg-primary'
                    : 'bg-[color-mix(in_srgb,var(--text-secondary)_30%,transparent)]',
            )}
        >
            <span
                className={cn(
                    'inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-200',
                    checked ? 'translate-x-5' : 'translate-x-0.5',
                )}
            />
        </button>
    );
}
