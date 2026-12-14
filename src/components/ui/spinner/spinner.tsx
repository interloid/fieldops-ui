import { Loader2 } from 'lucide-react';

import { cn } from '@/lib/cn';

type SpinnerProps = {
    /** Icon size in px. */
    size?: number;
    className?: string;
    /** Accessible label; also shown as a caption when `label` is set. */
    label?: string;
    /** Center in a padded block (for inline/section loading states). */
    center?: boolean;
};

/** Reusable animated spinner for inline and section-level loading states. */
export function Spinner({ size = 18, className, label, center }: SpinnerProps) {
    const spinner = (
        <span
            className={cn(
                'inline-flex items-center gap-2 text-(--text-secondary)',
                className,
            )}
            role="status"
            aria-label={label ?? 'Loading'}
        >
            <Loader2 size={size} className="animate-spin text-primary" />
            {label && <span className="text-sm">{label}</span>}
        </span>
    );

    if (!center) return spinner;
    return (
        <div className="flex w-full items-center justify-center py-10">
            {spinner}
        </div>
    );
}
