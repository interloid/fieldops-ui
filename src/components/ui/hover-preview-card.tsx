'use client';

import {
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';

import { cn } from '@/lib/cn';

type HoverPreviewTriggerProps = Readonly<{
    name: string;
    imageUrl?: string | null;
    initials: string;
    enabled?: boolean;
    className?: string;
    children: ReactNode;
}>;

const CARD_WIDTH = 148;
const CARD_HEIGHT = 172;
const OFFSET = 10;
const EDGE_PADDING = 12;

/**
 * Wraps a small logo or photo avatar and displays a compact, non-interactive
 * preview card beside it on hover so users can inspect a larger view without
 * clipping inside overflow containers or blocking clicks/drags.
 */
export function HoverPreviewTrigger({
    name,
    imageUrl,
    initials,
    enabled = true,
    className,
    children,
}: HoverPreviewTriggerProps) {
    const triggerRef = useRef<HTMLSpanElement>(null);
    const timerRef = useRef<number | null>(null);
    const [failedUrl, setFailedUrl] = useState<string | null>(null);
    const [coords, setCoords] = useState<{ top: number; left: number } | null>(
        null,
    );

    const clearTimer = () => {
        if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    };

    const hide = () => {
        clearTimer();
        setCoords(null);
    };

    const show = () => {
        if (!enabled) return;
        clearTimer();
        timerRef.current = window.setTimeout(() => {
            const el = triggerRef.current;
            if (!el) return;
            const rect = el.getBoundingClientRect();

            // Prefer right side beside the logo; flip left if near viewport edge.
            const fitsRight =
                rect.right + OFFSET + CARD_WIDTH <=
                window.innerWidth - EDGE_PADDING;
            const left = fitsRight
                ? rect.right + OFFSET
                : Math.max(EDGE_PADDING, rect.left - CARD_WIDTH - OFFSET);

            const idealTop = rect.top + rect.height / 2 - CARD_HEIGHT / 2;
            const top = Math.max(
                EDGE_PADDING,
                Math.min(window.innerHeight - CARD_HEIGHT - EDGE_PADDING, idealTop),
            );

            setCoords({ top, left });
        }, 110);
    };

    useEffect(() => {
        if (!coords) return;
        const onScroll = () => setCoords(null);
        window.addEventListener('scroll', onScroll, true);
        return () => window.removeEventListener('scroll', onScroll, true);
    }, [coords]);

    useEffect(() => clearTimer, []);

    const showImage = Boolean(imageUrl) && failedUrl !== imageUrl;

    return (
        <>
            <span
                ref={triggerRef}
                onMouseEnter={show}
                onMouseLeave={hide}
                onPointerDown={hide}
                className={cn('inline-flex shrink-0', className)}
            >
                {children}
            </span>

            {coords &&
                typeof document !== 'undefined' &&
                createPortal(
                    <div
                        role="tooltip"
                        style={{ top: coords.top, left: coords.left, width: CARD_WIDTH }}
                        className="pointer-events-none fixed z-[80] overflow-hidden rounded-2xl border border-(--border) bg-surface p-2 shadow-xl ring-1 ring-black/5 animate-[fadeInUp_0.12s_ease]"
                    >
                        <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-xl border border-(--border-subtle) bg-(--surface-muted)">
                            {showImage && imageUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={imageUrl}
                                    alt={name}
                                    onError={() => setFailedUrl(imageUrl)}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <span className="text-2xl font-bold text-primary">
                                    {initials}
                                </span>
                            )}
                        </div>
                        <p className="mt-1.5 truncate px-1 text-center text-[11px] font-semibold text-(--text-primary)">
                            {name}
                        </p>
                    </div>,
                    document.body,
                )}
        </>
    );
}
