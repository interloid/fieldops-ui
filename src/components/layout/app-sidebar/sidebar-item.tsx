'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChevronDown, LucideIcon } from 'lucide-react';

import { cn } from '@/lib/cn';
import type { NavItem } from '@/config/navigation';

export type SidebarItemProps = Readonly<{
    item: NavItem;
    collapsed?: boolean;
    onItemClick?: () => void;
}>;

function isRouteActive(pathname: string, href?: string): boolean {
    if (!href) return false;
    if (href === '/dashboard') return pathname === '/dashboard';
    return pathname === href || pathname.startsWith(`${href}/`);
}

export function SidebarItem({
    item,
    collapsed = false,
    onItemClick,
}: SidebarItemProps) {
    const pathname = usePathname();
    const router = useRouter();
    const { label, href, icon: Icon, badge, children } = item;

    const hasChildren = Boolean(children && children.length > 0);

    const hasActiveChild = hasChildren
        ? children!.some((child) => isRouteActive(pathname, child.href))
        : false;

    const isActive = isRouteActive(pathname, href) || hasActiveChild;

    // Track open state for collapsible parent items in expanded mode
    const [isOpen, setIsOpen] = useState(hasActiveChild);

    // Auto-expand parent when a child route is activated
    useEffect(() => {
        if (hasActiveChild) {
            setIsOpen(true);
        }
    }, [hasActiveChild]);

    const ease = 'cubic-bezier(0.4, 0, 0.2, 1)';
    const labelTransition = `max-width 380ms ${ease}, opacity 300ms ${ease}`;

    // ─────────────────────────────────────────────────────────────
    // Direct link item (No children)
    // ─────────────────────────────────────────────────────────────
    if (!hasChildren && href) {
        return (
            <Link
                href={href}
                onClick={onItemClick}
                className={cn(
                    `
                    group relative flex items-center rounded-xl
                    px-3 py-2.5 text-sm font-medium
                    transition-all duration-200
                    `,
                    collapsed ? 'overflow-visible justify-center' : 'overflow-hidden',
                    isActive
                        ? 'bg-[color-mix(in_srgb,var(--primary-light)_32%,transparent)] text-white ring-1 ring-[color-mix(in_srgb,var(--primary-light)_45%,transparent)] font-semibold shadow-xs'
                        : 'text-white/80 hover:bg-[color-mix(in_srgb,var(--primary-light)_22%,transparent)] hover:text-white',
                )}
            >
                {/* White Selection Bar when active (only when not collapsed) */}
                {isActive && !collapsed && (
                    <span
                        aria-hidden="true"
                        className="absolute left-0 top-1.5 bottom-1.5 w-[3.5px] rounded-r-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.85)]"
                    />
                )}

                {/* Icon: white when selecting, light white when not */}
                <Icon
                    size={19}
                    className={cn(
                        'relative z-10 shrink-0 transition-transform duration-200 group-hover:scale-110',
                        isActive ? 'text-white' : 'text-white/70 group-hover:text-white',
                    )}
                />

                <span
                    style={{ transition: labelTransition }}
                    className={cn(
                        'relative z-10 truncate whitespace-nowrap ps-3 font-medium',
                        isActive ? 'text-white font-semibold' : 'text-white/85 group-hover:text-white',
                        collapsed ? 'max-w-0 opacity-0 hidden' : 'max-w-44 opacity-100',
                    )}
                >
                    {label}
                </span>

                {badge !== undefined && !collapsed && (
                    <span className="ml-auto rounded-full bg-white/20 px-2 py-0.5 text-xs font-semibold text-white">
                        {badge}
                    </span>
                )}

                {/* Collapsed Tooltip with Left-to-Right slide */}
                {collapsed && (
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute left-full top-1/2 z-50 ml-3',
                            'whitespace-nowrap rounded-xl',
                            'border border-white/20',
                            'bg-[color-mix(in_srgb,var(--sidebar-dark)_94%,var(--primary))]',
                            'px-3 py-1.5 text-xs font-medium text-white shadow-2xl backdrop-blur-xl',
                            'transition-all duration-200 ease-out',
                            '-translate-x-3.5 -translate-y-1/2 opacity-0',
                            'group-hover:translate-x-0 group-hover:opacity-100',
                        )}
                    >
                        {label}
                        {badge !== undefined && (
                            <span className="ml-1.5 rounded-full bg-white/20 px-1.5 py-0.2 text-[10px]">
                                {badge}
                            </span>
                        )}
                    </span>
                )}
            </Link>
        );
    }

    // ─────────────────────────────────────────────────────────────
    // Nested Parent Item - Collapsed Mode
    // Clicking icon navigates to href; Hovering shows dropdown card
    // ─────────────────────────────────────────────────────────────
    if (collapsed) {
        return (
            <div className="relative group">
                {/* Collapsed Parent Icon Link - Clicking navigates to item.href */}
                <Link
                    href={href}
                    onClick={onItemClick}
                    aria-label={label}
                    className={cn(
                        `
                        relative flex items-center justify-center rounded-xl
                        px-3 py-2.5 text-sm font-medium
                        transition-all duration-200
                        `,
                        hasActiveChild
                            ? 'bg-white/15 text-white font-semibold ring-1 ring-white/20 shadow-xs'
                            : 'text-white/80 hover:bg-[color-mix(in_srgb,var(--primary-light)_20%,transparent)] hover:text-white',
                    )}
                >
                    {/* Icon: white when selecting, light white when not */}
                    <Icon
                        size={19}
                        className={cn(
                            'relative z-10 shrink-0 transition-transform duration-200 group-hover:scale-110',
                            hasActiveChild ? 'text-white' : 'text-white/70 group-hover:text-white',
                        )}
                    />
                </Link>

                {/* Collapsed Mode Flyout Dropdown Card with Left-to-Right movement */}
                <div
                    className={cn(
                        // Positioning
                        'absolute left-[46px] top-0 z-50 ml-2.5 min-w-[210px] w-max max-w-xs',
                        // Left-to-right movement animation
                        'transition-all duration-200 ease-out',
                        '-translate-x-3.5 opacity-0 pointer-events-none',
                        'group-hover:translate-x-0 group-hover:opacity-100 group-hover:pointer-events-auto',
                        // Card styling
                        'rounded-2xl border border-white/20',
                        'bg-[color-mix(in_srgb,var(--sidebar-dark)_94%,var(--primary))]',
                        'p-2 text-white shadow-[0_12px_32px_rgba(0,0,0,0.5),0_2px_6px_rgba(0,0,0,0.2)] backdrop-blur-xl ring-1 ring-black/20',
                        // Hover bridge to maintain hover over the gap
                        'before:absolute before:-left-3 before:top-0 before:h-full before:w-3 before:content-[""]',
                    )}
                >
                    {/* Header: clickable group title linking to href */}
                    <Link
                        href={href}
                        onClick={onItemClick}
                        className="group/hdr flex items-center justify-between rounded-xl px-2.5 py-1.5 transition-colors hover:bg-white/10"
                    >
                        <div className="flex items-center gap-2 text-xs font-semibold text-white">
                            <Icon size={15} className="text-white shrink-0" />
                            <span className="truncate">{label}</span>
                        </div>
                        <span className="text-[10px] font-medium text-white/50 group-hover/hdr:text-white transition-colors">
                            Overview &rarr;
                        </span>
                    </Link>

                    <div className="my-1.5 border-t border-white/15" />

                    {/* Sub-item links */}
                    <div className="space-y-0.5">
                        {children!.map((sub) => {
                            const isSubActive = isRouteActive(pathname, sub.href);
                            const SubIcon = sub.icon;

                            return (
                                <Link
                                    key={sub.href}
                                    href={sub.href}
                                    onClick={onItemClick}
                                    className={cn(
                                        'relative flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-all duration-150',
                                        isSubActive
                                            ? 'bg-white/20 text-white font-semibold ring-1 ring-white/25 shadow-xs'
                                            : 'text-white/75 hover:bg-white/12 hover:text-white',
                                    )}
                                >
                                    {isSubActive && (
                                        <span
                                            aria-hidden="true"
                                            className="absolute left-0 top-1 bottom-1 w-[2.5px] rounded-r-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.85)]"
                                        />
                                    )}
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        {SubIcon ? (
                                            <SubIcon
                                                size={14}
                                                className={cn(
                                                    'shrink-0 transition-colors',
                                                    isSubActive ? 'text-white' : 'text-white/70 group-hover:text-white',
                                                )}
                                            />
                                        ) : (
                                            <span
                                                className={cn(
                                                    'h-1.5 w-1.5 rounded-full shrink-0 transition-colors',
                                                    isSubActive ? 'bg-white shadow-[0_0_4px_white]' : 'bg-white/45',
                                                )}
                                            />
                                        )}
                                        <span className="truncate">{sub.label}</span>
                                    </div>

                                    {sub.badge !== undefined && (
                                        <span className="ml-2 shrink-0 rounded-full bg-white/20 px-1.5 py-0.2 text-[10px] font-semibold text-white">
                                            {sub.badge}
                                        </span>
                                    )}
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    }

    // ─────────────────────────────────────────────────────────────
    // Nested Parent Item - Expanded Mode
    // ─────────────────────────────────────────────────────────────
    return (
        <div className="relative group">
            {/* Parent row button */}
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                className={cn(
                    `
                    relative flex w-full items-center justify-between rounded-xl
                    px-3 py-2.5 text-sm font-medium overflow-hidden
                    transition-all duration-200 text-left
                    `,
                    hasActiveChild
                        ? 'bg-white/12 text-white font-semibold'
                        : 'text-white/80 hover:bg-[color-mix(in_srgb,var(--primary-light)_20%,transparent)] hover:text-white',
                )}
            >
                {/* White Indicator Bar on Parent when child is active (only when not collapsed) */}
                {hasActiveChild && (
                    <span
                        aria-hidden="true"
                        className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.7)]"
                    />
                )}

                <div className="flex items-center min-w-0">
                    <Icon
                        size={19}
                        className={cn(
                            'relative z-10 shrink-0 transition-transform duration-200 group-hover:scale-105',
                            hasActiveChild ? 'text-white' : 'text-white/70 group-hover:text-white',
                        )}
                    />

                    <span
                        style={{ transition: labelTransition }}
                        className={cn(
                            'relative z-10 truncate whitespace-nowrap ps-3 font-medium',
                            hasActiveChild ? 'text-white font-semibold' : 'text-white/85 group-hover:text-white',
                            'max-w-44 opacity-100',
                        )}
                    >
                        {label}
                    </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 pl-1">
                    {badge !== undefined && (
                        <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs font-semibold text-white">
                            {badge}
                        </span>
                    )}
                    <ChevronDown
                        size={16}
                        className={cn(
                            'transition-transform duration-250 ease-out',
                            hasActiveChild ? 'text-white' : 'text-white/60 group-hover:text-white',
                            isOpen ? 'rotate-180' : 'rotate-0',
                        )}
                    />
                </div>
            </button>

            {/* Nested Sub-items (Expanded Mode) */}
            <div
                className={cn(
                    'grid transition-all duration-300 ease-in-out',
                    isOpen
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0 pointer-events-none',
                )}
            >
                <div className="overflow-hidden">
                    <div className="ml-5 border-l border-white/20 pl-2.5 my-1 space-y-0.5">
                        {children!.map((sub) => {
                            const isSubActive = isRouteActive(pathname, sub.href);
                            const SubIcon = sub.icon;

                            return (
                                <Link
                                    key={sub.href}
                                    href={sub.href}
                                    onClick={onItemClick}
                                    className={cn(
                                        `
                                        group/sub relative flex items-center justify-between
                                        rounded-lg px-2.5 py-2 text-xs font-medium overflow-hidden
                                        transition-all duration-150
                                        `,
                                        isSubActive
                                            ? 'bg-[color-mix(in_srgb,var(--primary-light)_32%,transparent)] text-white font-semibold ring-1 ring-[color-mix(in_srgb,var(--primary-light)_45%,transparent)] shadow-xs'
                                            : 'text-white/75 hover:bg-[color-mix(in_srgb,var(--primary-light)_20%,transparent)] hover:text-white',
                                    )}
                                >
                                    {/* Sub-item White Selection Bar */}
                                    {isSubActive && (
                                        <span
                                            aria-hidden="true"
                                            className="absolute left-0 top-1 bottom-1 w-[3px] rounded-r-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.85)]"
                                        />
                                    )}

                                    <div className="flex items-center gap-2 min-w-0">
                                        {SubIcon ? (
                                            <SubIcon
                                                size={15}
                                                className={cn(
                                                    'shrink-0 transition-colors',
                                                    isSubActive ? 'text-white' : 'text-white/70 group-hover/sub:text-white',
                                                )}
                                            />
                                        ) : (
                                            <span
                                                className={cn(
                                                    'h-1.5 w-1.5 rounded-full shrink-0 transition-colors',
                                                    isSubActive
                                                        ? 'bg-white shadow-[0_0_4px_rgba(255,255,255,0.8)]'
                                                        : 'bg-white/45 group-hover/sub:bg-white/80',
                                                )}
                                            />
                                        )}
                                        <span className="truncate">{sub.label}</span>
                                    </div>

                                    {sub.badge !== undefined && (
                                        <span className="rounded-full bg-white/20 px-1.5 py-0.2 text-[10px]">
                                            {sub.badge}
                                        </span>
                                    )}
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}

// Backwards compatibility alias
export const SidebarItems = ({
    label,
    href,
    icon,
    collapsed = false,
    onClick,
}: {
    label: string;
    href: string;
    icon: LucideIcon;
    collapsed?: boolean;
    onClick?: () => void;
}) => (
    <SidebarItem
        item={{ label, href, icon }}
        collapsed={collapsed}
        onItemClick={onClick}
    />
);
