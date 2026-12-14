'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Thin progress bar across the top of the app, shown while a client-side
 * navigation is in flight.
 *
 * App Router gives no navigation-start event, so this keys off `usePathname`:
 * the pathname changes as soon as the new route commits, which is when we run
 * the completion animation. The bar therefore covers the render/-data settle of
 * the incoming page rather than the click-to-commit gap. It self-hides after
 * the fill completes so it never lingers on a fast route.
 */
export function RouteProgress() {
    const pathname = usePathname();
    const [active, setActive] = useState(false);
    const first = useRef(true);
    const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

    useEffect(() => {
        // Don't flash the bar on the very first paint.
        if (first.current) {
            first.current = false;
            return;
        }

        timers.current.forEach(clearTimeout);
        timers.current = [];

        setActive(true);
        timers.current.push(setTimeout(() => setActive(false), 700));

        return () => {
            timers.current.forEach(clearTimeout);
            timers.current = [];
        };
    }, [pathname]);

    if (!active) return null;

    return (
        <div
            aria-hidden
            className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-0.5 overflow-hidden"
        >
            <div
                className="route-progress-bar h-full origin-left bg-primary"
                style={{
                    animation: 'routeProgress 0.7s cubic-bezier(0.22,1,0.36,1) forwards',
                }}
            >
                <div
                    className="route-progress-sheen h-full w-1/4 bg-[linear-gradient(90deg,transparent,color-mix(in_srgb,white_70%,transparent),transparent)]"
                    style={{
                        animation: 'routeProgressSheen 0.7s ease-in-out infinite',
                    }}
                />
            </div>
        </div>
    );
}
