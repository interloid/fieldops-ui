'use client';

import { X } from 'lucide-react';
import { cn } from '@/lib/cn';

type SidebarHeaderProps = Readonly<{
    collapsed?: boolean;
    isMobile?: boolean;
    onCloseMobile?: () => void;
}>;

export function SidebarHeader({
    collapsed = false,
    isMobile = false,
    onCloseMobile,
}: SidebarHeaderProps) {
    const ease = 'cubic-bezier(0.4, 0, 0.2, 1)';
    const labelTransition = `max-width 380ms ${ease}, opacity 300ms ${ease}`;

    if (isMobile) {
        return (
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
                <div className="flex items-center gap-3">
                    <img
                        src="/Fieldops_logo_sm.webp"
                        alt="FieldOps"
                        className="h-9 w-9 shrink-0 rounded-2xl bg-white/15 object-contain p-1 ring-1 ring-white/20"
                    />
                    <div>
                        <h1 className="text-base font-bold leading-tight tracking-tight text-white">
                            FieldOps
                        </h1>
                        <p className="text-xs text-white/75">
                            Field Service Platform
                        </p>
                    </div>
                </div>

                {onCloseMobile && (
                    <button
                        type="button"
                        onClick={onCloseMobile}
                        aria-label="Close navigation"
                        className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                    >
                        <X size={18} />
                    </button>
                )}
            </div>
        );
    }

    return (
        <div className="flex items-center px-3.5 py-5">
            <img
                src="/Fieldops_logo_sm.webp"
                alt="FieldOps"
                className="h-9 w-9 shrink-0 rounded-2xl bg-white/15 object-contain p-1 ring-1 ring-white/20"
            />

            <div
                style={{ transition: labelTransition }}
                className={cn(
                    'overflow-hidden whitespace-nowrap ps-3',
                    collapsed ? 'max-w-0 opacity-0' : 'max-w-40 opacity-100',
                )}
            >
                <h1 className="text-base font-bold leading-tight tracking-tight text-white">
                    FieldOps
                </h1>
                <p className="text-xs text-white/75">
                    Field Service Platform
                </p>
            </div>
        </div>
    );
}
