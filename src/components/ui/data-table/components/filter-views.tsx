'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronDown,
  Layers,
  ListFilter,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/cn';
import { useMounted } from '@/hooks/use-mounted';
import { useTableViewsStore, type SavedView } from '@/store/table-views-store';

function normalizeFilters(val: unknown): string {
  if (!Array.isArray(val)) return JSON.stringify(val ?? []);
  const sorted = [...val].sort((a, b) => {
    const idA = String(a?.id ?? '');
    const idB = String(b?.id ?? '');
    return idA.localeCompare(idB);
  });
  return JSON.stringify(sorted);
}

const eq = (a: unknown, b: unknown) =>
  normalizeFilters(a) === normalizeFilters(b);

function filterCountOf(val: unknown): number {
  return Array.isArray(val) ? val.length : 0;
}

type FilterViewsProps = {
  /** Stable id for persisting custom views. */
  viewsKey: string;
  /** Built-in views shown first (not removable). */
  defaults: SavedView[];
  /** Current filter value the table is applying. */
  activeValue: unknown;
  /** The "no filter" value (used to decide if the current view is savable). */
  emptyValue: unknown;
  /** Apply a view's value to the table. */
  onApply: (value: unknown) => void;
  /** Callback to open Create View dialog for configuring filters. */
  onOpenCreateDialog?: () => void;
};

/**
 * Compact `h-8` toolbar selector matching sibling action buttons, paired with
 * a grouped & searchable popover dropdown for built-in and saved table views.
 */
export function FilterViews({
  viewsKey,
  defaults,
  activeValue,
  emptyValue,
  onApply,
  onOpenCreateDialog,
}: Readonly<FilterViewsProps>) {
  const mounted = useMounted();
  const custom = useTableViewsStore((s) => s.views[viewsKey]);
  const fetchViews = useTableViewsStore((s) => s.fetchViews);
  const addView = useTableViewsStore((s) => s.add);
  const removeView = useTableViewsStore((s) => s.remove);

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState('');

  useEffect(() => {
    if (mounted && viewsKey) {
      void fetchViews(viewsKey);
    }
  }, [mounted, viewsKey, fetchViews]);

  const customViews = useMemo(
    () => (mounted ? (custom ?? []) : []),
    [mounted, custom]
  );
  const allViews = useMemo(
    () => [...defaults, ...customViews],
    [defaults, customViews]
  );

  const activeView = allViews.find((v) => eq(v.value, activeValue));
  const isEmpty = eq(activeValue, emptyValue);
  const canSave = !isEmpty && !activeView;

  let displayLabel = 'All';
  if (activeView) {
    displayLabel = activeView.label;
  } else if (!isEmpty) {
    displayLabel = 'Custom';
  }

  const isFilteredView = (activeView && activeView.label !== 'All') || !isEmpty;

  const q = search.trim().toLowerCase();
  const filteredDefaults = useMemo(
    () =>
      q ? defaults.filter((v) => v.label.toLowerCase().includes(q)) : defaults,
    [defaults, q]
  );
  const filteredCustom = useMemo(
    () =>
      q
        ? customViews.filter((v) => v.label.toLowerCase().includes(q))
        : customViews,
    [customViews, q]
  );

  const saveCurrent = () => {
    const label = name.trim();
    if (!label) return;
    addView(viewsKey, {
      id: `${viewsKey}-${label.toLowerCase().replace(/\s+/g, '-')}`,
      label,
      value: activeValue,
    });
    setName('');
    setNaming(false);
  };

  const renderViewRow = (view: SavedView) => {
    const isActive = eq(view.value, activeValue);
    const rulesCount = filterCountOf(view.value);

    return (
      <div
        key={view.id}
        className={cn(
          'group/item flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs transition-all',
          isActive
            ? 'bg-surface font-semibold text-primary shadow-[0_1px_4px_rgba(15,23,42,0.08)] ring-1 ring-primary/30'
            : 'text-(--text-primary) hover:bg-surface/85'
        )}
      >
        <button
          type="button"
          onClick={() => {
            onApply(view.value);
            setOpen(false);
          }}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
        >
          <span
            className={cn(
              'flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-colors',
              isActive
                ? 'bg-primary text-white'
                : 'bg-(--surface-secondary) text-(--text-muted)'
            )}
          >
            {isActive ? (
              <Check size={10} strokeWidth={2.75} />
            ) : (
              <Bookmark size={9} />
            )}
          </span>
          <span className="truncate">{view.label}</span>
        </button>

        <div className="flex shrink-0 items-center gap-1.5">
          {rulesCount > 0 && (
            <span
              className={cn(
                'rounded-full px-1.5 py-0.2 text-[10px] font-medium tabular-nums',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'bg-(--surface-secondary) text-(--text-muted)'
              )}
            >
              {rulesCount}
            </span>
          )}
          {view.custom && (
            <button
              type="button"
              title={`Delete ${view.label} view`}
              aria-label={`Delete ${view.label} view`}
              onClick={(e) => {
                e.stopPropagation();
                removeView(viewsKey, view.id);
              }}
              className="cursor-pointer rounded-md p-1 text-(--text-muted) opacity-0 transition-all hover:bg-danger/10 hover:text-danger group-hover/item:opacity-100"
            >
              <Trash2 size={12} />
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setSearch('');
          setNaming(false);
        }
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          title={`View: ${displayLabel}`}
          className={cn(
            'group inline-flex h-8 max-w-56 cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 text-xs font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary',
            isFilteredView
              ? 'border-primary/45 bg-[color-mix(in_srgb,var(--primary)_8%,var(--surface))] text-primary hover:bg-[color-mix(in_srgb,var(--primary)_12%,var(--surface))]'
              : 'border-(--border) bg-transparent text-(--text-primary) hover:border-primary hover:bg-[color-mix(in_srgb,var(--primary)_6%,transparent)]'
          )}
        >
          <span className="flex min-w-0 items-center gap-1.5 overflow-hidden">
            <ListFilter
              size={14}
              className={cn(
                'shrink-0 transition-colors',
                isFilteredView
                  ? 'text-primary'
                  : 'text-(--text-secondary) group-hover:text-primary'
              )}
            />
            <span
              className={cn(
                'shrink-0 font-normal',
                isFilteredView ? 'text-primary/80' : 'text-(--text-muted)'
              )}
            >
              View:
            </span>
            <span className="truncate font-semibold">{displayLabel}</span>
          </span>
          <ChevronDown
            size={14}
            className={cn(
              'shrink-0 text-(--text-secondary) transition-transform duration-150',
              open && 'rotate-180'
            )}
          />
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={6}
        className="w-76 rounded-2xl border-0 bg-surface p-2.5 shadow-[0_12px_36px_-8px_rgba(15,23,42,0.18),0_4px_12px_rgba(15,23,42,0.08)] sm:w-80"
      >
        {/* Header */}
        <div className="mb-2 flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
              <Layers size={13} />
            </span>
            <p className="text-xs font-semibold text-(--text-primary)">
              Table Views
            </p>
          </div>
          <span className="rounded-full bg-(--surface-secondary) px-2 py-0.5 text-[10px] font-semibold tabular-nums text-(--text-secondary)">
            {allViews.length} saved
          </span>
        </div>

        {/* Search views when list grows */}
        {allViews.length > 4 && (
          <div className="mb-2 flex h-8 items-center rounded-lg bg-(--surface-secondary)/80 px-2.5">
            <Search size={13} className="shrink-0 text-(--text-muted)" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter views..."
              className="h-full w-full bg-transparent pl-2 text-xs text-(--text-primary) outline-none placeholder:text-(--text-muted)"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="cursor-pointer rounded p-0.5 text-(--text-muted) hover:text-(--text-primary)"
              >
                <X size={12} />
              </button>
            )}
          </div>
        )}

        {/* Shaded Grey Container holding grouped View options */}
        <div className="max-h-64 space-y-2.5 overflow-y-auto rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-1.5">
          {filteredDefaults.length > 0 && (
            <div className="space-y-1">
              <p className="px-2 pt-0.5 text-[10px] font-semibold uppercase tracking-wider text-(--text-muted)">
                Presets
              </p>
              {filteredDefaults.map(renderViewRow)}
            </div>
          )}

          {filteredCustom.length > 0 && (
            <div className="space-y-1">
              <p className="px-2 pt-0.5 text-[10px] font-semibold uppercase tracking-wider text-(--text-muted)">
                Custom Views ({filteredCustom.length})
              </p>
              {filteredCustom.map(renderViewRow)}
            </div>
          )}

          {filteredDefaults.length === 0 && filteredCustom.length === 0 && (
            <p className="py-4 text-center text-xs text-(--text-muted)">
              No views matching &ldquo;{search}&rdquo;
            </p>
          )}
        </div>

        {/* Footer Actions */}
        <div className="mt-2 space-y-1.5">
          {canSave &&
            (naming ? (
              <div className="space-y-2 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-2">
                <p className="text-[11px] font-medium text-(--text-secondary)">
                  Save active filters as view
                </p>
                <div className="flex items-center gap-1.5">
                  <input
                    value={name}
                    autoFocus
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveCurrent();
                      if (e.key === 'Escape') setNaming(false);
                    }}
                    placeholder="View name..."
                    className="h-8 w-full rounded-lg bg-surface px-2.5 text-xs text-(--text-primary) shadow-2xs outline-none focus:ring-2 focus:ring-(--primary-soft)"
                  />
                  <Button size="sm" onClick={saveCurrent} className="shrink-0">
                    Save
                  </Button>
                  <button
                    type="button"
                    onClick={() => setNaming(false)}
                    className="cursor-pointer rounded-md p-1.5 text-(--text-muted) hover:text-(--text-primary)"
                  >
                    <X size={13} />
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setNaming(true)}
                className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-lg bg-[color-mix(in_srgb,var(--primary)_9%,transparent)] px-3 text-xs font-semibold text-primary transition-colors hover:bg-[color-mix(in_srgb,var(--primary)_15%,transparent)]"
              >
                <Plus size={14} />
                <span>Save current filters</span>
              </button>
            ))}

          {onOpenCreateDialog && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenCreateDialog();
              }}
              className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-lg bg-(--surface-secondary)/80 px-3 text-xs font-medium text-(--text-primary) transition-colors hover:bg-(--surface-hover) hover:text-primary"
            >
              <Plus size={14} />
              <span>New View (Configure Filters)</span>
            </button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
