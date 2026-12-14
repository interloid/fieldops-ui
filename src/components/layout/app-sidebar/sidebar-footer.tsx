'use client';

import { useAuthStore } from '@/store/auth-store';
import { useMounted } from '@/hooks/use-mounted';
import { cn } from '@/lib/cn';

type SidebarFooterProps = Readonly<{
    collapsed?: boolean;
}>;

export function SidebarFooter({ collapsed = false }: SidebarFooterProps) {
    const mounted = useMounted();
    const role = useAuthStore((s) => s.role);
    const user = useAuthStore((s) => s.user);

    const userName =
        mounted && user
            ? `${user.firstName} ${user.lastName}`.trim() ||
              user.customerName ||
              user.organizationName ||
              'User'
            : 'User';

    const initials =
        mounted && user
            ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() ||
              (user.customerName?.[0] ?? user.organizationName?.[0] ?? 'U').toUpperCase()
            : 'U';

    const userRole =
        role === 'admin'
            ? 'Operations Admin'
            : role.charAt(0).toUpperCase() + role.slice(1);

    const ease = 'cubic-bezier(0.4, 0, 0.2, 1)';
    const labelTransition = `max-width 380ms ${ease}, opacity 300ms ${ease}`;

    return (
        <div className="border-t border-white/10 p-3">
            <div
                className={cn(
                    'flex items-center rounded-xl bg-white/10 p-2.5 transition-colors hover:bg-white/15',
                    collapsed ? 'justify-center gap-0' : 'gap-3',
                )}
            >
                <div className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-full bg-white/20 text-sm font-semibold text-white">
                    {initials}
                </div>
                <div
                    style={{ transition: labelTransition }}
                    className={cn(
                        'overflow-hidden whitespace-nowrap min-w-0',
                        collapsed ? 'max-w-0 opacity-0' : 'max-w-40 opacity-100',
                    )}
                >
                    <p className="truncate text-sm font-medium text-white">{userName}</p>
                    <p className="truncate text-xs text-white/75">{userRole}</p>
                </div>
            </div>
        </div>
    );
}
