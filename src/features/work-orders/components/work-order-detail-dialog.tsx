'use client';

import { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ClipboardList,
  Mail,
  MapPin,
  Navigation,
  Pencil,
  Phone,
  PlusCircle,
  Star,
  UserCog,
  UserRound,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/cn';
import { AttachmentsManager } from '@/features/shared/attachments';
import { workOrdersService } from '@/services/work-orders.service';
import {
  priorityVariant,
  statusVariant,
} from '@/features/work-orders/lib/badges';
import type { WorkOrderPriority } from '@/features/work-orders/data/work-orders';
import type {
  WorkOrderDetail,
  WorkOrderEvent,
} from '@/features/work-orders/data/work-order-detail';

/** Linear checkpoints; 'Overdue' is an alert state on the active step. */
const STEPS = ['Open', 'In Progress', 'Completed'] as const;

function stepIndex(status: string): number {
  if (status === 'Completed') return 2;
  if (status === 'In Progress' || status === 'Overdue') return 1;
  return 0;
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const EVENT_META: Record<
  string,
  { icon: LucideIcon; label: (e: WorkOrderEvent) => string }
> = {
  created: { icon: PlusCircle, label: () => 'Work order created' },
  status_changed: {
    icon: ClipboardList,
    label: (e) => `Status changed${e.from ? ` from ${e.from}` : ''} to ${e.to}`,
  },
  assigned_technician: {
    icon: UserCog,
    label: (e) => `Technician assigned: ${e.to}`,
  },
  accepted: {
    icon: CheckCircle2,
    label: (e) => `Technician accepted${e.to ? ` (${e.to})` : ''}`,
  },
  assigned_operator: {
    icon: Building2,
    label: (e) => `Operator assigned: ${e.to}`,
  },
  updated: { icon: Pencil, label: () => 'Details updated' },
};

function Stepper({ status }: Readonly<{ status: string }>) {
  const active = stepIndex(status);
  const overdue = status === 'Overdue';

  return (
    <div className="flex items-center">
      {STEPS.map((label, i) => {
        const done = i < active;
        const current = i === active;
        const warn = current && overdue;
        return (
          <div key={label} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition-colors',
                  done && 'bg-primary text-white',
                  current &&
                    !warn &&
                    'bg-primary text-white ring-4 ring-(--primary-soft)',
                  warn && 'bg-danger text-white',
                  !done &&
                    !current &&
                    'bg-(--surface-muted) text-(--text-secondary)'
                )}
              >
                {i + 1}
              </div>
              <span
                className={cn(
                  'text-xs font-medium',
                  done && 'text-primary',
                  current && !warn && 'text-primary',
                  warn && 'text-danger',
                  !done && !current && 'text-(--text-secondary)'
                )}
              >
                {warn ? 'Overdue' : label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={cn(
                  'h-1.5 flex-1 -mt-5',
                  i < active ? 'bg-primary' : 'bg-(--surface-muted)'
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: Readonly<{
  icon: LucideIcon;
  label: string;
  value?: string;
}>) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon size={16} className="mt-0.5 shrink-0 text-(--text-secondary)" />
      <div className="min-w-0">
        <p className="text-xs text-(--text-secondary)">{label}</p>
        <p className="truncate text-sm font-medium text-(--text-primary)">
          {value || 'N/A'}
        </p>
      </div>
    </div>
  );
}

function Timeline({ events }: Readonly<{ events: WorkOrderEvent[] }>) {
  if (events.length === 0) {
    return <p className="text-sm text-(--text-secondary)">No history yet.</p>;
  }
  const ordered = [...events].reverse();
  return (
    <ol className="space-y-4">
      {ordered.map((e, i) => {
        const meta = EVENT_META[e.type] ?? {
          icon: ClipboardList,
          label: () => e.type,
        };
        const Icon = meta.icon;
        return (
          <li key={e.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                <Icon size={15} />
              </div>
              {i < ordered.length - 1 && (
                <div className="mt-1 w-0 flex-1 border-l-2 border-dashed border-(--border)" />
              )}
            </div>
            <div className="pb-1">
              <p className="text-sm font-medium text-(--text-primary)">
                {meta.label(e)}
              </p>
              <p className="text-xs text-(--text-secondary)">
                {formatTime(e.createdAt)}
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

export function WorkOrderDetailDialog({
  workOrderId,
  workOrderNo,
  open,
  onOpenChange,
}: Readonly<{
  workOrderId: string;
  workOrderNo: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}>) {
  const [detail, setDetail] = useState<WorkOrderDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    setLoading(true);
    setError(null);
    setDetail(null);
    workOrdersService
      .getDetail(workOrderId)
      .then((d) => alive && setDetail(d))
      .catch(
        (e) =>
          alive && setError(e instanceof Error ? e.message : 'Failed to load')
      )
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [open, workOrderId]);

  const tech = detail?.technician;

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-w-xl sm:max-w-2xl">
        <DrawerHeader>
          <DrawerTitle className="flex items-center gap-2">
            Work Order {workOrderNo}
            {detail && (
              <>
                <Badge variant={statusVariant[detail.status]}>
                  {detail.status}
                </Badge>
                <Badge
                  variant={
                    priorityVariant[detail.priority as WorkOrderPriority]
                  }
                >
                  {detail.priority}
                </Badge>
              </>
            )}
          </DrawerTitle>
          <DrawerDescription>
            {detail?.serviceType
              ? `${detail.serviceType} · due ${detail.due}`
              : 'Progress, details and full history.'}
          </DrawerDescription>
        </DrawerHeader>

        <DrawerBody>
          {loading && (
            <div className="space-y-4">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-40 w-full" />
            </div>
          )}

          {error && <p className="text-sm text-danger">{error}</p>}

          {detail && !loading && (
            <div className="space-y-6">
              {/* Checkpoint progress */}
              <div className="rounded-2xl bg-[color-mix(in_srgb,var(--text-secondary)_7%,var(--surface))] p-5">
                <Stepper status={detail.status} />
              </div>

              {/* Description & Related entities */}
              <div className="space-y-4 rounded-2xl bg-[color-mix(in_srgb,var(--text-secondary)_7%,var(--surface))] p-5">
                {detail.description && (
                  <p className="text-sm text-(--text-secondary)">
                    {detail.description}
                  </p>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <DetailRow
                    icon={Building2}
                    label="Customer"
                    value={detail.customerName}
                  />
                  <DetailRow
                    icon={MapPin}
                    label="Location"
                    value={
                      detail.site?.name ??
                      detail.location ??
                      [detail.customerAddress, detail.customerCity]
                        .filter(Boolean)
                        .join(', ')
                    }
                  />
                  <DetailRow
                    icon={Users}
                    label="Operator"
                    value={detail.operatorName}
                  />
                  <DetailRow
                    icon={UserCog}
                    label="Dispatcher"
                    value={detail.dispatcherName}
                  />
                </div>

                {detail.deliveryPoints.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium uppercase tracking-wide text-(--text-secondary)">
                      Delivery locations
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {detail.deliveryPoints.map((dp, i) => (
                        <span
                          key={`${dp}-${i}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-surface px-2.5 py-1 text-xs text-(--text-primary) shadow-xs"
                        >
                          <Navigation size={12} className="text-primary" />
                          {dp}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Technician card */}
              <div className="rounded-2xl bg-[color-mix(in_srgb,var(--text-secondary)_7%,var(--surface))] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="flex items-center gap-2 text-sm font-semibold text-(--text-primary)">
                    <UserRound size={16} />
                    {tech ? tech.name : 'No technician assigned'}
                  </p>
                </div>
                {tech && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <DetailRow
                      icon={UserCog}
                      label="Role"
                      value={[tech.role, tech.department]
                        .filter(Boolean)
                        .join(' · ')}
                    />
                    <DetailRow
                      icon={MapPin}
                      label="Region"
                      value={tech.region}
                    />
                    <DetailRow icon={Mail} label="Email" value={tech.email} />
                    <DetailRow icon={Phone} label="Phone" value={tech.phone} />
                  </div>
                )}
              </div>

              {/* Attachments */}
              <div className="rounded-2xl bg-[color-mix(in_srgb,var(--text-secondary)_7%,var(--surface))] p-4">
                <AttachmentsManager
                  entityType="work_order"
                  entityId={detail.id}
                  title="Work Order Attachments"
                />
              </div>

              {/* History */}
              <div className="rounded-2xl bg-[color-mix(in_srgb,var(--text-secondary)_7%,var(--surface))] p-4">
                <h3 className="mb-3 text-sm font-semibold text-(--text-primary)">
                  History
                </h3>
                <Timeline events={detail.events} />
              </div>
            </div>
          )}
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
