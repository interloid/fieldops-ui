'use client';

import { ClipboardList } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/** A single audit-trail entry shared across work orders, cases, technicians. */
export type HistoryEvent = {
    id: string;
    type: string;
    from?: string;
    to?: string;
    note?: string;
    actorName?: string;
    actorRole?: string;
    createdAt: string;
};

export type EventMeta = {
    icon: LucideIcon;
    label: (e: HistoryEvent) => string;
};

export function formatEventTime(iso: string): string {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function EventTimeline({
    events,
    meta,
    reverse = true,
    dashed = true,
}: Readonly<{
    events: HistoryEvent[];
    meta: Record<string, EventMeta>;
    reverse?: boolean;
    dashed?: boolean;
}>) {
    if (events.length === 0) {
        return (
            <p className="text-sm text-(--text-secondary)">No history yet.</p>
        );
    }
    const ordered = reverse ? [...events].reverse() : events;
    return (
        <ol className="space-y-4">
            {ordered.map((e, i) => {
                const m = meta[e.type] ?? {
                    icon: ClipboardList,
                    label: () => e.type,
                };
                const Icon = m.icon;
                return (
                    <li key={e.id} className="flex gap-3">
                        <div className="flex flex-col items-center">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                                <Icon size={15} />
                            </div>
                            {i < ordered.length - 1 && (
                                <div
                                    className={
                                        dashed
                                            ? 'mt-1 w-0 flex-1 border-l-2 border-dashed border-(--border)'
                                            : 'mt-1 w-0.5 flex-1 bg-(--border)'
                                    }
                                />
                            )}
                        </div>
                        <div className="pb-1">
                            <p className="text-sm font-medium text-(--text-primary)">
                                {m.label(e)}
                            </p>
                            <p className="text-xs text-(--text-secondary)">
                                {formatEventTime(e.createdAt)}
                                {e.actorName ? ` · ${e.actorName}` : ''}
                                {e.note ? ` · ${e.note}` : ''}
                            </p>
                        </div>
                    </li>
                );
            })}
        </ol>
    );
}
