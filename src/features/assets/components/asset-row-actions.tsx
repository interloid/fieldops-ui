'use client';

import { useState } from 'react';
import { Eye, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';

import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAssetsStore } from '@/store/assets-store';

import { toast } from '@/components/ui/toast';
import type { Asset } from '../data/assets';
import { AssetDetailDialog } from './asset-detail-dialog';
import { EditAssetDrawer } from './edit-asset-drawer';

export function AssetRowActions({ asset }: { asset: Asset }) {
    const [editOpen, setEditOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const remove = useAssetsStore((s) => s.remove);

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button
                        aria-label="Asset actions"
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
                    <DropdownMenuItem onSelect={() => setViewOpen(true)}>
                        <Eye size={16} />
                        View details
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => setEditOpen(true)}>
                        <Pencil size={16} />
                        Edit
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <ConfirmDialog
                        title={`Delete ${asset.name}?`}
                        description="This asset will be permanently removed."
                        onConfirm={() => {
                            remove(asset.id);
                            toast.success(`Asset "${asset.name}" deleted`);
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

            <EditAssetDrawer
                asset={asset}
                open={editOpen}
                onOpenChange={setEditOpen}
            />

            <AssetDetailDialog
                asset={asset}
                open={viewOpen}
                onOpenChange={setViewOpen}
            />
        </>
    );
}
