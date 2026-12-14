import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';
import { Label } from '@/components/ui/label';

type FormFieldProps = Readonly<{
    label: string;
    htmlFor?: string;
    error?: string;
    hint?: string;
    required?: boolean;
    className?: string;
    children: ReactNode;
}>;

export function FormField({
    label,
    htmlFor,
    error,
    hint,
    required,
    className,
    children,
}: FormFieldProps) {
    return (
        <div className={cn('space-y-1.5', className)}>
            <Label htmlFor={htmlFor} className="flex items-center gap-1.5">
                {label}
                {!required && (
                    <span className="text-[11px] font-normal text-(--text-secondary) opacity-60">
                        Optional
                    </span>
                )}
            </Label>
            {children}
            {error ? (
                <p className="text-xs text-danger">{error}</p>
            ) : hint ? (
                <p className="text-xs text-(--text-secondary)">{hint}</p>
            ) : null}
        </div>
    );
}
