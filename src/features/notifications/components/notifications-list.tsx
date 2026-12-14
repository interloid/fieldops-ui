'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
    ArrowUpRight,
    Bell,
    CheckCheck,
    CircleAlert,
    CircleCheck,
    Info,
    Settings,
    Trash2,
    TriangleAlert,
    X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useMounted } from '@/hooks/use-mounted';
import { cn } from '@/lib/cn';
import {
    useNotificationsStore,
    type NotificationType,
} from '@/store/notifications-store';

const typeMeta: Record<NotificationType, { icon: LucideIcon; color: string; label: string }> = {
    info: { icon: Info, color: 'var(--primary)', label: 'Update' },
    success: { icon: CircleCheck, color: 'var(--success)', label: 'Success' },
    warning: { icon: TriangleAlert, color: 'var(--warning)', label: 'Warning' },
    danger: { icon: CircleAlert, color: 'var(--danger)', label: 'Critical' },
};

export function NotificationsList() {
    const mounted = useMounted();
    const items = useNotificationsStore((s) => s.items);
    const markRead = useNotificationsStore((s) => s.markRead);
    const markAllRead = useNotificationsStore((s) => s.markAllRead);
    const remove = useNotificationsStore((s) => s.remove);
    const clearRead = useNotificationsStore((s) => s.clearRead);
    const [filter, setFilter] = useState<'all' | 'unread' | 'alerts'>('all');

    if (!mounted) {
        return (
            <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                    <Card key={i}>
                        <Skeleton className="h-14 w-full" />
                    </Card>
                ))}
            </div>
        );
    }

    const unreadCount = items.filter((n) => !n.read).length;
    const alertsCount = items.filter(
        (n) => n.type === 'warning' || n.type === 'danger',
    ).length;
    const readCount = items.length - unreadCount;

    const visible =
        filter === 'unread'
            ? items.filter((n) => !n.read)
            : filter === 'alerts'
              ? items.filter((n) => n.type === 'warning' || n.type === 'danger')
              : items;

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setFilter('all')}
                        className={cn(
                            'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                            filter === 'all'
                                ? 'bg-primary text-white'
                                : 'border border-(--border) bg-surface text-(--text-secondary) hover:text-(--text-primary)',
                        )}
                    >
                        All ({items.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setFilter('unread')}
                        className={cn(
                            'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                            filter === 'unread'
                                ? 'bg-primary text-white'
                                : 'border border-(--border) bg-surface text-(--text-secondary) hover:text-(--text-primary)',
                        )}
                    >
                        Unread ({unreadCount})
                    </button>
                    <button
                        type="button"
                        onClick={() => setFilter('alerts')}
                        className={cn(
                            'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                            filter === 'alerts'
                                ? 'bg-primary text-white'
                                : 'border border-(--border) bg-surface text-(--text-secondary) hover:text-(--text-primary)',
                        )}
                    >
                        Warnings & Critical ({alertsCount})
                    </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => void markAllRead()}
                        disabled={unreadCount === 0}
                        leftIcon={<CheckCheck size={15} />}
                    >
                        Mark all read
                    </Button>
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={clearRead}
                        disabled={readCount === 0}
                        leftIcon={<Trash2 size={15} />}
                    >
                        Clear read
                    </Button>
                    <Link href="/settings">
                        <Button
                            size="sm"
                            variant="outline"
                            leftIcon={<Settings size={15} />}
                        >
                            Preferences
                        </Button>
                    </Link>
                </div>
            </div>

            {visible.length === 0 ? (
                <Card>
                    <div className="flex flex-col items-center gap-2 py-12 text-center">
                        <Bell
                            size={30}
                            className="text-(--text-secondary)"
                        />
                        <p className="text-sm font-medium text-(--text-primary)">
                            You’re all caught up
                        </p>
                        <p className="text-xs text-(--text-secondary)">
                            No notifications match the selected filter.
                        </p>
                    </div>
                </Card>
            ) : (
                <div className="space-y-3">
                    {visible.map((n) => {
                        const meta = typeMeta[n.type];
                        return (
                            <Card
                                key={n.id}
                                className={cn(
                                    'flex items-start gap-4 p-4 transition-colors',
                                    !n.read &&
                                        'border-l-2 border-l-primary bg-[color-mix(in_srgb,var(--primary)_3%,var(--surface))]',
                                )}
                            >
                                <span
                                    className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                                    style={{
                                        backgroundColor: `color-mix(in srgb, ${meta.color} 14%, transparent)`,
                                        color: meta.color,
                                    }}
                                >
                                    <meta.icon size={17} />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className="font-semibold text-(--text-primary)">
                                            {n.title}
                                        </p>
                                        {n.category && (
                                            <Badge variant="neutral">
                                                {n.category}
                                            </Badge>
                                        )}
                                        {!n.read && (
                                            <span className="h-2 w-2 rounded-full bg-primary" />
                                        )}
                                    </div>
                                    <p className="mt-0.5 text-sm text-(--text-secondary)">
                                        {n.message}
                                    </p>
                                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-(--text-secondary)">
                                        <span>{n.time}</span>
                                        {n.href && (
                                            <Link
                                                href={n.href}
                                                onClick={() => {
                                                    if (!n.read) void markRead(n.id);
                                                }}
                                                className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                                            >
                                                Open module
                                                <ArrowUpRight size={12} />
                                            </Link>
                                        )}
                                    </div>
                                </div>
                                <div className="flex shrink-0 items-center gap-1">
                                    {!n.read && (
                                        <button
                                            type="button"
                                            onClick={() => void markRead(n.id)}
                                            title="Mark as read"
                                            className="rounded-lg p-1.5 text-(--text-secondary) transition-colors hover:bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] hover:text-primary"
                                        >
                                            <CheckCheck size={15} />
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => void remove(n.id)}
                                        title="Dismiss"
                                        className="rounded-lg p-1.5 text-(--text-secondary) transition-colors hover:bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] hover:text-danger"
                                    >
                                        <X size={15} />
                                    </button>
                                </div>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
