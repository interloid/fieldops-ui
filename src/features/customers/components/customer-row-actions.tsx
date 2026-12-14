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
import { useCustomersStore } from '@/store/customers-store';

import { toast } from '@/components/ui/toast';
import type { Customer } from '../data/customers';
import { CustomerDetailDialog } from './customer-detail-dialog';
import { EditCustomerDrawer } from './edit-customer-drawer';

export function CustomerRowActions({ customer }: { customer: Customer }) {
    const [editOpen, setEditOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const remove = useCustomersStore((s) => s.remove);

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button
                        aria-label="Customer actions"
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
                        title={`Delete ${customer.name}?`}
                        description="This customer account will be permanently removed."
                        onConfirm={() => {
                            remove(customer.id);
                            toast.success(`Customer "${customer.name}" deleted`);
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

            <EditCustomerDrawer
                customer={customer}
                open={editOpen}
                onOpenChange={setEditOpen}
            />

            <CustomerDetailDialog
                customer={customer}
                open={viewOpen}
                onOpenChange={setViewOpen}
            />
        </>
    );
}
