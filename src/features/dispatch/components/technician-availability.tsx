import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ChevronDown,
  GripVertical,
  Inbox,
  PanelLeftClose,
  PanelRightClose,
  Search,
  Star,
  Users,
} from 'lucide-react';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { OrgAvatar } from '@/components/ui/org-avatar';
import { UserAvatar } from '@/components/ui/user-avatar';
import { toast } from '@/components/ui/toast';
import { cn } from '@/lib/cn';
import { useMounted } from '@/hooks/use-mounted';
import { useTechniciansStore } from '@/store/technicians-store';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import { priorityVariant } from '@/features/work-orders/lib/badges';
import type { WorkOrder } from '@/features/work-orders/data/work-orders';
import { getCustomerLogo } from '@/features/customers/data/customers';
import { isUnassigned } from '../lib/scheduling/engine';
import { slaRisk } from '../lib/scheduling/sla';
import { SlaRiskChip } from './sla-risk-badge';

import type {
  Technician,
  TechnicianStatus,
} from '@/features/technicians/data/technicians';

/** Chat-style presence groups, ordered from most to least dispatchable. */
const GROUPS: {
  status: TechnicianStatus;
  label: string;
  note: string;
  color: string;
  defaultOpen: boolean;
}[] = [
  {
    status: 'Available',
    label: 'Available',
    note: 'Ready for dispatch',
    color: 'var(--success)',
    defaultOpen: true,
  },
  {
    status: 'On Job',
    label: 'On a job',
    note: 'Free in a bit',
    color: 'var(--warning)',
    defaultOpen: true,
  },
  {
    status: 'Off Duty',
    label: 'Offline',
    note: 'Off duty',
    color: 'var(--text-secondary)',
    defaultOpen: false,
  },
];

function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('');
}

function TechRow({
  tech,
  color,
  rank,
}: Readonly<{
  tech: Technician;
  color: string;
  rank?: number;
}>) {
  const updateStatus = useTechniciansStore((s) => s.updateStatus);
  const [updating, setUpdating] = useState(false);

  const handleStatusChange = async (next: TechnicianStatus) => {
    if (next === tech.status || updating) return;
    setUpdating(true);
    try {
      await updateStatus(tech.id, next);
      toast.success(`${tech.name} marked ${next}`);
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : 'Could not update technician status'
      );
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="flex items-center gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-[color-mix(in_srgb,var(--primary)_6%,transparent)]">
      <div className="relative shrink-0">
        <UserAvatar
          name={tech.name}
          src={tech.avatarUrl}
          size={32}
          className="shrink-0 shadow-2xs"
        />
        <span
          className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-surface"
          style={{ backgroundColor: color }}
        />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          {rank != null && (
            <span className="text-[11px] font-semibold text-(--text-secondary)">
              #{rank}
            </span>
          )}
          <span className="truncate text-xs font-semibold text-(--text-primary)">
            {tech.name}
          </span>
        </div>
        <div className="truncate text-[11px] text-(--text-secondary)">
          {tech.role}
          {tech.activeJobs > 0 && ` · ${tech.activeJobs} active`}
        </div>
      </div>

      <select
        aria-label={`Availability for ${tech.name}`}
        value={tech.status}
        disabled={updating}
        onChange={(e) => handleStatusChange(e.target.value as TechnicianStatus)}
        className="h-6 rounded-md border border-(--border) bg-surface px-1.5 text-[10px] font-medium text-(--text-secondary) outline-none transition-colors hover:border-primary focus:border-primary"
      >
        <option value="Available">Available</option>
        <option value="On Job">On Job</option>
        <option value="Off Duty">Off Duty</option>
      </select>
    </div>
  );
}

function PresenceGroup({
  label,
  note,
  color,
  members,
  defaultOpen,
  ranked,
}: Readonly<{
  label: string;
  note: string;
  color: string;
  members: Technician[];
  defaultOpen: boolean;
  ranked: boolean;
}>) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-xl border border-(--border-subtle) bg-surface/50">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 px-3 py-2 text-left transition-colors hover:bg-[color-mix(in_srgb,var(--text-secondary)_6%,transparent)]"
      >
        <span
          className="h-2 w-2 shrink-0 rounded-full"
          style={{ backgroundColor: color }}
        />
        <span className="text-xs font-semibold text-(--text-primary)">
          {label}
        </span>
        <span className="rounded-full bg-[color-mix(in_srgb,var(--text-secondary)_12%,transparent)] px-1.5 text-[10px] font-semibold text-(--text-secondary)">
          {members.length}
        </span>
        <span className="ml-auto flex items-center gap-1.5">
          <span className="hidden text-[10px] text-(--text-secondary) sm:inline">
            {note}
          </span>
          <ChevronDown
            size={14}
            className={cn(
              'text-(--text-secondary) transition-transform duration-200',
              open && 'rotate-180'
            )}
          />
        </span>
      </button>

      {open && members.length > 0 && (
        <div className="space-y-0.5 border-t border-(--border-subtle) px-1 py-1.5">
          {members.map((tech, i) => (
            <TechRow
              key={tech.id}
              tech={tech}
              color={color}
              rank={ranked ? i + 1 : undefined}
            />
          ))}
        </div>
      )}
      {open && members.length === 0 && (
        <p className="border-t border-(--border-subtle) px-3 py-2 text-center text-[11px] text-(--text-secondary)">
          None right now
        </p>
      )}
    </div>
  );
}

function QueueCard({ order, now }: { order: WorkOrder; now: number }) {
  const [dragging, setDragging] = useState(false);

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', order.id);
        e.dataTransfer.effectAllowed = 'move';
        setDragging(true);
      }}
      onDragEnd={() => setDragging(false)}
      className={cn(
        'group flex cursor-grab flex-col gap-1.5 rounded-xl border border-(--border-subtle) bg-surface p-2.5 shadow-xs transition-all hover:border-primary/40 hover:shadow-sm active:cursor-grabbing',
        dragging && 'opacity-40'
      )}
      title="Drag onto a board column or timeline lane"
    >
      <div className="flex items-center justify-between gap-1.5">
        <span className="flex items-center gap-1 text-xs font-semibold text-(--text-primary)">
          <GripVertical
            size={13}
            className="text-(--text-secondary) opacity-60 group-hover:opacity-100"
          />
          {order.workOrderNo}
        </span>
        <Badge
          variant={priorityVariant[order.priority]}
          className="text-[10px] px-1.5 py-0.5"
        >
          {order.priority}
        </Badge>
      </div>

      <div className="flex items-center gap-2">
        <OrgAvatar
          name={order.customer}
          logoUrl={getCustomerLogo(order.customer)}
          size={22}
          className="shrink-0 shadow-2xs"
        />
        <p className="truncate text-xs font-medium text-(--text-primary)">
          {order.customer}
        </p>
      </div>

      <div className="flex items-center justify-between gap-1 text-[11px] text-(--text-secondary)">
        <span className="truncate">{order.serviceType || 'Service'}</span>
        {order.estimatedHours && <span>{order.estimatedHours}h est.</span>}
      </div>

      {now > 0 && order.status !== 'Completed' && (
        <div className="pt-0.5">
          <SlaRiskChip risk={slaRisk(order, now)} showTime />
        </div>
      )}
    </div>
  );
}

export function TechnicianAvailability({
  onCollapse,
  side = 'left',
  onToggleSide,
}: Readonly<{
  onCollapse?: () => void;
  side?: 'left' | 'right';
  onToggleSide?: () => void;
}>) {
  const mounted = useMounted();
  const technicians = useTechniciansStore((s) => s.items);
  const workOrders = useWorkOrdersStore((s) => s.items);

  const [activeTab, setActiveTab] = useState<'technicians' | 'queue'>(
    'technicians'
  );
  const [search, setSearch] = useState('');

  const [now, setNow] = useState(0);
  useEffect(() => {
    setNow(Date.now());
  }, []);

  const unassignedOrders = useMemo(
    () =>
      workOrders
        .filter((wo) => wo.status !== 'Completed' && isUnassigned(wo))
        .sort((a, b) => {
          const slaA = now > 0 ? slaRisk(a, now).rank : 99;
          const slaB = now > 0 ? slaRisk(b, now).rank : 99;
          return slaA - slaB;
        }),
    [workOrders, now]
  );

  const availableCount = useMemo(
    () => technicians.filter((t) => t.status === 'Available').length,
    [technicians]
  );

  const filteredTechnicians = useMemo(() => {
    if (!search.trim()) return technicians;
    const q = search.toLowerCase();
    return technicians.filter(
      (t) =>
        t.name.toLowerCase().includes(q) || t.role.toLowerCase().includes(q)
    );
  }, [technicians, search]);

  return (
    <Card className="flex h-full flex-col overflow-hidden shadow-[var(--shadow-md)]">
      <div className="flex flex-1 flex-col space-y-3 overflow-hidden">
        {/* Header with Title & Position/Collapse Controls */}
        <div className="flex items-center justify-between border-b border-(--border-subtle) pb-2.5">
          <h3 className="text-sm font-bold tracking-tight text-(--text-primary)">
            Dispatch Panel
          </h3>
          <div className="flex items-center gap-1">
            {onToggleSide && (
              <button
                type="button"
                onClick={onToggleSide}
                title={
                  side === 'left' ? 'Move panel to right' : 'Move panel to left'
                }
                aria-label="Toggle panel side"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-(--text-secondary) transition-colors hover:bg-[color-mix(in_srgb,var(--text-secondary)_12%,transparent)] hover:text-(--text-primary)"
              >
                <ArrowLeftRight size={14} />
              </button>
            )}
            {onCollapse && (
              <button
                type="button"
                onClick={onCollapse}
                title="Collapse dispatch panel"
                aria-label="Collapse panel"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-(--text-secondary) transition-colors hover:bg-[color-mix(in_srgb,var(--text-secondary)_12%,transparent)] hover:text-(--text-primary)"
              >
                {side === 'left' ? (
                  <PanelLeftClose size={15} />
                ) : (
                  <PanelRightClose size={15} />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Switcher Tabs */}
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-(--surface-secondary) p-1 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('technicians')}
            className={cn(
              'flex items-center justify-center gap-1.5 rounded-lg py-1.5 font-medium transition-all',
              activeTab === 'technicians'
                ? 'bg-surface font-semibold text-(--text-primary) shadow-xs'
                : 'text-(--text-secondary) hover:text-(--text-primary)'
            )}
          >
            <Users size={13} />
            <span>Techs</span>
            <Badge variant="success" className="h-4.5 px-1 text-[10px]">
              {mounted ? availableCount : 0}
            </Badge>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('queue')}
            className={cn(
              'flex items-center justify-center gap-1.5 rounded-lg py-1.5 font-medium transition-all',
              activeTab === 'queue'
                ? 'bg-surface font-semibold text-(--text-primary) shadow-xs'
                : 'text-(--text-secondary) hover:text-(--text-primary)'
            )}
          >
            <Inbox size={13} />
            <span>Unassigned</span>
            <Badge variant="neutral" className="h-4.5 px-1 text-[10px]">
              {mounted ? unassignedOrders.length : 0}
            </Badge>
          </button>
        </div>

        {!mounted ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        ) : activeTab === 'technicians' ? (
          <div className="flex flex-1 flex-col space-y-2.5 overflow-hidden">
            {/* Search Technicians */}
            <div className="relative">
              <Search
                size={13}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-(--text-secondary)"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search technicians..."
                className="w-full rounded-lg border border-(--border-subtle) bg-surface py-1.5 pl-8 pr-2.5 text-xs text-(--text-primary) placeholder:text-(--text-secondary) focus:border-primary focus:outline-none"
              />
            </div>

            {/* Presence Groups */}
            <div className="flex-1 space-y-2 overflow-y-auto pr-1">
              {GROUPS.map((group) => {
                const members = filteredTechnicians
                  .filter((t) => t.status === group.status)
                  .sort((a, b) => b.rating - a.rating);
                return (
                  <PresenceGroup
                    key={group.status}
                    label={group.label}
                    note={group.note}
                    color={group.color}
                    members={members}
                    defaultOpen={group.defaultOpen}
                    ranked={group.status === 'Available'}
                  />
                );
              })}
            </div>
          </div>
        ) : (
          /* Unassigned Queue tab */
          <div className="flex flex-1 flex-col space-y-2 overflow-hidden">
            <p className="text-[11px] text-(--text-secondary)">
              Drag jobs onto board columns or timeline lanes to assign.
            </p>
            <div className="flex-1 space-y-2 overflow-y-auto pr-1">
              {unassignedOrders.length === 0 ? (
                <div className="rounded-xl border border-dashed border-(--border-subtle) py-8 text-center text-xs text-(--text-secondary)">
                  All jobs assigned! Backlog is clear.
                </div>
              ) : (
                unassignedOrders.map((order) => (
                  <QueueCard key={order.id} order={order} now={now} />
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
