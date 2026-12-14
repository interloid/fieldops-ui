'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';

import { canAccessRoute } from '@/config/navigation';
import { defaultRouteForRole } from '@/features/auth/roles';
import { useAuthStore } from '@/store/auth-store';

/**
 * Enforces persona + role access for every governed route. If the current
 * persona/role can't access the matched route, it redirects to their home.
 */
export function useRoleGuard() {
    const pathname = usePathname();
    const router = useRouter();
    const role = useAuthStore((s) => s.role);
    const orgType = useAuthStore((s) => s.user?.orgType);

    useEffect(() => {
        if (!canAccessRoute(pathname, role, orgType)) {
            router.replace(defaultRouteForRole(role, orgType));
        }
    }, [pathname, role, orgType, router]);
}
