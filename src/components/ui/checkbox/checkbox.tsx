'use client';

import { Check, Minus } from 'lucide-react';

import { cn } from '@/lib/cn';

type CheckboxVariant = 'default' | 'header' | 'row';

type CheckboxProps = Readonly<{
    checked: boolean;
    indeterminate?: boolean;
    onCheckedChange: (checked: boolean) => void;
    ariaLabel?: string;
    variant?: CheckboxVariant;
}>;

export function Checkbox({
    checked,
    indeterminate = false,
    onCheckedChange,
    ariaLabel,
    variant = 'default',
}: CheckboxProps) {
    const filled = checked || indeterminate;

    return (
        <button
            type="button"
            role="checkbox"
            aria-checked={indeterminate ? 'mixed' : checked}
            aria-label={ariaLabel}
            onClick={(e) => {
                e.stopPropagation();
                onCheckedChange(!checked);
            }}
            className={cn(
                'flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all duration-150',

                // Background when NOT checked
                !filled &&
                    'border-(--border) bg-surface hover:border-primary focus-visible:ring-2 focus-visible:ring-(--primary-soft)',

                // Background when checked
                filled &&
                    'border-primary bg-primary text-white shadow-xs',
            )}
        >
            {indeterminate ? (
                <Minus size={12} strokeWidth={2.5} />
            ) : checked ? (
                <Check size={12} strokeWidth={2.5} />
            ) : null}
        </button>
    );
}
