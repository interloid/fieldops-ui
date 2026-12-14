'use client';

import { useEffect, useState } from 'react';
import { ClipboardList, Pencil, PlusCircle } from 'lucide-react';

import {
    Drawer,
    DrawerBody,
    DrawerContent,
    DrawerDescription,
    DrawerHeader,
    DrawerTitle,
} from '@/components/ui/drawer';
import { Skeleton } from '@/components/ui/skeleton';
import { techniciansService } from '@/services/technicians.service';
import {
    EventTimeline,
    type EventMeta,
    type HistoryEvent,
} from '@/features/shared/history/event-timeline';

const EVENT_META: Record<string, EventMeta> = {
    created: { icon: PlusCircle, label: () => 'Technician added' },
    status_changed: {
        icon: ClipboardList,
        label: (e) => `Status changed${e.from ? ` from ${e.from}` : ''} to ${e.to}`,
    },
    updated: { icon: Pencil, label: () => 'Profile updated' },
};

export function TechnicianHistoryDialog({
    technicianId,
    technicianName,
    open,
    onOpenChange,
}: {
    technicianId: string;
    technicianName: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const [events, setEvents] = useState<HistoryEvent[] | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!open) return;
        let alive = true;
        setLoading(true);
        setError(null);
        setEvents(null);
        techniciansService
            .getEvents(technicianId)
            .then((e) => alive && setEvents(e))
            .catch(
                (e) =>
                    alive &&
                    setError(e instanceof Error ? e.message : 'Failed to load'),
            )
            .finally(() => alive && setLoading(false));
        return () => {
            alive = false;
        };
    }, [open, technicianId]);

    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <DrawerContent className="max-w-lg sm:max-w-xl">
                <DrawerHeader>
                    <DrawerTitle>{technicianName} — History</DrawerTitle>
                    <DrawerDescription>
                        Every change recorded for this technician.
                    </DrawerDescription>
                </DrawerHeader>

                <DrawerBody>
                    {loading && (
                        <div className="space-y-3">
                            <Skeleton className="h-12 w-full" />
                            <Skeleton className="h-12 w-full" />
                        </div>
                    )}
                    {error && <p className="text-sm text-danger">{error}</p>}
                    {events && !loading && (
                        <div className="rounded-2xl bg-[color-mix(in_srgb,var(--text-secondary)_7%,var(--surface))] p-5">
                            <EventTimeline events={events} meta={EVENT_META} />
                        </div>
                    )}
                </DrawerBody>
            </DrawerContent>
        </Drawer>
    );
}
