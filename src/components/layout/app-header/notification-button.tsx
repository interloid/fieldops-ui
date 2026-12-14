'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck } from 'lucide-react';

import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { useMounted } from '@/hooks/use-mounted';
import { cn } from '@/lib/cn';
import { useNotificationsStore } from '@/store/notifications-store';

export function NotificationButton() {
    const mounted = useMounted();
    const [open, setOpen] = useState(false);
    const items = useNotificationsStore((s) => s.items);
    const markRead = useNotificationsStore((s) => s.markRead);
    const markAllRead = useNotificationsStore((s) => s.markAllRead);

    const unread = mounted ? items.filter((n) => !n.read).length : 0;
    const recent = mounted ? items.slice(0, 5) : [];

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    aria-label="Notifications"
                    className="
                        relative flex h-10 w-10 items-center justify-center
                        rounded-xl
                        text-(--text-secondary)
                        transition-colors duration-200
                        hover:text-primary
                        hover:bg-[color-mix(in_srgb,var(--primary)_8%,transparent)]
                    "
                >
                    <Bell size={18} />
                    {unread > 0 && (
                        <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-semibold text-white">
                            {unread > 9 ? '9+' : unread}
                        </span>
                    )}
                </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-0">
                <div className="flex items-center justify-between border-b border-(--border-subtle) px-4 py-3">
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-(--text-primary)">
                            Notifications
                        </span>
                        {unread > 0 && (
                            <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-semibold text-primary">
                                {unread} new
                            </span>
                        )}
                    </div>
                    {unread > 0 && (
                        <button
                            type="button"
                            onClick={() => void markAllRead()}
                            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                        >
                            <CheckCheck size={13} />
                            Mark all read
                        </button>
                    )}
                </div>

                <div className="max-h-80 divide-y divide-(--border-subtle) overflow-y-auto">
                    {recent.length === 0 ? (
                        <div className="px-4 py-8 text-center text-xs text-(--text-secondary)">
                            No notifications yet.
                        </div>
                    ) : (
                        recent.map((n) => (
                            <div
                                key={n.id}
                                onClick={() => {
                                    if (!n.read) void markRead(n.id);
                                }}
                                className={cn(
                                    'cursor-pointer px-4 py-3 transition-colors hover:bg-(--surface-hover)',
                                    !n.read && 'bg-[color-mix(in_srgb,var(--primary)_4%,transparent)]',
                                )}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <p className="text-xs font-semibold text-(--text-primary)">
                                        {n.title}
                                    </p>
                                    {!n.read && (
                                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />
                                    )}
                                </div>
                                <p className="mt-0.5 line-clamp-2 text-xs text-(--text-secondary)">
                                    {n.message}
                                </p>
                                <p className="mt-1 text-[11px] text-(--text-muted)">
                                    {n.time}
                                </p>
                            </div>
                        ))
                    )}
                </div>

                <div className="border-t border-(--border-subtle) p-2">
                    <Link
                        href="/notifications"
                        onClick={() => setOpen(false)}
                        className="block w-full rounded-lg py-2 text-center text-xs font-semibold text-primary transition-colors hover:bg-[color-mix(in_srgb,var(--primary)_8%,transparent)]"
                    >
                        View all notifications
                    </Link>
                </div>
            </PopoverContent>
        </Popover>
    );
}
