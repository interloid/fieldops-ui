'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
    Search,
    ClipboardList,
    Building2,
    Wrench,
    Package,
    Truck,
    Loader2,
    X,
    type LucideIcon,
} from 'lucide-react';

import { cn } from '@/lib/cn';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import { useCustomersStore } from '@/store/customers-store';
import { useTechniciansStore } from '@/store/technicians-store';
import { useAssetsStore } from '@/store/assets-store';
import { useOperatorsStore } from '@/store/operators-store';

type Result = {
    id: string;
    type: string;
    label: string;
    sublabel: string;
    href: string;
    icon: LucideIcon;
};

const MAX_PER_GROUP = 4;
const MAX_TOTAL = 10;

export function SearchBar() {
    const router = useRouter();
    const pathname = usePathname();
    const [query, setQuery] = useState('');
    const [debouncedQuery, setDebouncedQuery] = useState('');
    const [open, setOpen] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [active, setActive] = useState(0);
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const mobileInputRef = useRef<HTMLInputElement>(null);

    const workOrders = useWorkOrdersStore((s) => s.items);
    const customers = useCustomersStore((s) => s.items);
    const technicians = useTechniciansStore((s) => s.items);
    const assets = useAssetsStore((s) => s.items);
    const operators = useOperatorsStore((s) => s.items);

    // Debounce the query so the dropdown can show a brief "Searching…" state
    // and results settle after the user pauses, rather than thrashing on every
    // keystroke. Empty input clears immediately (0ms).
    useEffect(() => {
        const timer = setTimeout(
            () => {
                setDebouncedQuery(query);
                setActive(0); // reset the highlight when results settle
            },
            query.trim() ? 250 : 0,
        );
        return () => clearTimeout(timer);
    }, [query]);

    // Derived: the input has moved ahead of the settled query.
    const searching =
        query.trim().length > 0 && query.trim() !== debouncedQuery.trim();

    const results = useMemo<Result[]>(() => {
        const q = debouncedQuery.trim().toLowerCase();
        if (!q) return [];

        const has = (...parts: (string | undefined)[]) =>
            parts.some((p) => p?.toLowerCase().includes(q));

        const out: Result[] = [];

        for (const wo of workOrders) {
            if (out.filter((r) => r.type === 'Work Order').length >= MAX_PER_GROUP) break;
            if (has(wo.workOrderNo, wo.customer, wo.technician, wo.status)) {
                out.push({
                    id: `wo-${wo.id}`,
                    type: 'Work Order',
                    label: wo.workOrderNo,
                    sublabel: `${wo.customer} · ${wo.status}`,
                    href: '/work-orders',
                    icon: ClipboardList,
                });
            }
        }

        for (const c of customers.slice()) {
            if (out.filter((r) => r.type === 'Customer').length >= MAX_PER_GROUP) break;
            if (has(c.name, c.city, c.contactName, c.email)) {
                out.push({
                    id: `cust-${c.id}`,
                    type: 'Customer',
                    label: c.name,
                    sublabel: c.city || c.contactName || 'Customer',
                    href: `/customers/detail?id=${c.id}`,
                    icon: Building2,
                });
            }
        }

        for (const t of technicians) {
            if (out.filter((r) => r.type === 'Technician').length >= MAX_PER_GROUP) break;
            if (has(t.name, t.email, t.status, t.employeeId)) {
                out.push({
                    id: `tech-${t.id}`,
                    type: 'Technician',
                    label: t.name,
                    sublabel: t.employeeId ? `${t.employeeId} · ${t.status ?? 'Technician'}` : (t.status ?? 'Technician'),
                    href: '/technicians',
                    icon: Wrench,
                });
            }
        }

        for (const a of assets) {
            if (out.filter((r) => r.type === 'Asset').length >= MAX_PER_GROUP) break;
            if (has(a.name, a.serial, a.customer, a.category)) {
                out.push({
                    id: `asset-${a.id}`,
                    type: 'Asset',
                    label: a.name,
                    sublabel: `${a.serial} · ${a.customer}`,
                    href: '/assets',
                    icon: Package,
                });
            }
        }

        for (const o of operators) {
            if (out.filter((r) => r.type === 'Operator').length >= MAX_PER_GROUP) break;
            if (has(o.name, o.region)) {
                out.push({
                    id: `op-${o.id}`,
                    type: 'Operator',
                    label: o.name,
                    sublabel: o.region ?? 'Operator',
                    href: '/operators',
                    icon: Truck,
                });
            }
        }

        return out.slice(0, MAX_TOTAL);
    }, [debouncedQuery, workOrders, customers, technicians, assets, operators]);

    // ⌘K / Ctrl+K focuses the search.
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                inputRef.current?.focus();
                setOpen(true);
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    // Close on outside click.
    useEffect(() => {
        const onDown = (e: MouseEvent) => {
            if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
        };
        document.addEventListener('mousedown', onDown);
        return () => document.removeEventListener('mousedown', onDown);
    }, []);

    // Auto-close on route change
    /* eslint-disable react-hooks/set-state-in-effect */
    useEffect(() => {
        setMobileOpen(false);
        setOpen(false);
    }, [pathname]);
    /* eslint-enable react-hooks/set-state-in-effect */

    const go = (href: string) => {
        router.push(href);
        setOpen(false);
        setMobileOpen(false);
        setQuery('');
        inputRef.current?.blur();
        mobileInputRef.current?.blur();
    };

    const onKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape') {
            setOpen(false);
            setMobileOpen(false);
            inputRef.current?.blur();
            mobileInputRef.current?.blur();
            return;
        }
        if (!results.length) return;
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActive((i) => (i + 1) % results.length);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((i) => (i - 1 + results.length) % results.length);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            go(results[active].href);
        }
    };

    const showDropdown = open && query.trim().length > 0;

    return (
        <>
            {/* ── Mobile Search Trigger (md:hidden) ── */}
            <button
                type="button"
                onClick={() => {
                    setMobileOpen(true);
                    setTimeout(() => mobileInputRef.current?.focus(), 50);
                }}
                aria-label="Search"
                className="
                    flex h-9 w-9 items-center justify-center rounded-xl
                    text-(--text-secondary) transition-colors
                    hover:bg-(--surface-secondary) hover:text-(--text-primary)
                    md:hidden
                "
            >
                <Search size={18} />
            </button>

            {/* ── Mobile Search Fullscreen Overlay (md:hidden) ── */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 flex flex-col bg-surface md:hidden">
                    <div className="flex h-14 shrink-0 items-center gap-2 border-b border-(--border) px-3">
                        <Search size={18} className="shrink-0 text-(--text-secondary)" />
                        <input
                            ref={mobileInputRef}
                            value={query}
                            onChange={(e) => {
                                setQuery(e.target.value);
                                setOpen(true);
                            }}
                            onKeyDown={onKeyDown}
                            placeholder="Search work orders, customers, assets..."
                            className="h-full flex-1 bg-transparent text-sm text-(--text-primary) outline-none placeholder:text-(--text-secondary)"
                        />
                        {searching ? (
                            <Loader2
                                size={16}
                                className="shrink-0 animate-spin text-(--text-secondary)"
                            />
                        ) : query.trim() ? (
                            <button
                                type="button"
                                onClick={() => {
                                    setQuery('');
                                    mobileInputRef.current?.focus();
                                }}
                                className="p-1 text-(--text-secondary) hover:text-(--text-primary)"
                            >
                                <X size={15} />
                            </button>
                        ) : null}
                        <button
                            type="button"
                            onClick={() => {
                                setMobileOpen(false);
                                setQuery('');
                                setOpen(false);
                            }}
                            className="rounded-lg px-2.5 py-1 text-xs font-medium text-(--text-secondary) hover:bg-(--surface-secondary) hover:text-(--text-primary)"
                        >
                            Cancel
                        </button>
                    </div>

                    {/* Mobile Results Container */}
                    <div className="flex-1 overflow-y-auto p-2">
                        {searching ? (
                            <div className="flex items-center justify-center gap-2 px-4 py-8 text-sm text-(--text-secondary)">
                                <Loader2 size={16} className="animate-spin" />
                                Searching…
                            </div>
                        ) : results.length === 0 && query.trim().length > 0 ? (
                            <p className="px-4 py-8 text-center text-sm text-(--text-secondary)">
                                No results for “{debouncedQuery.trim() || query.trim()}”.
                            </p>
                        ) : (
                            <ul className="divide-y divide-(--border-subtle)">
                                {results.map((r, i) => {
                                    const Icon = r.icon;
                                    return (
                                        <li key={r.id}>
                                            <button
                                                type="button"
                                                onClick={() => go(r.href)}
                                                className={cn(
                                                    'flex w-full items-center gap-3 px-3 py-3 text-left transition-colors',
                                                    i === active
                                                        ? 'bg-(--surface-hover)'
                                                        : 'hover:bg-(--surface-hover)',
                                                )}
                                            >
                                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-(--surface-secondary) text-(--text-secondary)">
                                                    <Icon size={16} />
                                                </span>
                                                <span className="min-w-0 flex-1">
                                                    <span className="block truncate text-sm font-medium text-(--text-primary)">
                                                        {r.label}
                                                    </span>
                                                    <span className="block truncate text-xs text-(--text-secondary)">
                                                        {r.sublabel}
                                                    </span>
                                                </span>
                                                <span className="shrink-0 rounded-md bg-(--surface-secondary) px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-(--text-muted)">
                                                    {r.type}
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>
                </div>
            )}

            {/* ── Desktop Search Bar (hidden md:block) ── */}
            <div
                ref={containerRef}
                className="relative hidden w-full max-w-md md:block"
            >
                {/* Grey outer shell with a white search bar inside */}
                <div
                    className={cn(
                        'flex items-center rounded-xl bg-(--surface-secondary) p-1.5',
                        'transition-shadow duration-200',
                        'focus-within:ring-2 focus-within:ring-[color-mix(in_srgb,var(--primary)_30%,transparent)]',
                    )}
                >
                    <div className="flex h-9 w-full items-center gap-2 rounded-lg border border-(--field-border) bg-surface px-3 shadow-sm">
                        <Search size={16} className="shrink-0 text-(--text-secondary)" />
                        <input
                            ref={inputRef}
                            value={query}
                            onChange={(e) => {
                                setQuery(e.target.value);
                                setOpen(true);
                            }}
                            onFocus={() => setOpen(true)}
                            onKeyDown={onKeyDown}
                            placeholder="Search work orders, customers, assets..."
                            className="h-full w-full bg-transparent text-sm text-(--text-primary) outline-none placeholder:text-(--text-secondary)"
                        />
                        {searching ? (
                            <Loader2
                                size={15}
                                className="shrink-0 animate-spin text-(--text-secondary)"
                            />
                        ) : (
                            <kbd className="hidden shrink-0 items-center rounded-md bg-(--surface-secondary) px-1.5 text-[10px] font-medium text-(--text-secondary) lg:inline-flex">
                                ⌘K
                            </kbd>
                        )}
                    </div>
                </div>

                {/* Results dropdown */}
                {showDropdown && (
                    <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-(--border) bg-surface shadow-xl">
                        {searching ? (
                            <div className="flex items-center justify-center gap-2 px-4 py-6 text-sm text-(--text-secondary)">
                                <Loader2 size={16} className="animate-spin" />
                                Searching…
                            </div>
                        ) : results.length === 0 ? (
                            <p className="px-4 py-6 text-center text-sm text-(--text-secondary)">
                                No results for “{debouncedQuery.trim() || query.trim()}”.
                            </p>
                        ) : (
                            <ul className="max-h-80 overflow-y-auto py-1">
                                {results.map((r, i) => {
                                    const Icon = r.icon;
                                    return (
                                        <li key={r.id}>
                                            <button
                                                type="button"
                                                onMouseEnter={() => setActive(i)}
                                                onClick={() => go(r.href)}
                                                className={cn(
                                                    'flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors',
                                                    i === active
                                                        ? 'bg-(--surface-hover)'
                                                        : 'hover:bg-(--surface-hover)',
                                                )}
                                            >
                                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-(--surface-secondary) text-(--text-secondary)">
                                                    <Icon size={15} />
                                                </span>
                                                <span className="min-w-0 flex-1">
                                                    <span className="block truncate text-sm font-medium text-(--text-primary)">
                                                        {r.label}
                                                    </span>
                                                    <span className="block truncate text-xs text-(--text-secondary)">
                                                        {r.sublabel}
                                                    </span>
                                                </span>
                                                <span className="shrink-0 rounded-md bg-(--surface-secondary) px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-(--text-muted)">
                                                    {r.type}
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>
                )}
            </div>
        </>
    );
}
