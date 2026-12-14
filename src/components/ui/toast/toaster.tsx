'use client';

import { useEffect, useState, useRef } from 'react';
import {
    AlertCircle,
    AlertTriangle,
    CheckCircle2,
    Info,
    X,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { useToastStore } from './toast-store';
import type { ToastItem, ToastType } from './toast.types';

const TOAST_ICONS: Record<ToastType, typeof CheckCircle2> = {
    success: CheckCircle2,
    error: AlertCircle,
    warning: AlertTriangle,
    info: Info,
};

const TOAST_STYLES: Record<
    ToastType,
    {
        borderColor: string;
        dotColor: string;
        iconColor: string;
        iconBg: string;
        progressColor: string;
    }
> = {
    success: {
        borderColor: 'border-[color-mix(in_srgb,var(--success)_30%,var(--border))]',
        dotColor: 'bg-success',
        iconColor: 'text-success',
        iconBg: 'bg-[color-mix(in_srgb,var(--success)_15%,transparent)]',
        progressColor: 'bg-success',
    },
    error: {
        borderColor: 'border-[color-mix(in_srgb,var(--danger)_30%,var(--border))]',
        dotColor: 'bg-danger',
        iconColor: 'text-danger',
        iconBg: 'bg-[color-mix(in_srgb,var(--danger)_15%,transparent)]',
        progressColor: 'bg-danger',
    },
    warning: {
        borderColor: 'border-[color-mix(in_srgb,var(--warning)_30%,var(--border))]',
        dotColor: 'bg-warning',
        iconColor: 'text-warning',
        iconBg: 'bg-[color-mix(in_srgb,var(--warning)_15%,transparent)]',
        progressColor: 'bg-warning',
    },
    info: {
        borderColor: 'border-[color-mix(in_srgb,var(--primary)_30%,var(--border))]',
        dotColor: 'bg-primary',
        iconColor: 'text-primary',
        iconBg: 'bg-[color-mix(in_srgb,var(--primary)_15%,transparent)]',
        progressColor: 'bg-primary',
    },
};

function ToastCard({ toast }: Readonly<{ toast: ToastItem }>) {
    const removeToast = useToastStore((s) => s.removeToast);
    const Icon = TOAST_ICONS[toast.type];
    const style = TOAST_STYLES[toast.type];

    const [isPaused, setIsPaused] = useState(false);
    const [progress, setProgress] = useState(100);
    const startTimeRef = useRef<number>(toast.createdAt);
    const remainingTimeRef = useRef<number>(toast.duration);
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (!toast.duration || toast.duration <= 0) return;

        if (!isPaused) {
            startTimeRef.current = Date.now();

            // Set dismissal timeout
            timerRef.current = setTimeout(() => {
                removeToast(toast.id);
            }, remainingTimeRef.current);

            // Update smooth progress bar
            const totalDuration = toast.duration;
            intervalRef.current = setInterval(() => {
                const elapsed = Date.now() - startTimeRef.current;
                const currentRemaining = Math.max(0, remainingTimeRef.current - elapsed);
                setProgress((currentRemaining / totalDuration) * 100);
            }, 50);
        }

        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [toast.id, toast.duration, isPaused, removeToast]);

    const handleMouseEnter = () => {
        setIsPaused(true);
        if (timerRef.current) clearTimeout(timerRef.current);
        if (intervalRef.current) clearInterval(intervalRef.current);
        const elapsed = Date.now() - startTimeRef.current;
        remainingTimeRef.current = Math.max(0, remainingTimeRef.current - elapsed);
    };

    const handleMouseLeave = () => {
        setIsPaused(false);
    };

    return (
        <div
            role="status"
            aria-live="polite"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            className={cn(
                'pointer-events-auto flex w-full flex-col overflow-hidden rounded-xl border bg-surface shadow-xl backdrop-blur-md transition-all duration-200 animate-in fade-in slide-in-from-top-3',
                style.borderColor,
            )}
        >
            {/* Card Header with Table / Event Name & Timestamp */}
            <div className="flex items-center justify-between border-b border-(--border-subtle) bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] px-3.5 py-2">
                <div className="flex items-center gap-2">
                    <span
                        className={cn('size-2 rounded-full shrink-0', style.dotColor)}
                    />
                    <span className="text-[11px] font-semibold tracking-wider uppercase text-(--text-primary)">
                        {toast.heading ?? 'Notification'}
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <span className="text-[10px] text-(--text-secondary)">
                        Just now
                    </span>
                    <button
                        type="button"
                        onClick={() => removeToast(toast.id)}
                        aria-label="Close notification"
                        className="rounded-md p-0.5 text-(--text-secondary) transition-colors hover:bg-[color-mix(in_srgb,var(--text-secondary)_15%,transparent)] hover:text-(--text-primary)"
                    >
                        <X size={13} />
                    </button>
                </div>
            </div>

            {/* Card Body */}
            <div className="flex items-start gap-3 p-3.5">
                <div
                    className={cn(
                        'flex size-7 shrink-0 items-center justify-center rounded-lg',
                        style.iconBg,
                        style.iconColor,
                    )}
                >
                    <Icon size={16} />
                </div>

                <div className="min-w-0 flex-1 space-y-0.5 pt-0.5">
                    <p className="text-sm font-semibold text-(--text-primary) leading-snug">
                        {toast.title}
                    </p>
                    {toast.description && (
                        <p className="text-xs leading-relaxed text-(--text-secondary)">
                            {toast.description}
                        </p>
                    )}
                    {toast.action && (
                        <div className="pt-2">
                            <button
                                type="button"
                                onClick={() => {
                                    toast.action?.onClick();
                                    removeToast(toast.id);
                                }}
                                className="rounded-lg bg-primary px-2.5 py-1 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                            >
                                {toast.action.label}
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Visibility Duration Countdown Progress Bar */}
            {toast.duration > 0 && (
                <div className="h-0.5 w-full bg-[color-mix(in_srgb,var(--text-secondary)_12%,var(--surface))]">
                    <div
                        className={cn('h-full transition-all ease-linear', style.progressColor)}
                        style={{ width: `${progress}%` }}
                    />
                </div>
            )}
        </div>
    );
}

export function Toaster() {
    const toasts = useToastStore((s) => s.toasts);

    if (toasts.length === 0) return null;

    return (
        <div
            aria-label="Notifications"
            className="pointer-events-none fixed top-4 right-4 z-[9999] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
        >
            {toasts.map((item) => (
                <ToastCard key={item.id} toast={item} />
            ))}
        </div>
    );
}
