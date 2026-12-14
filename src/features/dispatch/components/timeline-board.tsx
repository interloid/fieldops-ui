'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Clock,
  Inbox,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  TriangleAlert,
  User,
  X,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { OrgAvatar } from '@/components/ui/org-avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/toast';
import { UserAvatar } from '@/components/ui/user-avatar';
import { getCustomerLogo } from '@/features/customers/data/customers';
import {
  type WorkOrder,
  type WorkOrderStatus,
} from '@/features/work-orders/data/work-orders';
import { useMounted } from '@/hooks/use-mounted';
import { cn } from '@/lib/cn';
import { useTechniciansStore } from '@/store/technicians-store';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import {
  buildTimeline,
  rankTechnicians,
  type TimelineSegment,
} from '../lib/scheduling';
import { useTimelineSlotsStore } from '../store/timeline-slots-store';
import {
  formatClockRange,
  formatDayHeading,
  formatScheduledDateTime,
  hourLabel,
  placeOfWorkOrder,
  PRIORITY_STYLE,
  ZOOM_CONFIG,
  type TimelineZoom,
} from './timeline/timeline.constants';
import {
  TimelineDrawer,
  type SlotPickerTarget,
} from './timeline/timeline-drawer';

type DropPreview = {
  technicianName: string;
  hour: number;
};

export function TimelineBoard() {
  const mounted = useMounted();
  const items = useWorkOrdersStore((s) => s.items);
  const assign = useWorkOrdersStore((s) => s.assign);
  const setStatus = useWorkOrdersStore((s) => s.setStatus);
  const update = useWorkOrdersStore((s) => s.update);
  const technicians = useTechniciansStore((s) => s.items);

  const rawSlots = useTimelineSlotsStore((s) => s.slots);
  const setSlot = useTimelineSlotsStore((s) => s.setSlot);
  const clearSlot = useTimelineSlotsStore((s) => s.clearSlot);

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const [dayOffset, setDayOffset] = useState(0);
  const [zoom, setZoom] = useState<TimelineZoom>('fit');
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [hoveredOrderId, setHoveredOrderId] = useState<string | null>(null);
  const [dropPreview, setDropPreview] = useState<DropPreview | null>(null);
  const [placingOrderId, setPlacingOrderId] = useState<string | null>(null);

  const [techSearch, setTechSearch] = useState('');
  const [techFilter, setTechFilter] = useState<string>('all');
  const [clientFilter, setClientFilter] = useState<string>('all');
  const [placeFilter, setPlaceFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<
    'All' | 'Available' | 'On Job'
  >('All');
  const [openOnly, setOpenOnly] = useState(false);

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [slotPicker, setSlotPicker] = useState<SlotPickerTarget | null>(null);
  const [busyAction, setBusyAction] = useState(false);

  useEffect(() => {
    if (!placingOrderId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPlacingOrderId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [placingOrderId]);

  const referenceNow = useMemo(
    () => now + dayOffset * 24 * 60 * 60 * 1000,
    [now, dayOffset]
  );

  const dayHeading = useMemo(
    () => formatDayHeading(now, dayOffset),
    [now, dayOffset]
  );

  // Distinct Clients & Places derived from active items + technicians
  const clientOptions = useMemo(() => {
    const set = new Set<string>();
    for (const o of items) {
      const c = o.customer?.trim();
      if (c) set.add(c);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [items]);

  const placeOptions = useMemo(() => {
    const set = new Set<string>();
    for (const o of items) {
      const p = placeOfWorkOrder(o);
      if (p) set.add(p);
    }
    for (const t of technicians) {
      const r = t.region?.trim();
      if (r) set.add(r);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [items, technicians]);

  // Filter work orders by Client and Place before constructing timeline & queue
  const scopedOrders = useMemo(() => {
    return items.filter((o) => {
      if (clientFilter !== 'all' && o.customer.trim() !== clientFilter) {
        return false;
      }
      if (placeFilter !== 'all') {
        const place = placeOfWorkOrder(o)?.toLowerCase() ?? '';
        const rawLoc = o.location?.toLowerCase() ?? '';
        const target = placeFilter.toLowerCase();
        if (place !== target && !rawLoc.includes(target)) {
          return false;
        }
      }
      return true;
    });
  }, [items, clientFilter, placeFilter]);

  const scheduledSlotsMap = useMemo(() => {
    if (!mounted) return undefined;
    const out: Record<string, number> = {};
    for (const [id, entry] of Object.entries(rawSlots)) {
      out[id] = entry.startHour;
    }
    return out;
  }, [mounted, rawSlots]);

  const timeline = useMemo(
    () =>
      buildTimeline(scopedOrders, technicians, referenceNow, scheduledSlotsMap),
    [scopedOrders, technicians, referenceNow, scheduledSlotsMap]
  );

  const span = Math.max(1, timeline.shiftEnd - timeline.shiftStart);
  const hours = Array.from({ length: span }, (_, i) => timeline.shiftStart + i);

  const currentHour = useMemo(() => {
    const d = new Date(now);
    return d.getHours() + d.getMinutes() / 60;
  }, [now]);

  const currentHourInt = Math.floor(currentHour);
  const showNowLine =
    mounted &&
    dayOffset === 0 &&
    currentHour >= timeline.shiftStart &&
    currentHour <= timeline.shiftEnd;
  const nowLineLeft = showNowLine
    ? ((currentHour - timeline.shiftStart) / span) * 100
    : 0;
  const nowFormatted = useMemo(() => {
    const d = new Date(now);
    return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }, [now]);

  const filteredLanes = useMemo(() => {
    const q = techSearch.trim().toLowerCase();
    return timeline.lanes.filter((lane) => {
      if (techFilter !== 'all' && lane.technician.id !== techFilter) {
        return false;
      }
      if (statusFilter !== 'All' && lane.technician.status !== statusFilter) {
        return false;
      }
      if (openOnly && (lane.overbooked || lane.bookedHours >= span)) {
        return false;
      }
      if (placeFilter !== 'all') {
        const target = placeFilter.toLowerCase();
        const techRegion = lane.technician.region?.toLowerCase() ?? '';
        const hasMatchingSeg = lane.segments.length > 0;
        if (techRegion !== target && !hasMatchingSeg) {
          return false;
        }
      }
      if (q) {
        const matchName = lane.technician.name.toLowerCase().includes(q);
        const matchRole = lane.technician.role.toLowerCase().includes(q);
        const matchSkill = lane.technician.skills.some((sk) =>
          sk.toLowerCase().includes(q)
        );
        if (!matchName && !matchRole && !matchSkill) return false;
      }
      return true;
    });
  }, [
    timeline.lanes,
    techFilter,
    statusFilter,
    openOnly,
    placeFilter,
    techSearch,
    span,
  ]);

  const hasActiveFilters =
    techFilter !== 'all' ||
    clientFilter !== 'all' ||
    placeFilter !== 'all' ||
    statusFilter !== 'All' ||
    openOnly ||
    techSearch.trim() !== '';

  const resetFilters = () => {
    setTechFilter('all');
    setClientFilter('all');
    setPlaceFilter('all');
    setStatusFilter('All');
    setOpenOnly(false);
    setTechSearch('');
  };

  const summary = useMemo(() => {
    let scheduled = 0;
    let atRisk = 0;
    let bookedTotal = 0;
    for (const lane of filteredLanes) {
      bookedTotal += lane.bookedHours;
      scheduled += lane.segments.length;
      for (const seg of lane.segments) {
        if (
          seg.sla.tier === 'breached' ||
          seg.sla.tier === 'critical' ||
          seg.sla.tier === 'atRisk'
        ) {
          atRisk += 1;
        }
      }
    }
    const totalCap = Math.max(1, filteredLanes.length * span);
    const utilization = Math.min(
      100,
      Math.round((bookedTotal / totalCap) * 100)
    );
    return {
      scheduled,
      unassigned: timeline.backlog.length,
      atRisk,
      utilization,
    };
  }, [filteredLanes, timeline.backlog.length, span]);

  const selectedOrder = useMemo(
    () => items.find((o) => o.id === selectedOrderId) ?? null,
    [items, selectedOrderId]
  );

  const selectedStartHour = useMemo(() => {
    if (!selectedOrder) return null;
    for (const lane of timeline.lanes) {
      const seg = lane.segments.find((s) => s.order.id === selectedOrder.id);
      if (seg) return seg.pinned ? seg.startHour : null;
    }
    return scheduledSlotsMap?.[selectedOrder.id] ?? null;
  }, [selectedOrder, timeline.lanes, scheduledSlotsMap]);

  const placingOrder = useMemo(
    () => items.find((o) => o.id === placingOrderId) ?? null,
    [items, placingOrderId]
  );

  const draggingOrder = useMemo(
    () => items.find((o) => o.id === draggingId) ?? null,
    [items, draggingId]
  );

  const persistOrderUpdate = useCallback(
    async (order: WorkOrder, overrides: Partial<WorkOrder>) => {
      const next = { ...order, ...overrides };
      await update(order.id, {
        customer: next.customer,
        customerId: next.customerId,
        serviceType: next.serviceType ?? 'Repair',
        priority: next.priority,
        status: next.status,
        technician: next.technician,
        technicianId: next.technicianId,
        location: next.location ?? '',
        contactName: next.contactName ?? '',
        contactPhone: next.contactPhone ?? '',
        contactEmail: next.contactEmail ?? '',
        due: next.due,
        scheduledDate: next.scheduledDate ?? '',
        estimatedHours: next.estimatedHours ?? 1,
        description: next.description ?? '',
      });
    },
    [update]
  );

  const handleAssign = useCallback(
    async (orderId: string, technicianName: string, targetHour?: number) => {
      const order = items.find((o) => o.id === orderId);
      if (!order) return;

      const techChanged =
        order.technician.trim().toLowerCase() !==
        technicianName.trim().toLowerCase();

      // Persist exact start hour when explicitly chosen
      if (typeof targetHour === 'number') {
        setSlot(orderId, targetHour, dayHeading.isoDate);
      }

      if (!techChanged && typeof targetHour !== 'number') return;

      setBusyAction(true);
      try {
        if (techChanged) {
          await assign(orderId, technicianName);
        }
        if (typeof targetHour === 'number') {
          const scheduledDate = formatScheduledDateTime(
            dayHeading.isoDate,
            targetHour
          );
          try {
            await persistOrderUpdate(order, {
              technician: technicianName,
              scheduledDate,
            });
          } catch {
            // Local slot store still retains the placed hour cleanly
          }
        }
        setPlacingOrderId((prev) => (prev === orderId ? null : prev));

        const timeHint =
          typeof targetHour === 'number' ? ` at ${hourLabel(targetHour)}` : '';
        toast.success(`${order.workOrderNo} scheduled`, {
          description: `${techChanged ? `Assigned to ${technicianName}` : `Moved on ${technicianName}’s lane`}${timeHint}.`,
        });
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : 'Failed to schedule work order'
        );
      } finally {
        setBusyAction(false);
      }
    },
    [items, assign, setSlot, dayHeading.isoDate, persistOrderUpdate]
  );

  const handleChangeStartTime = useCallback(
    async (order: WorkOrder, startHour: number | null) => {
      setBusyAction(true);
      try {
        if (startHour === null) {
          clearSlot(order.id);
          toast.success(`${order.workOrderNo} set to auto-pack`);
          return;
        }
        setSlot(order.id, startHour, dayHeading.isoDate);
        const scheduledDate = formatScheduledDateTime(
          dayHeading.isoDate,
          startHour
        );
        try {
          await persistOrderUpdate(order, { scheduledDate });
        } catch {
          // Local slot persists even if API date format rejects timestamp
        }
        toast.success(`${order.workOrderNo} moved to ${hourLabel(startHour)}`);
      } finally {
        setBusyAction(false);
      }
    },
    [clearSlot, setSlot, dayHeading.isoDate, persistOrderUpdate]
  );

  const handleStatusChange = useCallback(
    async (orderId: string, nextStatus: WorkOrderStatus) => {
      setBusyAction(true);
      try {
        await setStatus(orderId, nextStatus);
        toast.success('Work order status updated', {
          description: `Status set to ${nextStatus}.`,
        });
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : 'Failed to update status'
        );
      } finally {
        setBusyAction(false);
      }
    },
    [setStatus]
  );

  const handleAdjustHours = useCallback(
    async (order: WorkOrder, nextHours: number) => {
      setBusyAction(true);
      try {
        await persistOrderUpdate(order, { estimatedHours: nextHours });
        toast.success(`Duration updated to ${nextHours}h`);
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : 'Failed to update duration'
        );
      } finally {
        setBusyAction(false);
      }
    },
    [persistOrderUpdate]
  );

  const handleAutoAssignTop = async () => {
    const first = timeline.backlog[0];
    if (!first) return;
    const best = rankTechnicians(first.order, technicians).find(
      (c) => c.eligible
    );
    if (!best) {
      toast.error('No eligible technician available', {
        description: 'All technicians are currently off duty or at capacity.',
      });
      return;
    }
    await handleAssign(first.order.id, best.technician.name);
  };

  const startDrag = (e: React.DragEvent, order: WorkOrder) => {
    e.dataTransfer.setData('text/plain', order.id);
    e.dataTransfer.effectAllowed = 'move';
    setDraggingId(order.id);
  };

  /** Map pointer X inside a track element to the nearest 30-min shift hour. */
  const computeTrackDropHour = (e: React.DragEvent<HTMLDivElement>): number => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return timeline.shiftStart;
    const ratio = Math.max(
      0,
      Math.min(0.999, (e.clientX - rect.left) / rect.width)
    );
    const raw = timeline.shiftStart + ratio * span;
    const snapped = Math.round(raw * 2) / 2;
    return Math.max(
      timeline.shiftStart,
      Math.min(timeline.shiftEnd - 0.5, snapped)
    );
  };

  const dropOnLane = (
    technicianName: string,
    orderId: string,
    targetHour: number
  ) => {
    void handleAssign(orderId, technicianName, targetHour);
    setDraggingId(null);
    setDropPreview(null);
  };

  const segmentStyle = (seg: TimelineSegment) => {
    const left = ((seg.startHour - timeline.shiftStart) / span) * 100;
    const rawWidth = (seg.durationH / span) * 100;
    const width = Math.min(rawWidth, Math.max(4, 100 - left));
    return { left: `${Math.max(0, left)}%`, width: `${Math.max(4, width)}%` };
  };

  const hourWidthPx = ZOOM_CONFIG[zoom].hourWidthPx;
  const gridMinWidthStyle = hourWidthPx
    ? { minWidth: `${256 + span * hourWidthPx}px` }
    : undefined;

  if (!mounted) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-16 w-full rounded-2xl" />
        <div className="flex gap-3">
          <Skeleton className="hidden h-112 w-80 rounded-2xl xl:block" />
          <Skeleton className="h-112 flex-1 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Modern Scheduler Command Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-(--border) bg-surface px-4 py-2.5 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center rounded-xl border border-(--border-subtle) bg-(--surface-secondary) p-0.5">
            <button
              type="button"
              onClick={() => setDayOffset((d) => d - 1)}
              title="Previous day"
              className="rounded-lg p-1.5 text-(--text-secondary) transition-colors hover:bg-surface hover:text-(--text-primary)"
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              onClick={() => setDayOffset(0)}
              title="Jump back to today"
              className="flex items-center gap-2 rounded-lg px-2.5 py-1 text-xs font-semibold text-(--text-primary) transition-colors hover:bg-surface"
            >
              <CalendarClock size={14} className="text-primary" />
              <span>{dayHeading.label}</span>
              <span className="hidden font-normal text-(--text-secondary) sm:inline">
                · {dayHeading.sublabel}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setDayOffset((d) => d + 1)}
              title="Next day"
              className="rounded-lg p-1.5 text-(--text-secondary) transition-colors hover:bg-surface hover:text-(--text-primary)"
            >
              <ChevronRight size={15} />
            </button>
          </div>

          {/* Inline Telemetry Chips */}
          <div className="hidden flex-wrap items-center gap-1.5 md:flex">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-(--border-subtle) bg-(--surface-muted) px-2.5 py-1 text-[11px] font-medium text-(--text-secondary)">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              <strong className="text-(--text-primary)">
                {summary.scheduled}
              </strong>{' '}
              scheduled
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-(--border-subtle) bg-(--surface-muted) px-2.5 py-1 text-[11px] font-medium text-(--text-secondary)">
              <span className="h-1.5 w-1.5 rounded-full bg-info" />
              <strong className="text-(--text-primary)">
                {summary.unassigned}
              </strong>{' '}
              queued
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-(--border-subtle) bg-(--surface-muted) px-2.5 py-1 text-[11px] font-medium text-(--text-secondary)">
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  summary.atRisk > 0 ? 'bg-warning' : 'bg-success'
                )}
              />
              <strong className="text-(--text-primary)">
                {summary.atRisk}
              </strong>{' '}
              SLA watch
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-(--border-subtle) bg-(--surface-muted) px-2.5 py-1 text-[11px] font-medium text-(--text-secondary)">
              Crew load{' '}
              <strong className="text-(--text-primary)">
                {summary.utilization}%
              </strong>
            </span>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full bg-(--surface-secondary) p-0.5">
            {(Object.keys(ZOOM_CONFIG) as TimelineZoom[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setZoom(key)}
                className={cn(
                  'cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium transition-all',
                  zoom === key
                    ? 'bg-primary font-semibold text-white shadow-xs'
                    : 'text-(--text-secondary) hover:text-(--text-primary)'
                )}
              >
                {ZOOM_CONFIG[key].label}
              </button>
            ))}
          </div>

          {timeline.backlog.length > 0 && (
            <Button
              type="button"
              size="sm"
              variant="primary"
              disabled={busyAction}
              onClick={() => void handleAutoAssignTop()}
              leftIcon={<Sparkles size={14} />}
            >
              Auto-Schedule Next
            </Button>
          )}
        </div>
      </div>

      {/* Active Click-to-Place Prompt Banner */}
      {placingOrder && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/40 bg-[color-mix(in_srgb,var(--primary)_9%,var(--surface))] px-4 py-2 text-xs shadow-xs">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary text-white">
              <Sparkles size={13} />
            </span>
            <span className="font-medium text-(--text-primary)">
              Click any hour slot on a technician&apos;s timeline to place{' '}
              <strong>{placingOrder.workOrderNo}</strong> (
              {placingOrder.customer}, {placingOrder.estimatedHours ?? 1}h) at
              that exact time
            </span>
          </div>
          <button
            type="button"
            onClick={() => setPlacingOrderId(null)}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold text-primary hover:bg-surface"
          >
            <X size={13} />
            Cancel (Esc)
          </button>
        </div>
      )}

      {/* Full-Width Interactive Resource Timeline */}
      <div className="flex flex-col items-stretch gap-3">
        {/* Main Interactive Resource Timeline Card */}
        <Card className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border-0 bg-surface p-0 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.08),0_1px_3px_rgba(15,23,42,0.05)]">
          {/* Multi-Filter Canvas Toolbar: Technician, Client, Place, Status & Open Capacity */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-(--border-subtle) bg-(--surface-muted)/40 px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search
                  size={13}
                  className="absolute top-1/2 left-2.5 -translate-y-1/2 text-(--text-muted)"
                />
                <input
                  type="text"
                  value={techSearch}
                  onChange={(e) => setTechSearch(e.target.value)}
                  placeholder="Search crew or skill..."
                  className="h-8 w-40 rounded-lg border border-(--border-subtle) bg-surface pr-2.5 pl-8 text-xs text-(--text-primary) placeholder:text-(--text-secondary) focus:border-primary focus:outline-none focus:ring-2 focus:ring-(--primary-soft) sm:w-44"
                />
              </div>

              {/* Technician Filter */}
              <Select value={techFilter} onValueChange={setTechFilter}>
                <SelectTrigger className="h-8 w-40 border border-(--border-subtle) bg-surface px-2.5 text-xs shadow-none">
                  <span className="flex items-center gap-1.5 truncate">
                    <SelectValue placeholder="All Technicians" />
                  </span>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Technicians</SelectItem>
                  {technicians.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Client Filter */}
              <Select value={clientFilter} onValueChange={setClientFilter}>
                <SelectTrigger className="h-8 w-38 border border-(--border-subtle) bg-surface px-2.5 text-xs shadow-none">
                  <span className="flex items-center gap-1.5 truncate">
                    <SelectValue placeholder="All Clients" />
                  </span>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Clients</SelectItem>
                  {clientOptions.map((client) => (
                    <SelectItem key={client} value={client}>
                      {client}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Place / Location Filter */}
              <Select value={placeFilter} onValueChange={setPlaceFilter}>
                <SelectTrigger className="h-8 w-38 border border-(--border-subtle) bg-surface px-2.5 text-xs shadow-none">
                  <span className="flex items-center gap-1.5 truncate">
                    <SelectValue placeholder="All Places" />
                  </span>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Places</SelectItem>
                  {placeOptions.map((place) => (
                    <SelectItem key={place} value={place}>
                      {place}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="inline-flex rounded-lg border border-(--border-subtle) bg-(--surface-secondary) p-0.5">
                {(['All', 'Available', 'On Job'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatusFilter(s)}
                    className={cn(
                      'rounded-md px-2 py-1 text-[11px] font-medium transition-all',
                      statusFilter === s
                        ? 'bg-surface font-semibold text-(--text-primary) shadow-2xs'
                        : 'text-(--text-secondary) hover:text-(--text-primary)'
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setOpenOnly((v) => !v)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors',
                  openOnly
                    ? 'border-primary/40 bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] font-semibold text-primary'
                    : 'border-(--border-subtle) bg-surface text-(--text-secondary) hover:text-(--text-primary)'
                )}
              >
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full',
                    openOnly ? 'bg-primary' : 'bg-(--text-muted)'
                  )}
                />
                Open Capacity
              </button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-primary transition-colors hover:bg-[color-mix(in_srgb,var(--primary)_10%,transparent)]"
                >
                  <RotateCcw size={11} />
                  Reset
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 text-[11px] text-(--text-secondary)">
              <span className="inline-flex items-center gap-1 rounded-lg bg-(--surface-secondary) px-2 py-1 font-medium">
                <Clock size={12} className="text-primary" />
                {hourLabel(timeline.shiftStart)} –{' '}
                {hourLabel(timeline.shiftEnd)}
              </span>
              <span className="font-medium">
                {filteredLanes.length}/{timeline.lanes.length} crew
              </span>
            </div>
          </div>

          {/* Scrollable Horizontal & Vertical Gantt Grid */}
          <div className="flex-1 overflow-auto">
            <div className="min-w-195" style={gridMinWidthStyle}>
              {/* Sticky Two-Layer Time Ruler Header */}
              <div className="sticky top-0 z-30 flex border-b border-(--border) bg-(--surface-muted)">
                <div className="sticky left-0 z-40 flex w-60 shrink-0 items-center justify-between border-r border-(--border) bg-(--surface-muted) px-4 py-2.5 sm:w-64">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-(--text-secondary)">
                    Field Crew
                  </span>
                  <span className="rounded-md bg-surface px-1.5 py-0.5 text-[10px] font-semibold text-(--text-secondary)">
                    {span}h shift
                  </span>
                </div>

                <div className="relative flex flex-1">
                  {hours.map((h) => {
                    const isCurrentHour =
                      dayOffset === 0 && h === currentHourInt;
                    return (
                      <div
                        key={h}
                        className={cn(
                          'relative flex flex-1 flex-col justify-between border-r border-[color-mix(in_srgb,var(--text-primary)_6%,transparent)] px-2 py-2 last:border-r-0',
                          isCurrentHour &&
                            'bg-[color-mix(in_srgb,var(--primary)_8%,transparent)]'
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={cn(
                              'text-[11px] font-semibold tabular-nums',
                              isCurrentHour
                                ? 'text-primary'
                                : 'text-(--text-secondary)'
                            )}
                          >
                            {hourLabel(h)}
                          </span>
                          <span className="text-[9px] text-(--text-muted)">
                            :30
                          </span>
                        </div>
                        <span
                          className="absolute bottom-0 left-1/2 h-1.5 w-px bg-[color-mix(in_srgb,var(--text-primary)_10%,transparent)]"
                          aria-hidden
                        />
                      </div>
                    );
                  })}

                  {/* Live Now Beacon */}
                  {showNowLine && (
                    <div
                      className="pointer-events-none absolute top-0 bottom-0 z-30 flex flex-col items-center"
                      style={{ left: `${nowLineLeft}%` }}
                    >
                      <span className="mt-0.5 -translate-x-1/2 whitespace-nowrap rounded-full bg-danger px-2 py-0.5 text-[9px] font-bold tracking-wide text-white shadow-xs">
                        {nowFormatted}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Technician Swimlanes */}
              <div className="max-h-[calc(100vh-20rem)] min-h-88 divide-y divide-[color-mix(in_srgb,var(--text-primary)_6%,transparent)]">
                {filteredLanes.map((lane) => {
                  const lanePreview =
                    dropPreview?.technicianName === lane.technician.name
                      ? dropPreview
                      : null;
                  const isOver = Boolean(lanePreview);
                  const loadPct = Math.min(
                    100,
                    (lane.bookedHours / span) * 100
                  );
                  const isHighLoad = !lane.overbooked && loadPct >= 80;

                  const statusColor =
                    lane.technician.status === 'Available'
                      ? 'var(--success)'
                      : lane.technician.status === 'On Job'
                        ? 'var(--warning)'
                        : 'var(--text-muted)';

                  const laneSegments = lane.segments;

                  const dragDur = draggingOrder
                    ? Math.max(0.5, draggingOrder.estimatedHours ?? 1)
                    : 1;
                  const previewLeft = lanePreview
                    ? ((lanePreview.hour - timeline.shiftStart) / span) * 100
                    : 0;
                  const previewWidth = lanePreview
                    ? Math.min(
                        (dragDur / span) * 100,
                        Math.max(4, 100 - previewLeft)
                      )
                    : 0;

                  return (
                    <div
                      key={lane.technician.id}
                      className={cn(
                        'group/lane flex transition-colors',
                        isOver || placingOrder
                          ? 'bg-[color-mix(in_srgb,var(--primary)_4%,var(--surface))]'
                          : 'hover:bg-(--surface-hover)/45'
                      )}
                    >
                      {/* Sticky Resource Cell */}
                      <div className="sticky left-0 z-20 flex w-60 shrink-0 flex-col justify-between border-r border-(--border) bg-surface px-4 py-3 sm:w-64">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <div className="relative shrink-0">
                              <UserAvatar
                                name={lane.technician.name}
                                src={lane.technician.avatarUrl}
                                size={32}
                              />
                              <span
                                className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-surface"
                                style={{
                                  backgroundColor: statusColor,
                                }}
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-(--text-primary)">
                                {lane.technician.name}
                              </p>
                              <p className="truncate text-[11px] text-(--text-secondary)">
                                {lane.technician.role}
                              </p>
                            </div>
                          </div>

                          {timeline.backlog.length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                if (placingOrder) {
                                  void handleAssign(
                                    placingOrder.id,
                                    lane.technician.name,
                                    timeline.shiftStart
                                  );
                                  return;
                                }
                                setSelectedOrderId(null);
                                setSlotPicker({
                                  technician: lane.technician,
                                  hour: timeline.shiftStart,
                                });
                              }}
                              title={
                                placingOrder
                                  ? `Schedule ${placingOrder.workOrderNo} here`
                                  : `Assign job to ${lane.technician.name}`
                              }
                              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-(--border-subtle) bg-(--surface-secondary) text-(--text-secondary) opacity-0 transition-all group-hover/lane:opacity-100 hover:border-primary hover:bg-primary hover:text-white"
                            >
                              <Plus size={13} />
                            </button>
                          )}
                        </div>

                        {/* Skills + Slim Load Bar */}
                        <div className="mt-2.5 space-y-1.5">
                          {lane.technician.skills.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {lane.technician.skills.slice(0, 2).map((sk) => (
                                <span
                                  key={sk}
                                  className="rounded bg-(--surface-secondary) px-1.5 py-0.5 text-[10px] font-medium text-(--text-secondary)"
                                >
                                  {sk}
                                </span>
                              ))}
                              {lane.technician.skills.length > 2 && (
                                <span className="rounded bg-(--surface-secondary) px-1.5 py-0.5 text-[10px] text-(--text-muted)">
                                  +{lane.technician.skills.length - 2}
                                </span>
                              )}
                            </div>
                          )}

                          <div className="flex items-center justify-between text-[10px]">
                            <span className="font-medium tabular-nums text-(--text-secondary)">
                              {lane.bookedHours}h / {span}h
                            </span>
                            {lane.overbooked ? (
                              <span className="inline-flex items-center gap-0.5 font-bold text-danger">
                                <TriangleAlert size={10} /> Over
                              </span>
                            ) : (
                              <span className="text-(--text-muted)">
                                {lane.segments.length}{' '}
                                {lane.segments.length === 1 ? 'job' : 'jobs'} ·{' '}
                                {Math.round(loadPct)}%
                              </span>
                            )}
                          </div>

                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-(--surface-secondary)">
                            <div
                              className={cn(
                                'h-full rounded-full transition-all duration-300',
                                lane.overbooked
                                  ? 'bg-danger'
                                  : isHighLoad
                                    ? 'bg-warning'
                                    : 'bg-primary'
                              )}
                              style={{ width: `${loadPct}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Interactive Time Track */}
                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = 'move';
                          const hour = computeTrackDropHour(e);
                          setDropPreview((prev) =>
                            prev?.technicianName === lane.technician.name &&
                            prev.hour === hour
                              ? prev
                              : {
                                  technicianName: lane.technician.name,
                                  hour,
                                }
                          );
                        }}
                        onDragLeave={(e) => {
                          if (
                            !e.currentTarget.contains(
                              e.relatedTarget as Node | null
                            )
                          ) {
                            setDropPreview((prev) =>
                              prev?.technicianName === lane.technician.name
                                ? null
                                : prev
                            );
                          }
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          const id = e.dataTransfer.getData('text/plain');
                          const hour = computeTrackDropHour(e);
                          if (id) dropOnLane(lane.technician.name, id, hour);
                        }}
                        className={cn(
                          'relative min-h-26 flex-1 transition-colors',
                          isOver &&
                            'bg-[color-mix(in_srgb,var(--primary)_7%,transparent)]'
                        )}
                      >
                        {/* Subtle Elapsed-Shift Veil (Today only) */}
                        {showNowLine && (
                          <div
                            className="pointer-events-none absolute inset-y-0 left-0 bg-(--surface-muted)/45"
                            style={{ width: `${nowLineLeft}%` }}
                            aria-hidden
                          />
                        )}

                        {/* Interactive Click-to-Schedule Hour Cells */}
                        <div className="absolute inset-0 flex">
                          {hours.map((h) => (
                            <button
                              key={h}
                              type="button"
                              onClick={() => {
                                if (placingOrder) {
                                  void handleAssign(
                                    placingOrder.id,
                                    lane.technician.name,
                                    h
                                  );
                                  return;
                                }
                                setSelectedOrderId(null);
                                setSlotPicker({
                                  technician: lane.technician,
                                  hour: h,
                                });
                              }}
                              title={
                                placingOrder
                                  ? `Place ${placingOrder.workOrderNo} at ${hourLabel(h)}`
                                  : `Schedule a job at ${hourLabel(h)} for ${lane.technician.name}`
                              }
                              className={cn(
                                'group/slot relative flex flex-1 items-center justify-center border-r border-[color-mix(in_srgb,var(--text-primary)_5%,transparent)] text-left transition-colors last:border-r-0',
                                placingOrder
                                  ? 'cursor-crosshair hover:bg-[color-mix(in_srgb,var(--primary)_12%,transparent)]'
                                  : 'hover:bg-[color-mix(in_srgb,var(--primary)_5%,transparent)]'
                              )}
                            >
                              <div
                                className="pointer-events-none absolute inset-y-0 left-1/2 border-l border-dashed border-[color-mix(in_srgb,var(--text-primary)_3%,transparent)]"
                                aria-hidden
                              />
                              <span
                                className={cn(
                                  'pointer-events-none inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold opacity-0 transition-opacity group-hover/slot:opacity-100',
                                  placingOrder
                                    ? 'border-primary/40 bg-primary text-white shadow-xs'
                                    : 'border-(--border-subtle) bg-surface/95 text-(--text-secondary) shadow-2xs'
                                )}
                              >
                                <Plus size={10} />
                                {placingOrder
                                  ? `${hourLabel(h)}`
                                  : hourLabel(h)}
                              </span>
                            </button>
                          ))}
                        </div>

                        {/* Live Current Time Needle */}
                        {showNowLine && (
                          <div
                            className="pointer-events-none absolute top-0 bottom-0 z-20 border-l-2 border-danger/65"
                            style={{ left: `${nowLineLeft}%` }}
                          >
                            <span className="absolute -top-1 -left-1.25 h-2 w-2 rounded-full bg-danger" />
                          </div>
                        )}

                        {/* Exact Drop-Time Ghost Preview */}
                        {lanePreview && (
                          <div
                            style={{
                              left: `${Math.max(0, previewLeft)}%`,
                              width: `${Math.max(6, previewWidth)}%`,
                            }}
                            className="pointer-events-none absolute inset-y-1.5 z-30 flex items-center justify-center rounded-xl border-2 border-dashed border-primary bg-[color-mix(in_srgb,var(--primary)_16%,var(--surface))]/90 px-2 shadow-sm"
                          >
                            <span className="truncate text-[11px] font-bold text-primary">
                              {formatClockRange(
                                lanePreview.hour,
                                lanePreview.hour + dragDur
                              )}
                            </span>
                          </div>
                        )}

                        {/* Floating Scheduled Event Blocks */}
                        {laneSegments.map((seg) => {
                          const pStyle = PRIORITY_STYLE[seg.order.priority];
                          const isUrgentSla =
                            seg.sla.tier === 'breached' ||
                            seg.sla.tier === 'critical' ||
                            seg.sla.tier === 'atRisk';

                          return (
                            <div
                              key={seg.order.id}
                              style={segmentStyle(seg)}
                              className={cn(
                                'pointer-events-none absolute top-1/2 -translate-y-1/2 px-1',
                                hoveredOrderId === seg.order.id ? 'z-50' : 'z-10'
                              )}
                            >
                              <div
                                draggable
                                onDragStart={(e) => startDrag(e, seg.order)}
                                onDragEnd={() => {
                                  setDraggingId(null);
                                  setDropPreview(null);
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSlotPicker(null);
                                  setSelectedOrderId(seg.order.id);
                                }}
                                onMouseEnter={() => setHoveredOrderId(seg.order.id)}
                                onMouseLeave={() =>
                                  setHoveredOrderId((cur) =>
                                    cur === seg.order.id ? null : cur
                                  )
                                }
                                className={cn(
                                  'pointer-events-auto relative flex min-h-[54px] w-full min-w-0 cursor-pointer items-center gap-2 overflow-hidden rounded-xl border px-2.5 py-1.5 shadow-xs backdrop-blur-[2px] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md',
                                  pStyle.cardBg,
                                  pStyle.border,
                                  seg.overflow && 'ring-1 ring-danger/45',
                                  seg.overlap && 'ring-1 ring-warning/60',
                                  draggingId === seg.order.id && 'opacity-40'
                                )}
                              >
                                <span
                                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white"
                                  style={{
                                    backgroundColor: pStyle.accentVar,
                                  }}
                                  aria-hidden
                                >
                                  {isUrgentSla ? (
                                    <TriangleAlert size={12} />
                                  ) : (
                                    <Clock size={12} />
                                  )}
                                </span>

                                <div className="flex min-w-0 flex-1 flex-col">
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="truncate text-[11px] font-bold text-(--text-primary)">
                                      {seg.order.workOrderNo}
                                    </span>
                                    {isUrgentSla && (
                                      <span
                                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-danger"
                                        title={seg.sla.label}
                                      />
                                    )}
                                  </div>
                                  <span className="truncate text-[10px] font-medium text-(--text-primary)">
                                    {seg.order.serviceType || seg.order.customer}
                                  </span>
                                  <span className="truncate text-[10px] tabular-nums text-(--text-secondary)">
                                    {formatClockRange(seg.startHour, seg.endHour)} ({seg.durationH}h)
                                  </span>
                                </div>
                              </div>
                              {hoveredOrderId === seg.order.id && draggingId !== seg.order.id && (
                                <div className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-1.5 w-60 -translate-x-1/2 rounded-xl border border-(--border) bg-surface p-3 text-xs shadow-lg">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-bold text-(--text-primary)">
                                      {seg.order.workOrderNo}
                                    </span>
                                    <span className="rounded-full bg-(--surface-muted) px-2 py-0.5 text-[10px] font-semibold text-(--text-secondary)">
                                      {seg.order.status}
                                    </span>
                                  </div>
                                  <p className="mt-1 truncate font-medium text-(--text-primary)">
                                    {seg.order.serviceType || seg.order.description}
                                  </p>
                                  <div className="mt-2 space-y-1 text-[11px] text-(--text-secondary)">
                                    <div className="flex items-center gap-1.5 truncate">
                                      <User size={12} className="shrink-0" />
                                      <span className="truncate">{seg.order.customer}</span>
                                    </div>
                                    {seg.order.location && (
                                      <div className="flex items-center gap-1.5 truncate">
                                        <MapPin size={12} className="shrink-0" />
                                        <span className="truncate">{seg.order.location}</span>
                                      </div>
                                    )}
                                    <div className="flex items-center gap-1.5">
                                      <Clock size={12} className="shrink-0" />
                                      <span>
                                        {formatClockRange(seg.startHour, seg.endHour)} ({seg.durationH}h)
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {filteredLanes.length === 0 && (
                  <div className="flex flex-col items-center justify-center gap-1.5 py-16 text-center text-xs text-(--text-secondary)">
                    <Inbox size={20} className="text-(--text-muted)" />
                    <p className="font-semibold text-(--text-primary)">
                      No matching technicians
                    </p>
                    <p>
                      Adjust your technician, client, place, or capacity
                      filters.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Unified Right-Side Inspection & Slot Quick-Schedule Drawer */}
      <TimelineDrawer
        selectedOrder={selectedOrder}
        selectedStartHour={selectedStartHour}
        slotPicker={slotPicker}
        lanes={timeline.lanes}
        backlog={timeline.backlog}
        technicians={technicians}
        shiftStart={timeline.shiftStart}
        shiftEnd={timeline.shiftEnd}
        now={referenceNow}
        busyAction={busyAction}
        onClose={() => {
          setSelectedOrderId(null);
          setSlotPicker(null);
        }}
        onAssign={(orderId, techName, targetHour) =>
          void handleAssign(orderId, techName, targetHour)
        }
        onStatusChange={(orderId, status) =>
          void handleStatusChange(orderId, status)
        }
        onAdjustHours={(order, hoursNext) =>
          void handleAdjustHours(order, hoursNext)
        }
        onChangeStartTime={(order, startHour) =>
          void handleChangeStartTime(order, startHour)
        }
        onInspectOrder={(orderId) => {
          setSlotPicker(null);
          setSelectedOrderId(orderId);
        }}
      />
    </div>
  );
}
