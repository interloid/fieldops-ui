'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  MoreHorizontal,
  PlayCircle,
  Pencil,
  Trash2,
} from 'lucide-react';

import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import { toast } from '@/components/ui/toast';
import type { WorkOrder } from '../data/work-orders';
import { EditWorkOrderDrawer } from './edit-work-order-drawer';
import { WorkOrderDetailDialog } from './work-order-detail-dialog';

export function WorkOrderRowActions({ workOrder }: { workOrder: WorkOrder }) {
  const [editOpen, setEditOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const setStatus = useWorkOrdersStore((s) => s.setStatus);
  const remove = useWorkOrdersStore((s) => s.remove);

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <button
            aria-label="Row actions"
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
          <DropdownMenuItem
            onSelect={() => {
              setTimeout(() => setDetailOpen(true), 100);
            }}
          >
            <Eye size={16} />
            View details
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => {
              setTimeout(() => setEditOpen(true), 100);
            }}
          >
            <Pencil size={16} />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => {
              setStatus(workOrder.id, 'In Progress');
              toast.success(
                `Work order ${workOrder.workOrderNo || workOrder.id} marked In Progress`
              );
            }}
          >
            <PlayCircle size={16} />
            Mark In Progress
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => {
              setStatus(workOrder.id, 'Completed');
              toast.success(
                `Work order ${workOrder.workOrderNo || workOrder.id} marked Completed`
              );
            }}
          >
            <CheckCircle2 size={16} />
            Mark Completed
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <ConfirmDialog
            title={`Delete ${workOrder.workOrderNo || workOrder.id}?`}
            description="This work order will be permanently removed."
            onConfirm={() => {
              remove(workOrder.id);
              toast.success(
                `Work order ${workOrder.workOrderNo || workOrder.id} deleted`
              );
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

      <EditWorkOrderDrawer
        workOrder={workOrder}
        open={editOpen}
        onOpenChange={setEditOpen}
      />

      <WorkOrderDetailDialog
        workOrderId={workOrder.id}
        workOrderNo={workOrder.workOrderNo}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />
    </>
  );
}
