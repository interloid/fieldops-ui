'use client';

import { useState } from 'react';
import { FileClock, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';

import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/cn';
import { useTechniciansStore } from '@/store/technicians-store';

import { toast } from '@/components/ui/toast';
import type { Technician } from '../data/technicians';
import { EditTechnicianDrawer } from './edit-technician-drawer';
import { TechnicianHistoryDialog } from './technician-history-dialog';

/** Shared actions menu (Edit / History / Remove) for a technician. */
export function TechnicianRowActions({
    technician,
}: {
    technician: Technician;
}) {
    const [editOpen, setEditOpen] = useState(false);
    const [historyOpen, setHistoryOpen] = useState(false);
    const remove = useTechniciansStore((s) => s.remove);

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button
                        aria-label="Technician actions"
                        className={cn(
                            'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                            'text-(--text-secondary) transition-colors',
                            'hover:bg-[color-mix(in_srgb,var(--text-secondary)_12%,transparent)]',
                            'hover:text-(--text-primary)',
                        )}
                    >
                        <MoreHorizontal size={18} />
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                    <DropdownMenuItem onSelect={() => setEditOpen(true)}>
                        <Pencil size={16} />
                        Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => setHistoryOpen(true)}>
                        <FileClock size={16} />
                        View history
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <ConfirmDialog
                        title={`Remove ${technician.name}?`}
                        description="This technician will be removed from the workforce."
                        confirmLabel="Remove"
                        onConfirm={() => {
                            remove(technician.id);
                            toast.success(`Technician "${technician.name}" removed`);
                        }}
                        trigger={
                            <DropdownMenuItem
                                onSelect={(e) => e.preventDefault()}
                                className="text-danger focus:bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] focus:text-danger"
                            >
                                <Trash2 size={16} />
                                Remove
                            </DropdownMenuItem>
                        }
                    />
                </DropdownMenuContent>
            </DropdownMenu>

            <EditTechnicianDrawer
                technician={technician}
                open={editOpen}
                onOpenChange={setEditOpen}
            />
            <TechnicianHistoryDialog
                technicianId={technician.id}
                technicianName={technician.name}
                open={historyOpen}
                onOpenChange={setHistoryOpen}
            />
        </>
    );
}
