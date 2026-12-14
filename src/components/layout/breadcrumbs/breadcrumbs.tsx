'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { useMounted } from '@/hooks/use-mounted';
import { useAuthStore } from '@/store/auth-store';
import { getBreadcrumbsForPath, type BreadcrumbItem } from '@/config/navigation';
import { cn } from '@/lib/cn';

type BreadcrumbsProps = Readonly<{
    items?: BreadcrumbItem[];
    className?: string;
}>;

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
    const pathname = usePathname();
    const mounted = useMounted();
    const role = useAuthStore((s) => s.role);
    const orgType = useAuthStore((s) => s.user?.orgType);

    const resolvedItems =
        items ??
        (mounted
            ? getBreadcrumbsForPath(pathname, role, orgType)
            : [{ label: 'Dashboard', href: '/dashboard', isCurrent: true }]);

    const groupCrumb = resolvedItems.length > 1 ? resolvedItems[0] : null;
    const pageCrumb = resolvedItems[resolvedItems.length - 1];
    const intermediateCrumbs =
        resolvedItems.length > 2 ? resolvedItems.slice(1, -1) : [];

    return (
        <nav
            aria-label="Breadcrumb"
            className={cn('flex items-center min-w-0', className)}
        >
            <ol className="flex items-center gap-2 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">
                {/* Group Heading */}
                {groupCrumb && (
                    <li className="flex items-center gap-2 shrink-0">
                        <span className="text-xs sm:text-sm font-medium text-(--text-secondary) tracking-wide">
                            {groupCrumb.label}
                        </span>
                        <span className="text-xs sm:text-sm text-(--text-muted)/50">/</span>
                    </li>
                )}

                {/* Intermediate crumbs if any (e.g. Customers / Customer Detail) */}
                {intermediateCrumbs.map((item) => (
                    <li key={item.label} className="hidden md:flex items-center gap-2 shrink-0">
                        {item.href ? (
                            <Link
                                href={item.href}
                                className="text-xs sm:text-sm font-medium text-(--text-secondary) hover:text-(--text-primary) transition-colors"
                            >
                                {item.label}
                            </Link>
                        ) : (
                            <span className="text-xs sm:text-sm font-medium text-(--text-secondary)">
                                {item.label}
                            </span>
                        )}
                        <span className="text-xs sm:text-sm text-(--text-muted)/50">/</span>
                    </li>
                ))}

                {/* Page Heading side-by-side */}
                <li className="min-w-0">
                    <h1
                        aria-current="page"
                        className="truncate text-base sm:text-lg font-bold tracking-tight text-(--text-primary)"
                    >
                        {pageCrumb?.label ?? 'FieldOps'}
                    </h1>
                </li>
            </ol>
        </nav>
    );
}
