import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

type FormSectionProps = Readonly<{
    title: string;
    description?: string;
    icon?: ReactNode;
    columns?: 1 | 2 | 3;
    children: ReactNode;
}>;

const columnClass: Record<1 | 2 | 3, string> = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
};

export function FormSection({
    title,
    description,
    icon,
    columns = 2,
    children,
}: FormSectionProps) {
    return (
        // Shaded container + surface-toned fields (see .form-fields in
        // globals.css) — the same shade-difference treatment as the auth forms.
        <section className="form-fields space-y-4 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-5">
            <div className="flex items-center gap-2.5">
                {icon && (
                    <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                        {icon}
                    </span>
                )}
                <div>
                    <h3 className="text-sm font-semibold text-(--text-primary)">
                        {title}
                    </h3>
                    {description && (
                        <p className="text-xs text-(--text-secondary)">
                            {description}
                        </p>
                    )}
                </div>
            </div>

            <div className={cn('grid gap-4', columnClass[columns])}>
                {children}
            </div>
        </section>
    );
}
