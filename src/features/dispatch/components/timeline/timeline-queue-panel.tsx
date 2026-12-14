'use client';

import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Crosshair,
  GripVertical,
  Inbox,
  PanelLeftClose,
  Search,
  Sparkles,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { OrgAvatar } from '@/components/ui/org-avatar';
import type { Technician } from '@/features/technicians/data/technicians';
import { getCustomerLogo } from '@/features/customers/data/customers';
import {
  WORK_ORDER_PRIORITIES,
  type WorkOrder,
  type WorkOrderPriority,
} from '@/features/work-orders/data/work-orders';
import { cn } from '@/lib/cn';

import { rankTechnicians, type SlaRisk } from '../../lib/scheduling';
import { SlaRiskChip } from '../sla-risk-badge';
import { PRIORITY_STYLE } from './timeline.constants';

type BacklogEntry = {
  order: WorkOrder;
  sla: SlaRisk;
};

type TimelineQueuePanelProps = Readonly<{
  backlog: BacklogEntry[];
  technicians: Technician[];
  priorityFilter: 'All' | WorkOrderPriority;
  onPriorityFilterChange: (next: 'All' | WorkOrderPriority) => void;
  draggingId: string | null;
  placingOrderId: string | null;
  busyAction: boolean;
  onStartDrag: (e: React.DragEvent, order: WorkOrder) => void;
  onEndDrag: () => void;
  onTogglePlaceMode: (orderId: string) => void;
  onQuickAssign: (orderId: string, technicianName: string) => void;
  onInspectOrder: (orderId: string) => void;
  onCollapse: () => void;
}>;

/**
 * Modern collapsible scheduling queue rail with search, priority filter pills,
 * click-to-place mode, and 1-click best-match assignment.
 */
export function TimelineQueuePanel({
  backlog,
  technicians,
  priorityFilter,
  onPriorityFilterChange,
  draggingId,
  placingOrderId,
  busyAction,
  onStartDrag,
  onEndDrag,
  onTogglePlaceMode,
  onQuickAssign,
  onInspectOrder,
  onCollapse,
}: TimelineQueuePanelProps) {
  const [queueSearch, setQueueSearch] = useState('');

  const visibleItems = useMemo(() => {
    const q = queueSearch.trim().toLowerCase();
    return backlog.filter(({ order }) => {
      if (priorityFilter !== 'All' && order.priority !== priorityFilter) {
        return false;
      }
      if (!q) return true;
      return (
        order.workOrderNo.toLowerCase().includes(q) ||
        order.customer.toLowerCase().includes(q) ||
        (order.serviceType ?? '').toLowerCase().includes(q) ||
        (order.location ?? '').toLowerCase().includes(q)
      );
    });
  }, [backlog, priorityFilter, queueSearch]);

  return (
    <Card className="flex w-full shrink-0 flex-col overflow-hidden border border-(--border) bg-surface p-0 shadow-xs xl:w-80">
      {/* Queue Header */}
      <div className="flex items-center justify-between border-b border-(--border-subtle) bg-(--surface-muted)/60 px-3.5 py-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
            <Inbox size={14} />
          </span>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-(--text-primary)">
                To Schedule
              </span>
              <Badge variant={backlog.length > 0 ? 'primary' : 'neutral'}>
                {backlog.length}
              </Badge>
            </div>
            <p className="text-[10px] text-(--text-secondary)">
              Drag, click Place, or 1-click Auto
            </p>
          </div>
        </div>

        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={onCollapse}
          title="Collapse queue panel"
          leftIcon={<PanelLeftClose size={15} />}
          className="h-7 w-7 p-0"
        />
      </div>

      {/* Search + Priority Filter */}
      <div className="space-y-2 border-b border-(--border-subtle) px-3 py-2.5">
        <div className="relative">
          <Search
            size={13}
            className="absolute top-1/2 left-2.5 -translate-y-1/2 text-(--text-muted)"
          />
          <input
            type="text"
            value={queueSearch}
            onChange={(e) => setQueueSearch(e.target.value)}
            placeholder="Search WO#, customer, service..."
            className="h-8 w-full rounded-lg border border-(--border-subtle) bg-(--surface-secondary) pr-2.5 pl-8 text-xs text-(--text-primary) placeholder:text-(--text-secondary) focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-(--primary-soft)"
          />
        </div>

        <div className="flex flex-wrap gap-1">
          {(['All', ...WORK_ORDER_PRIORITIES] as const).map((p) => {
            const active = priorityFilter === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => onPriorityFilterChange(p)}
                className={cn(
                  'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-medium transition-colors',
                  active
                    ? 'border-primary/40 bg-[color-mix(in_srgb,var(--primary)_11%,transparent)] font-semibold text-primary'
                    : 'border-transparent bg-(--surface-secondary)/70 text-(--text-secondary) hover:text-(--text-primary)'
                )}
              >
                {p !== 'All' && (
                  <span
                    className={cn(
                      'h-1.5 w-1.5 rounded-full',
                      PRIORITY_STYLE[p].dotClass
                    )}
                  />
                )}
                <span>{p}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Queue List */}
      <div className="flex max-h-72 flex-row gap-2.5 overflow-x-auto p-3 xl:max-h-[calc(100vh-22rem)] xl:flex-col xl:overflow-x-hidden xl:overflow-y-auto">
        {visibleItems.length === 0 ? (
          <div className="flex w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-(--border) bg-(--surface-muted)/50 px-4 py-8 text-center text-xs text-(--text-secondary)">
            <CheckCircle2 size={18} className="text-success" />
            <p className="font-medium text-(--text-primary)">Queue is clear</p>
            <p className="text-[11px] text-(--text-secondary)">
              {backlog.length === 0
                ? 'All active work orders are scheduled.'
                : 'No unscheduled jobs match your filters.'}
            </p>
          </div>
        ) : (
          visibleItems.map(({ order, sla }) => {
            const pStyle = PRIORITY_STYLE[order.priority];
            const isPlacing = placingOrderId === order.id;
            const best = rankTechnicians(order, technicians).find(
              (c) => c.eligible
            );

            return (
              <div
                key={order.id}
                draggable
                onDragStart={(e) => onStartDrag(e, order)}
                onDragEnd={onEndDrag}
                className={cn(
                  'group relative flex min-w-64 shrink-0 flex-col gap-2 overflow-hidden rounded-xl border p-2.5 transition-all duration-150 xl:min-w-0',
                  pStyle.cardBg,
                  isPlacing
                    ? 'border-primary ring-2 ring-(--primary-soft)'
                    : pStyle.border,
                  draggingId === order.id && 'opacity-40'
                )}
              >
                <span
                  className="absolute inset-y-0 left-0 w-1"
                  style={{ backgroundColor: pStyle.accentVar }}
                  aria-hidden
                />

                {/* Card Top Row: Drag + Order + SLA */}
                <div
                  onClick={() => onInspectOrder(order.id)}
                  className="flex cursor-pointer items-start justify-between gap-2 pl-1.5"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <GripVertical
                      size={13}
                      className="shrink-0 cursor-grab text-(--text-muted) opacity-60 group-hover:opacity-100 active:cursor-grabbing"
                    />
                    <OrgAvatar
                      name={order.customer}
                      logoUrl={getCustomerLogo(order.customer)}
                      size={24}
                      className="shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-bold text-(--text-primary)">
                          {order.workOrderNo}
                        </span>
                        <span className="rounded bg-surface/85 px-1.5 py-0.5 text-[10px] font-semibold text-(--text-secondary)">
                          {order.estimatedHours ?? 1}h
                        </span>
                      </div>
                      <p className="truncate text-[11px] text-(--text-secondary)">
                        {order.customer} · {order.serviceType ?? 'Service'}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <SlaRiskChip risk={sla} />
                  </div>
                </div>

                {/* Quick Schedule Actions */}
                <div className="flex items-center gap-1.5 pl-1.5">
                  <button
                    type="button"
                    onClick={() => onTogglePlaceMode(order.id)}
                    className={cn(
                      'inline-flex flex-1 items-center justify-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-semibold transition-colors',
                      isPlacing
                        ? 'border-primary bg-primary text-white shadow-2xs'
                        : 'border-(--border-subtle) bg-surface/90 text-(--text-primary) hover:border-primary/40 hover:text-primary'
                    )}
                  >
                    <Crosshair size={11} />
                    {isPlacing ? 'Select Lane…' : 'Place on Grid'}
                  </button>

                  {best && (
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={() =>
                        onQuickAssign(order.id, best.technician.name)
                      }
                      title={`Assign to top match ${best.technician.name} (${best.score}% fit)`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[color-mix(in_srgb,var(--primary)_32%,var(--border))] bg-[color-mix(in_srgb,var(--primary)_10%,var(--surface))] px-2 py-1 text-[10px] font-semibold text-primary transition-colors hover:bg-[color-mix(in_srgb,var(--primary)_18%,var(--surface))] disabled:opacity-50"
                    >
                      <Sparkles size={11} />
                      <span className="max-w-20 truncate">
                        {best.technician.name.split(' ')[0]}
                      </span>
                      <span className="opacity-75">{best.score}%</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
}
