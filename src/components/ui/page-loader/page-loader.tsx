import Image from 'next/image';
import { cn } from '@/lib/cn';

type PageLoaderProps = Readonly<{
    /** Caption under the mark. */
    label?: string;
    /** Subtext or status detail. */
    description?: string;
    /**
     * `page` fills the routed content area (default).
     * `screen` covers the viewport — for the pre-layout auth/boot gate.
     */
    variant?: 'page' | 'screen';
    className?: string;
}>;

/**
 * Minimal branded loader in sync with FieldOps design system:
 * - Clean, quiet, minimal aesthetic
 * - Refined circular spinner ring framing the FieldOps mark
 * - Clean status typography and sleek indeterminate progress indicator
 * - GPU-accelerated and honors prefers-reduced-motion
 */
export function PageLoader({
    label = 'Loading FieldOps',
    description,
    variant = 'page',
    className,
}: PageLoaderProps) {
    return (
        <div
            role="status"
            aria-live="polite"
            aria-busy="true"
            className={cn(
                'relative flex w-full flex-col items-center justify-center',
                variant === 'screen'
                    ? 'fixed inset-0 z-50 h-screen w-screen bg-background'
                    : 'min-h-[50vh] rounded-2xl bg-background py-12',
                className,
            )}
        >
            {/* Subtle ambient background wash */}
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_45%,color-mix(in_srgb,var(--primary)_5%,transparent)_0%,transparent_70%)]"
            />

            {/* Central minimalist card */}
            <div className="loader-fade-in relative z-10 flex flex-col items-center gap-4 rounded-2xl border border-(--border-subtle) bg-surface/90 px-8 py-7 shadow-xs backdrop-blur-xs min-w-56 max-w-sm">
                {/* Brand mark with minimal circular spinner */}
                <div className="relative flex h-14 w-14 items-center justify-center">
                    {/* Track ring */}
                    <div
                        aria-hidden
                        className="absolute inset-0 rounded-full border-2 border-[color-mix(in_srgb,var(--primary)_15%,transparent)]"
                    />
                    {/* Active spinner arc */}
                    <div
                        aria-hidden
                        className="absolute inset-0 rounded-full border-2 border-primary border-t-transparent animate-spin"
                    />
                    {/* Centered logo node */}
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-surface border border-(--border-subtle) shadow-xs">
                        <Image
                            src="/Fieldops_logo_sm.webp"
                            alt="FieldOps"
                            width={20}
                            height={20}
                            priority
                            className="h-5 w-5 object-contain"
                        />
                    </div>
                </div>

                {/* Status info & progress */}
                <div className="flex flex-col items-center gap-2 text-center">
                    <span className="text-sm font-medium text-(--text-primary)">
                        {label}
                    </span>

                    {description && (
                        <p className="max-w-64 text-xs text-(--text-secondary)">
                            {description}
                        </p>
                    )}

                    {/* Minimal indeterminate progress line */}
                    <div
                        aria-hidden
                        className="mt-1 h-0.5 w-32 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--text-secondary)_15%,transparent)]"
                    >
                        <div className="loader-minimal-bar h-full rounded-full bg-primary" />
                    </div>
                </div>
            </div>
        </div>
    );
}
