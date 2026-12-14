'use client';

import { useState } from 'react';
import { Minus, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react';

import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useInventoryStore } from '@/store/inventory-store';

import { toast } from '@/components/ui/toast';
import type { Part } from '../data/inventory';
import { EditPartDrawer } from './edit-part-drawer';

export function PartRowActions({ part }: { part: Part }) {
    const [editOpen, setEditOpen] = useState(false);
    const remove = useInventoryStore((s) => s.remove);
    const adjustQuantity = useInventoryStore((s) => s.adjustQuantity);

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button
                        aria-label="Part actions"
                        className="
                            flex h-8 w-8 items-center justify-center rounded-lg
                            text-(--text-secondary) transition-colors
                            hover:bg-[color-mix(in_srgb,var(--text-secondary)_12%,transparent)]
                            hover:text-(--text-primary)
                        "
                    >
                        <MoreHorizontal size={18} />
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                    <DropdownMenuItem onSelect={() => setEditOpen(true)}>
                        <Pencil size={16} />
                        Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onSelect={() => {
                            adjustQuantity(part.id, 1);
                            toast.success(`Stocked in 1 unit of ${part.name}`);
                        }}
                    >
                        <Plus size={16} />
                        Stock In (+1)
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onSelect={() => {
                            adjustQuantity(part.id, -1);
                            toast.success(`Stocked out 1 unit of ${part.name}`);
                        }}
                    >
                        <Minus size={16} />
                        Stock Out (−1)
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <ConfirmDialog
                        title={`Delete ${part.name}?`}
                        description="This part will be permanently removed from inventory."
                        onConfirm={() => {
                            remove(part.id);
                            toast.success(`Part "${part.name}" removed from inventory`);
                        }}
                        trigger={
                            <DropdownMenuItem
                                onSelect={(e) => e.preventDefault()}
                                className="text-danger focus:text-danger focus:bg-[color-mix(in_srgb,var(--danger)_10%,transparent)]"
                            >
                                <Trash2 size={16} />
                                Delete
                            </DropdownMenuItem>
                        }
                    />
                </DropdownMenuContent>
            </DropdownMenu>

            <EditPartDrawer
                part={part}
                open={editOpen}
                onOpenChange={setEditOpen}
            />
        </>
    );
}
