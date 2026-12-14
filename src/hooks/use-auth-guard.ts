'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

import { defaultRouteForRole } from '@/features/auth/roles';
import { useAuthStore } from '@/store/auth-store';

const BARE_ROUTES = [
    '/login',
    '/register',
    '/forgot-password',
    '/reset-password',
];

const isBareRoute = (pathname: string) =>
    BARE_ROUTES.some((route) => pathname.startsWith(route));

/**
 * Gates the app on authentication. The auth store is persisted to
 * localStorage, so we must wait for rehydration before deciding — otherwise an
 * authenticated user would be bounced to /login on the first paint.
 *
 * - Not authenticated + protected route  -> redirect to /login
 * - Authenticated + /login or /register  -> redirect to the role's home
 *
 * Returns `ready` = the store has hydrated AND the current route is allowed to
 * render, so the layout can avoid flashing protected content during a redirect.
 */
export function useAuthGuard() {
    const pathname = usePathname();
    const router = useRouter();
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
    const role = useAuthStore((s) => s.role);
    const orgType = useAuthStore((s) => s.user?.orgType);

    // Start false — the persist API isn't available during SSR, and effects
    // only run on the client, so we resolve hydration there.
    const [hydrated, setHydrated] = useState(false);

    useEffect(() => {
        const persist = useAuthStore.persist;
        if (!persist) {
            setHydrated(true);
            return;
        }
        if (persist.hasHydrated()) setHydrated(true);
        return persist.onFinishHydration(() => setHydrated(true));
    }, []);

    const bare = isBareRoute(pathname);

    useEffect(() => {
        if (!hydrated) return;
        if (!isAuthenticated && !bare) {
            router.replace('/login');
        } else if (isAuthenticated && bare) {
            router.replace(defaultRouteForRole(role, orgType));
        }
    }, [hydrated, isAuthenticated, bare, role, orgType, router]);

    // A protected route is renderable only once hydrated and authenticated;
    // a bare route is renderable only when NOT authenticated.
    const ready = hydrated && (bare ? !isAuthenticated : isAuthenticated);

    return { ready, hydrated, isAuthenticated, bare };
}
