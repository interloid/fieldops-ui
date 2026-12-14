import { forwardRef, type TextareaHTMLAttributes } from 'react';

import { cn } from '@/lib/cn';

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
    function Textarea({ className, ...props }, ref) {
        return (
            <textarea
                ref={ref}
                className={cn(
                    `
                    flex min-h-[80px] w-full rounded-lg
                    border border-transparent
                    bg-surface
                    shadow-[0_1px_2px_rgba(16,24,40,0.06),0_6px_16px_-6px_rgba(16,24,40,0.16)]
                    px-3 py-2 text-sm text-(--text-primary)
                    transition-all duration-200
                    placeholder:text-(--text-secondary)
                    hover:shadow-[0_2px_4px_rgba(16,24,40,0.08),0_10px_24px_-6px_rgba(16,24,40,0.22)]
                    focus-visible:outline-none
                    focus-visible:border-primary
                    focus-visible:ring-2
                    focus-visible:ring-[color-mix(in_srgb,var(--primary)_30%,transparent)]
                    focus-visible:shadow-[0_2px_4px_rgba(16,24,40,0.08),0_12px_28px_-6px_rgba(16,24,40,0.24)]
                    disabled:cursor-not-allowed disabled:opacity-50
                    `,
                    className,
                )}
                {...props}
            />
        );
    },
);

export default Textarea;
