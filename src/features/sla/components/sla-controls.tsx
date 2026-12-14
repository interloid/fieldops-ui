'use client';

import { useState } from 'react';
import {
    CheckCheck,
    MoreHorizontal,
    Pause,
    Play,
    PlayCircle,
} from 'lucide-react';

import type { WorkOrder } from '@/features/work-orders/data/work-orders';
import { useSlaStore } from '@/store/sla-store';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/cn';

/**
 * Compact SLA actions for a work-order row. Collapsed into a three-dot menu so
 * the column stays narrow and never wraps onto a second line.
 */
export function SlaControls({ workOrder }: Readonly<{ workOrder: WorkOrder }>) {
    const action = useSlaStore((s) => s.action);
    const [busy, setBusy] = useState(false);

    const run = async (kind: 'respond' | 'resolve' | 'pause' | 'resume') => {
        setBusy(true);
        try {
            await action(kind, workOrder.id);
        } finally {
            setBusy(false);
        }
    };

    const resolved = Boolean(workOrder.resolvedAt);
    const paused = Boolean(workOrder.slaPausedAt);
    const responded = Boolean(workOrder.respondedAt);

    if (resolved) {
        return (
            <span className="text-xs text-(--text-secondary)">Closed</span>
        );
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    disabled={busy}
                    aria-label="SLA actions"
                    className={cn(
                        'flex h-8 w-8 items-center justify-center rounded-lg',
                        'text-(--text-secondary) transition-colors',
                        'hover:bg-[color-mix(in_srgb,var(--text-secondary)_12%,transparent)]',
                        'hover:text-(--text-primary) disabled:opacity-50',
                    )}
                >
                    <MoreHorizontal size={18} />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                {!responded && (
                    <DropdownMenuItem onSelect={() => run('respond')}>
                        <PlayCircle size={16} />
                        Respond
                    </DropdownMenuItem>
                )}
                {responded && !paused && (
                    <DropdownMenuItem onSelect={() => run('pause')}>
                        <Pause size={16} />
                        Pause
                    </DropdownMenuItem>
                )}
                {paused && (
                    <DropdownMenuItem onSelect={() => run('resume')}>
                        <Play size={16} />
                        Resume
                    </DropdownMenuItem>
                )}
                <DropdownMenuItem onSelect={() => run('resolve')}>
                    <CheckCheck size={16} />
                    Resolve
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
