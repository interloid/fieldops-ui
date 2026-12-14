'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { ChevronRight } from 'lucide-react';

import { navGroupsForRole } from '@/config/navigation';
import { cn } from '@/lib/cn';
import { useMounted } from '@/hooks/use-mounted';
import { useUiStore } from '@/store/ui-store';
import { useAuthStore } from '@/store/auth-store';

import { SidebarHeader } from './sidebar-header';
import { SidebarFooter } from './sidebar-footer';
import { SidebarGroup } from './sidebar-group';

export function AppSidebar() {
    const pathname = usePathname();
    const mounted = useMounted();
    const collapsed = useUiStore((s) => s.sidebarCollapsed);
    const toggleSidebar = useUiStore((s) => s.toggleSidebar);
    const mobileSidebarOpen = useUiStore((s) => s.mobileSidebarOpen);
    const closeMobileSidebar = useUiStore((s) => s.closeMobileSidebar);

    const role = useAuthStore((s) => s.role);
    const orgType = useAuthStore((s) => s.user?.orgType);

    const groups = navGroupsForRole(
        mounted ? role : 'admin',
        mounted ? orgType : undefined,
    );

    // Auto-close mobile sidebar on route change
    useEffect(() => {
        closeMobileSidebar();
    }, [pathname, closeMobileSidebar]);

    // Handle Escape key to close mobile drawer
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                closeMobileSidebar();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [closeMobileSidebar]);

    // Prevent body scroll when mobile drawer is open
    useEffect(() => {
        if (mobileSidebarOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [mobileSidebarOpen]);

    const ease = 'cubic-bezier(0.4, 0, 0.2, 1)';
    const widthTransition = `width 380ms ${ease}`;

    return (
        <>
            {/* ── Desktop Persistent Sidebar (visible on lg: screens) ── */}
            <aside
                style={{
                    width: collapsed ? 68 : 252,
                    transition: widthTransition,
                }}
                className="
                    relative z-30 hidden h-screen shrink-0 flex-col
                    bg-transparent text-white lg:flex
                "
            >
                <SidebarHeader collapsed={collapsed} />

                {/* Toggle Collapse/Expand Button */}
                <button
                    onClick={toggleSidebar}
                    aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    className="
                        absolute -right-3 top-14 z-40
                        flex h-6 w-6 items-center justify-center
                        rounded-full
                        bg-surface
                        backdrop-blur-md
                        shadow-md ring-1 ring-primary
                        transition-transform duration-200 hover:scale-110
                    "
                >
                    <span className="text-primary">
                        <ChevronRight
                            size={18}
                            strokeWidth={3}
                            className={cn(
                                'pl-px transition-transform duration-300',
                                collapsed ? 'rotate-0' : 'rotate-180',
                            )}
                        />
                    </span>
                </button>

                {/* Navigation Groups Container */}
                <nav
                    className={cn(
                        'flex flex-1 flex-col gap-1 px-3 py-1',
                        collapsed ? 'overflow-visible' : 'overflow-y-auto overflow-x-hidden',
                    )}
                >
                    {groups.map((group, idx) => (
                        <SidebarGroup
                            key={group.id}
                            group={group}
                            collapsed={collapsed}
                            isFirst={idx === 0}
                        />
                    ))}
                </nav>

                <SidebarFooter collapsed={collapsed} />
            </aside>

            {/* ── Mobile Sidebar Drawer (visible on < lg: screens) ── */}
            {/* Backdrop */}
            <div
                aria-hidden
                onClick={closeMobileSidebar}
                className={cn(
                    'fixed inset-0 z-50 bg-black/60 backdrop-blur-xs transition-opacity duration-300 lg:hidden',
                    mobileSidebarOpen
                        ? 'opacity-100 pointer-events-auto'
                        : 'opacity-0 pointer-events-none',
                )}
            />

            {/* Off-canvas Navigation Sheet */}
            <aside
                aria-label="Mobile Navigation"
                className={cn(
                    'fixed inset-y-0 z-50 flex w-76 max-w-[85vw] flex-col',
                    'bg-[linear-gradient(160deg,var(--sidebar)_0%,var(--sidebar-dark)_100%)] text-white shadow-2xl',
                    'transition-transform duration-300 ease-out lg:hidden',
                    mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full',
                )}
            >
                <SidebarHeader
                    isMobile
                    onCloseMobile={closeMobileSidebar}
                />

                {/* Mobile Navigation List */}
                <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
                    {groups.map((group, idx) => (
                        <SidebarGroup
                            key={group.id}
                            group={group}
                            collapsed={false}
                            onItemClick={closeMobileSidebar}
                            isFirst={idx === 0}
                        />
                    ))}
                </nav>

                <SidebarFooter collapsed={false} />
            </aside>
        </>
    );
}
