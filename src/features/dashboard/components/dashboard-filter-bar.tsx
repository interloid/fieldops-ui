'use client';

import { useMemo, useState } from 'react';
import {
  PanelRightClose,
  RotateCcw,
  Search,
  SlidersHorizontal,
  ChevronDown,
  Check,
  Clock,
  Activity,
  AlertTriangle,
  MapPin,
  Wrench,
  X,
} from 'lucide-react';

import { Input } from '@/components/ui/input';
import { cn } from '@/lib/cn';
import {
  WORK_ORDER_PRIORITIES,
  WORK_ORDER_STATUSES,
  type ServiceType,
  type WorkOrder,
  type WorkOrderPriority,
  type WorkOrderStatus,
} from '@/features/work-orders/data/work-orders';

import {
  DASHBOARD_RANGES,
  defaultDashboardFilters,
  isFiltering,
  type DashboardFilters,
} from './dashboard-filters';

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Types & helpers                                                            */
/* ─────────────────────────────────────────────────────────────────────────── */

type Props = Readonly<{
  filters: DashboardFilters;
  onChange: (next: DashboardFilters) => void;
  onCollapse: () => void;
  regions: string[];
  serviceTypes?: ServiceType[];
  workOrders?: WorkOrder[];
}>;

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((v) => v !== value)
    : [...list, value];
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Status / Priority / Service Type Color & Meta Maps                         */
/* ─────────────────────────────────────────────────────────────────────────── */

const STATUS_META: Record<
  string,
  { dot: string; activeBg: string; activeBorder: string; activeText: string }
> = {
  Open: {
    dot: 'bg-(--chart-open)',
    activeBg: 'bg-[color-mix(in_srgb,var(--chart-open)_14%,var(--surface))]',
    activeBorder:
      'border-[color-mix(in_srgb,var(--chart-open)_50%,transparent)]',
    activeText: 'text-[var(--chart-open)]',
  },
  'In Progress': {
    dot: 'bg-warning',
    activeBg: 'bg-[color-mix(in_srgb,var(--warning)_14%,var(--surface))]',
    activeBorder: 'border-[color-mix(in_srgb,var(--warning)_50%,transparent)]',
    activeText: 'text-warning',
  },
  Overdue: {
    dot: 'bg-danger',
    activeBg: 'bg-[color-mix(in_srgb,var(--danger)_14%,var(--surface))]',
    activeBorder: 'border-[color-mix(in_srgb,var(--danger)_50%,transparent)]',
    activeText: 'text-danger',
  },
  Completed: {
    dot: 'bg-success',
    activeBg: 'bg-[color-mix(in_srgb,var(--success)_14%,var(--surface))]',
    activeBorder: 'border-[color-mix(in_srgb,var(--success)_50%,transparent)]',
    activeText: 'text-success',
  },
};

const PRIORITY_META: Record<
  string,
  { dot: string; activeBg: string; activeBorder: string; activeText: string }
> = {
  Low: {
    dot: 'bg-success',
    activeBg: 'bg-[color-mix(in_srgb,var(--success)_14%,var(--surface))]',
    activeBorder: 'border-[color-mix(in_srgb,var(--success)_50%,transparent)]',
    activeText: 'text-success',
  },
  Medium: {
    dot: 'bg-(--chart-open)',
    activeBg: 'bg-[color-mix(in_srgb,var(--chart-open)_14%,var(--surface))]',
    activeBorder:
      'border-[color-mix(in_srgb,var(--chart-open)_50%,transparent)]',
    activeText: 'text-[var(--chart-open)]',
  },
  High: {
    dot: 'bg-warning',
    activeBg: 'bg-[color-mix(in_srgb,var(--warning)_14%,var(--surface))]',
    activeBorder: 'border-[color-mix(in_srgb,var(--warning)_50%,transparent)]',
    activeText: 'text-warning',
  },
  Critical: {
    dot: 'bg-danger',
    activeBg: 'bg-[color-mix(in_srgb,var(--danger)_14%,var(--surface))]',
    activeBorder: 'border-[color-mix(in_srgb,var(--danger)_50%,transparent)]',
    activeText: 'text-danger',
  },
};

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Collapsible Section Component with Card Separation (white card bg)         */
/* ─────────────────────────────────────────────────────────────────────────── */

function FilterSection({
  label,
  icon: Icon,
  count,
  defaultOpen = true,
  children,
}: Readonly<{
  label: string;
  icon: React.ElementType;
  count?: number;
  defaultOpen?: boolean;
  children: React.ReactNode;
}>) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-xl bg-surface p-3 transition-shadow shadow-xs">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-2 text-left transition-colors"
      >
        <span className="flex items-center gap-2 text-xs font-semibold tracking-wide text-(--text-secondary)">
          <Icon size={14} className="text-(--text-muted)" />
          {label}
        </span>
        <span className="flex items-center gap-1.5">
          {!!count && (
            <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold leading-none text-white shadow-xs">
              {count}
            </span>
          )}
          <ChevronDown
            size={14}
            className={cn(
              'text-(--text-muted) transition-transform duration-200',
              open && 'rotate-180'
            )}
          />
        </span>
      </button>

      {open && <div className="pt-2.5">{children}</div>}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Active Filter Chip                                                         */
/* ─────────────────────────────────────────────────────────────────────────── */

function ActiveChip({
  label,
  onRemove,
  category,
}: Readonly<{
  label: string;
  onRemove: () => void;
  category?: string;
}>) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-(--border-subtle) bg-(--surface-secondary) py-0.5 pl-2.5 pr-1.5 text-[11px] font-medium text-(--text-primary) shadow-xs transition-colors hover:border-(--border)">
      {category && (
        <span className="text-[10px] font-normal text-(--text-muted)">
          {category}:
        </span>
      )}
      <span className="truncate max-w-[130px]">{label}</span>
      <button
        type="button"
        onClick={onRemove}
        className="flex h-3.5 w-3.5 items-center justify-center rounded-full text-(--text-muted) transition-colors hover:bg-danger/10 hover:text-danger"
        aria-label={`Remove ${label} filter`}
      >
        <X size={10} />
      </button>
    </span>
  );
}

export function DashboardFilterBar({
  filters,
  onChange,
  onCollapse,
  regions,
  serviceTypes = [],
  workOrders = [],
}: Props) {
  const dirty = isFiltering(filters);
  const activeServiceTypes = filters.serviceTypes ?? [];

  /* Precalculate item counts for each status / priority / region / serviceType */
  const counts = useMemo(() => {
    const statusMap = new Map<WorkOrderStatus, number>();
    const priorityMap = new Map<WorkOrderPriority, number>();
    const regionMap = new Map<string, number>();
    const serviceMap = new Map<string, number>();

    for (const wo of workOrders) {
      statusMap.set(wo.status, (statusMap.get(wo.status) ?? 0) + 1);
      priorityMap.set(wo.priority, (priorityMap.get(wo.priority) ?? 0) + 1);

      const loc = wo.location?.trim();
      if (loc) {
        const parts = loc
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean);
        const reg = parts.length > 1 ? parts[parts.length - 1] : loc;
        if (reg) regionMap.set(reg, (regionMap.get(reg) ?? 0) + 1);
      }

      if (wo.serviceType) {
        serviceMap.set(
          wo.serviceType,
          (serviceMap.get(wo.serviceType) ?? 0) + 1
        );
      }
    }

    return { statusMap, priorityMap, regionMap, serviceMap };
  }, [workOrders]);

  /* Total active count for badge */
  const totalActiveCount =
    filters.statuses.length +
    filters.priorities.length +
    filters.regions.length +
    activeServiceTypes.length +
    (filters.search ? 1 : 0) +
    (filters.range !== defaultDashboardFilters.range ? 1 : 0);

  /* Quick Preset handlers */
  const applyPreset = (
    preset: 'needsAttention' | 'overdue' | 'inProgress' | 'clear'
  ) => {
    switch (preset) {
      case 'needsAttention':
        onChange({
          ...defaultDashboardFilters,
          statuses: ['Open', 'In Progress', 'Overdue'],
          priorities: ['High', 'Critical'],
        });
        break;
      case 'overdue':
        onChange({
          ...defaultDashboardFilters,
          statuses: ['Overdue'],
        });
        break;
      case 'inProgress':
        onChange({
          ...defaultDashboardFilters,
          statuses: ['In Progress'],
        });
        break;
      case 'clear':
        onChange(defaultDashboardFilters);
        break;
    }
  };

  return (
    <aside
      className={cn(
        'flex w-full shrink-0 flex-col overflow-hidden',
        'rounded-2xl border-0',
        'bg-(--surface-secondary) shadow-md',
        'lg:w-80'
      )}
    >
      {/* ── Header ──────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 py-3.5">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <SlidersHorizontal size={14} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-(--text-primary)">
                Filters
              </span>
              {dirty && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white shadow-xs">
                  {totalActiveCount}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {dirty && (
            <button
              type="button"
              onClick={() => onChange(defaultDashboardFilters)}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-(--text-secondary) transition-colors hover:bg-danger/10 hover:text-danger"
              title="Reset all filters"
            >
              <RotateCcw size={12} />
              Reset
            </button>
          )}
          <button
            type="button"
            onClick={onCollapse}
            aria-label="Collapse filters"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-(--text-secondary) transition-colors hover:bg-(--surface-hover) hover:text-(--text-primary)"
          >
            <PanelRightClose size={15} />
          </button>
        </div>
      </div>

      {/* ── Quick Presets (White Box Card) ───────────────────────── */}
      <div className="px-3 pb-2.5">
        <div className="rounded-xl bg-surface p-3 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-(--text-muted)">
              Quick Presets
            </span>
            {dirty && (
              <button
                type="button"
                onClick={() => applyPreset('clear')}
                className="text-[11px] text-(--text-muted) hover:text-primary transition-colors"
              >
                Clear all
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => applyPreset('needsAttention')}
              className={cn(
                'rounded-lg border px-2.5 py-1 text-xs font-medium transition-all duration-150',
                filters.priorities.includes('Critical') &&
                  filters.priorities.includes('High')
                  ? 'border-danger/40 bg-danger/10 text-danger font-semibold'
                  : 'border-(--border-subtle) bg-(--surface-secondary) text-(--text-secondary) hover:border-(--border) hover:bg-(--surface-hover) hover:text-(--text-primary)'
              )}
            >
              Needs Attention
            </button>
            <button
              type="button"
              onClick={() => applyPreset('overdue')}
              className={cn(
                'rounded-lg border px-2.5 py-1 text-xs font-medium transition-all duration-150',
                filters.statuses.length === 1 &&
                  filters.statuses[0] === 'Overdue'
                  ? 'border-danger/40 bg-danger/10 text-danger font-semibold'
                  : 'border-(--border-subtle) bg-(--surface-secondary) text-(--text-secondary) hover:border-(--border) hover:bg-(--surface-hover) hover:text-(--text-primary)'
              )}
            >
              Overdue
            </button>
            <button
              type="button"
              onClick={() => applyPreset('inProgress')}
              className={cn(
                'rounded-lg border px-2.5 py-1 text-xs font-medium transition-all duration-150',
                filters.statuses.length === 1 &&
                  filters.statuses[0] === 'In Progress'
                  ? 'border-warning/40 bg-warning/10 text-warning font-semibold'
                  : 'border-(--border-subtle) bg-(--surface-secondary) text-(--text-secondary) hover:border-(--border) hover:bg-(--surface-hover) hover:text-(--text-primary)'
              )}
            >
              Active
            </button>
          </div>
        </div>
      </div>

      {/* ── Active Filter Chips (White Box Card when active) ────── */}
      {dirty && (
        <div className="px-3 pb-2.5">
          <div className="rounded-xl bg-surface p-2.5 shadow-xs">
            <div className="flex items-center justify-between pb-1.5 px-0.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-(--text-muted)">
                Active Filters ({totalActiveCount})
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {filters.search && (
                <ActiveChip
                  category="Search"
                  label={`"${filters.search}"`}
                  onRemove={() => onChange({ ...filters, search: '' })}
                />
              )}
              {filters.range !== defaultDashboardFilters.range && (
                <ActiveChip
                  category="Range"
                  label={
                    DASHBOARD_RANGES.find((r) => r.value === filters.range)
                      ?.label ?? filters.range
                  }
                  onRemove={() =>
                    onChange({
                      ...filters,
                      range: defaultDashboardFilters.range,
                    })
                  }
                />
              )}
              {filters.statuses.map((s) => (
                <ActiveChip
                  key={s}
                  label={s}
                  onRemove={() =>
                    onChange({
                      ...filters,
                      statuses: filters.statuses.filter((x) => x !== s),
                    })
                  }
                />
              ))}
              {filters.priorities.map((p) => (
                <ActiveChip
                  key={p}
                  label={p}
                  onRemove={() =>
                    onChange({
                      ...filters,
                      priorities: filters.priorities.filter((x) => x !== p),
                    })
                  }
                />
              ))}
              {activeServiceTypes.map((st) => (
                <ActiveChip
                  key={st}
                  label={st}
                  onRemove={() =>
                    onChange({
                      ...filters,
                      serviceTypes: activeServiceTypes.filter((x) => x !== st),
                    })
                  }
                />
              ))}
              {filters.regions.map((r) => (
                <ActiveChip
                  key={r}
                  label={r}
                  onRemove={() =>
                    onChange({
                      ...filters,
                      regions: filters.regions.filter((x) => x !== r),
                    })
                  }
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Scrollable Body with Card Sections ──────────────────── */}
      <div className="max-h-[calc(100vh-280px)] overflow-y-auto px-3 pb-3 space-y-2.5">
        {/* ── Search (White Box Card) ─────────────────────────── */}
        <div className="rounded-xl bg-surface p-3 shadow-xs">
          <div className="relative">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-(--text-muted)"
            />
            <Input
              value={filters.search}
              onChange={(e) => onChange({ ...filters, search: e.target.value })}
              placeholder="Order, customer, technician…"
              className="pl-9 pr-8 text-xs bg-(--surface-secondary) border-0 focus:bg-surface focus:ring-1 focus:ring-primary h-9"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => onChange({ ...filters, search: '' })}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-4 w-4 items-center justify-center rounded-full text-(--text-muted) hover:text-(--text-primary)"
              >
                <X size={12} />
              </button>
            )}
          </div>
        </div>

        {/* ── Time range (White Box Card) ─────────────────────── */}
        <FilterSection
          label="Time Range"
          icon={Clock}
          count={filters.range !== defaultDashboardFilters.range ? 1 : 0}
        >
          <div className="grid grid-cols-2 gap-1.5">
            {DASHBOARD_RANGES.map((r) => {
              const active = filters.range === r.value;
              return (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => onChange({ ...filters, range: r.value })}
                  className={cn(
                    'relative flex items-center justify-between rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-all duration-150',
                    active
                      ? 'border-primary bg-primary/10 text-primary font-semibold shadow-xs'
                      : 'border-(--border-subtle) bg-(--surface-secondary) text-(--text-secondary) hover:border-(--border) hover:bg-(--surface-hover) hover:text-(--text-primary)'
                  )}
                >
                  <span>{r.label}</span>
                  {active && (
                    <Check size={11} className="text-primary shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </FilterSection>

        {/* ── Status (White Box Card) ─────────────────────────── */}
        <FilterSection
          label="Status"
          icon={Activity}
          count={filters.statuses.length}
        >
          <div className="space-y-1">
            {WORK_ORDER_STATUSES.map((s) => {
              const active = filters.statuses.includes(s);
              const meta = STATUS_META[s];
              const count = counts.statusMap.get(s) ?? 0;

              return (
                <button
                  key={s}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...filters,
                      statuses: toggle(filters.statuses, s),
                    })
                  }
                  className={cn(
                    'flex w-full items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-all duration-150',
                    active
                      ? cn(meta.activeBg, meta.activeBorder, 'shadow-xs')
                      : 'border-transparent hover:bg-(--surface-secondary)'
                  )}
                >
                  <span
                    className={cn('h-2 w-2 shrink-0 rounded-full', meta.dot)}
                  />
                  <span
                    className={cn(
                      'flex-1 text-left font-medium',
                      active ? meta.activeText : 'text-(--text-secondary)'
                    )}
                  >
                    {s}
                  </span>
                  {count > 0 && (
                    <span
                      className={cn(
                        'rounded-md px-1.5 py-0.5 text-[10px] font-semibold tabular-nums',
                        active
                          ? 'bg-surface/90 text-(--text-primary)'
                          : 'bg-(--surface-secondary) text-(--text-muted)'
                      )}
                    >
                      {count}
                    </span>
                  )}
                  {active && (
                    <Check
                      size={12}
                      className={cn('shrink-0', meta.activeText)}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </FilterSection>

        {/* ── Priority (White Box Card) ───────────────────────── */}
        <FilterSection
          label="Priority"
          icon={AlertTriangle}
          count={filters.priorities.length}
        >
          <div className="grid grid-cols-2 gap-1.5">
            {WORK_ORDER_PRIORITIES.map((p) => {
              const active = filters.priorities.includes(p);
              const meta = PRIORITY_META[p];
              const count = counts.priorityMap.get(p) ?? 0;

              return (
                <button
                  key={p}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...filters,
                      priorities: toggle(filters.priorities, p),
                    })
                  }
                  className={cn(
                    'flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-all duration-150',
                    active
                      ? cn(
                          meta.activeBg,
                          meta.activeBorder,
                          meta.activeText,
                          'shadow-xs font-semibold'
                        )
                      : 'border-(--border-subtle) bg-(--surface-secondary) text-(--text-secondary) hover:border-(--border) hover:bg-(--surface-hover) hover:text-(--text-primary)'
                  )}
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <span
                      className={cn('h-2 w-2 shrink-0 rounded-full', meta.dot)}
                    />
                    <span className="truncate">{p}</span>
                  </div>
                  <span
                    className={cn(
                      'ml-1 text-[10px] tabular-nums',
                      active ? 'font-bold' : 'text-(--text-muted)'
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </FilterSection>

        {/* ── Service Type (White Box Card) ───────────────────── */}
        {serviceTypes.length > 0 && (
          <FilterSection
            label="Service Type"
            icon={Wrench}
            count={activeServiceTypes.length}
            defaultOpen={false}
          >
            <div className="space-y-1">
              {serviceTypes.map((st) => {
                const active = activeServiceTypes.includes(st);
                const count = counts.serviceMap.get(st) ?? 0;

                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...filters,
                        serviceTypes: toggle(activeServiceTypes, st),
                      })
                    }
                    className={cn(
                      'flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-all duration-150',
                      active
                        ? 'border-primary bg-primary/10 text-primary font-semibold shadow-xs'
                        : 'border-transparent text-(--text-secondary) hover:bg-(--surface-secondary) hover:text-(--text-primary)'
                    )}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Wrench
                        size={12}
                        className="shrink-0 text-(--text-muted)"
                      />
                      <span className="truncate font-medium">{st}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {count > 0 && (
                        <span
                          className={cn(
                            'rounded-md px-1.5 py-0.5 text-[10px] font-semibold tabular-nums',
                            active
                              ? 'bg-surface text-primary'
                              : 'bg-(--surface-secondary) text-(--text-muted)'
                          )}
                        >
                          {count}
                        </span>
                      )}
                      {active && (
                        <Check size={12} className="text-primary shrink-0" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </FilterSection>
        )}

        {/* ── Region (White Box Card) ─────────────────────────── */}
        {regions.length > 0 && (
          <FilterSection
            label="Region"
            icon={MapPin}
            count={filters.regions.length}
            defaultOpen={false}
          >
            <div className="max-h-48 space-y-1 overflow-y-auto pr-1">
              {regions.map((r) => {
                const active = filters.regions.includes(r);
                const count = counts.regionMap.get(r) ?? 0;

                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...filters,
                        regions: toggle(filters.regions, r),
                      })
                    }
                    className={cn(
                      'flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-all duration-150',
                      active
                        ? 'border-primary bg-primary/10 text-primary font-semibold shadow-xs'
                        : 'border-transparent text-(--text-secondary) hover:bg-(--surface-secondary) hover:text-(--text-primary)'
                    )}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <MapPin
                        size={12}
                        className="shrink-0 text-(--text-muted)"
                      />
                      <span className="truncate font-medium">{r}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {count > 0 && (
                        <span
                          className={cn(
                            'rounded-md px-1.5 py-0.5 text-[10px] font-semibold tabular-nums',
                            active
                              ? 'bg-surface text-primary'
                              : 'bg-(--surface-secondary) text-(--text-muted)'
                          )}
                        >
                          {count}
                        </span>
                      )}
                      {active && (
                        <Check size={12} className="text-primary shrink-0" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </FilterSection>
        )}
      </div>
    </aside>
  );
}
