'use client';

import { useMemo, useState } from 'react';
import type { Column, Table, VisibilityState } from '@tanstack/react-table';
import {
  Check,
  Columns3,
  Eye,
  RotateCcw,
  Search,
  SlidersHorizontal,
  TableProperties,
  X,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import { cn } from '@/lib/cn';
import { getRelationTableLabel } from '../utils/include-utils';

/** Readable label for a column in the picker. */
function columnLabel(column: {
  id: string;
  columnDef: { header?: unknown; meta?: { columnLabel?: string } };
}): string {
  const meta = column.columnDef.meta?.columnLabel;
  if (meta) return meta;
  const header = column.columnDef.header;
  const raw = typeof header === 'string' && header.trim() ? header : column.id;
  return raw
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b([a-z])/g, (char) => char.toUpperCase());
}

/** Strips redundant table prefix (e.g. "Customer City" -> "City") when shown under table group. */
function cleanFieldLabel<T>(
  column: Column<T, unknown>,
  tableLabel: string
): string {
  const raw = columnLabel(column);
  const regex = new RegExp(`^${tableLabel}\\s+`, 'i');
  if (regex.test(raw)) {
    return raw.replace(regex, '');
  }
  return raw;
}

/** Spacious interactive tile for toggling a single column's visibility. */
function ColumnOptionCard<T>({
  column,
  label,
  disableHide = false,
}: Readonly<{
  column: Column<T, unknown>;
  label: string;
  disableHide?: boolean;
}>) {
  const visible = column.getIsVisible();
  const isDisabled = visible && disableHide;

  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={() => {
        if (isDisabled) return;
        column.toggleVisibility(!visible);
      }}
      title={
        isDisabled
          ? 'At least one main column must remain visible'
          : visible
            ? `Hide ${label}`
            : `Show ${label}`
      }
      className={cn(
        'flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all',
        visible
          ? 'border-primary/45 bg-[color-mix(in_srgb,var(--primary)_8%,var(--surface))] text-(--text-primary) shadow-2xs'
          : 'border-(--border-subtle) bg-surface text-(--text-secondary) hover:border-primary/35 hover:bg-(--surface-hover) hover:text-(--text-primary)',
        isDisabled && 'cursor-not-allowed opacity-70'
      )}
    >
      <span
        className={cn(
          'flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors',
          visible
            ? 'border-primary bg-primary text-white shadow-xs'
            : 'border-(--border) bg-(--surface-secondary)'
        )}
      >
        {visible && <Check size={12} strokeWidth={2.75} />}
      </span>

      <span className="min-w-0 flex-1 truncate text-sm font-medium">
        {label}
      </span>

      {isDisabled && (
        <span className="shrink-0 rounded-full bg-(--surface-secondary) px-2 py-0.5 text-[10px] font-semibold text-(--text-muted)">
          Required
        </span>
      )}
    </button>
  );
}

/**
 * Spacious right-side Column Picker drawer for showing/hiding base table and
 * extended relation columns with search, group filtering, and bulk actions.
 */
export function ColumnVisibility<T>({
  table,
  recordLabel,
}: {
  table: Table<T>;
  recordLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [activeGroup, setActiveGroup] = useState<string>('all');

  const hideable = table
    .getAllLeafColumns()
    .filter((c) => c.getCanHide() && c.id !== '__select' && c.id !== 'select');

  const base = hideable.filter((c) => !c.columnDef.meta?.relation);
  const relations = hideable.filter((c) => c.columnDef.meta?.relation);

  const totalVisibleCount = hideable.filter((c) => c.getIsVisible()).length;
  const baseVisibleCount = base.filter((c) => c.getIsVisible()).length;
  const relationVisibleCount = relations.filter((c) => c.getIsVisible()).length;

  const isHideDisabled = (col: Column<T, unknown>) => {
    if (!col.getIsVisible()) return false;
    if (totalVisibleCount <= 1) return true;
    if (!col.columnDef.meta?.relation && baseVisibleCount <= 1) return true;
    return false;
  };

  const baseTableName = recordLabel
    ? recordLabel
        .replace(/[-_]/g, ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase())
    : 'Main Table';

  const relationGroups = useMemo(() => {
    const groups = new Map<string, Column<T, unknown>[]>();
    for (const col of relations) {
      const tableName = getRelationTableLabel({
        id: col.id,
        meta: col.columnDef.meta,
      });
      const existing = groups.get(tableName) ?? [];
      existing.push(col);
      groups.set(tableName, existing);
    }
    return Array.from(groups.entries());
  }, [relations]);

  const q = search.trim().toLowerCase();

  const filteredBase = useMemo(() => {
    if (activeGroup !== 'all' && activeGroup !== '__base__') return [];
    if (!q) return base;
    return base.filter((c) => columnLabel(c).toLowerCase().includes(q));
  }, [base, q, activeGroup]);

  const filteredRelationGroups = useMemo(() => {
    return relationGroups
      .filter(
        ([tableName]) => activeGroup === 'all' || activeGroup === tableName
      )
      .map(([tableName, groupColumns]) => {
        const matchingCols = q
          ? groupColumns.filter(
              (col) =>
                cleanFieldLabel(col, tableName).toLowerCase().includes(q) ||
                tableName.toLowerCase().includes(q)
            )
          : groupColumns;
        return [tableName, matchingCols] as [string, Column<T, unknown>[]];
      })
      .filter(([, cols]) => cols.length > 0);
  }, [relationGroups, q, activeGroup]);

  const setColumnsVisibility = (
    targetCols: Column<T, unknown>[],
    visible: boolean
  ) => {
    table.setColumnVisibility((prev) => {
      const next: VisibilityState = { ...prev };
      for (const col of targetCols) {
        next[col.id] = visible;
      }
      // Guarantee at least one base column stays visible
      if (!visible && base.length > 0) {
        const remainingBase = base.filter((c) => next[c.id] !== false);
        if (remainingBase.length === 0) {
          next[base[0].id] = true;
        }
      }
      return next;
    });
  };

  const showDefaultColumns = () => {
    table.setColumnVisibility(() => {
      const next: VisibilityState = {};
      for (const col of base) next[col.id] = true;
      for (const col of relations) next[col.id] = false;
      return next;
    });
  };

  const allSelected =
    totalVisibleCount === hideable.length && hideable.length > 0;

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          leftIcon={<SlidersHorizontal size={14} />}
          className="gap-2"
        >
          <span>Columns</span>
          <span className="rounded-full bg-(--surface-secondary) px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-(--text-secondary)">
            {totalVisibleCount}/{hideable.length}
          </span>
        </Button>
      </DrawerTrigger>

      <DrawerContent className="max-w-xl sm:max-w-2xl">
        <DrawerHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                <Columns3 size={18} />
              </span>
              <div>
                <DrawerTitle className="flex items-center gap-2">
                  <span>Toggle Columns</span>
                  <Badge variant="primary">
                    {totalVisibleCount} of {hideable.length} visible
                  </Badge>
                </DrawerTitle>
                <DrawerDescription>
                  Choose which fields and related table columns appear in{' '}
                  {baseTableName}.
                </DrawerDescription>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={allSelected}
                onClick={() => setColumnsVisibility(hideable, true)}
                leftIcon={<Eye size={13} />}
              >
                Show All
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={showDefaultColumns}
                leftIcon={<RotateCcw size={13} />}
              >
                Reset
              </Button>
            </div>
          </div>
        </DrawerHeader>

        <DrawerBody className="space-y-5">
          {/* Search + Group Filter Pills */}
          <div className="space-y-3">
            <div className="relative">
              <Search
                size={15}
                className="absolute top-1/2 left-3.5 -translate-y-1/2 text-(--text-muted)"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search any column or related table..."
                className="h-10 w-full rounded-xl border border-(--border) bg-(--surface-secondary)/60 pr-9 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-secondary) focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-(--primary-soft)"
              />
              {search && (
                <button
                  type="button"
                  aria-label="Clear column search"
                  onClick={() => setSearch('')}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-(--text-muted) hover:bg-(--surface-hover) hover:text-(--text-primary)"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {relationGroups.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveGroup('all')}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                    activeGroup === 'all'
                      ? 'border-primary/40 bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] font-semibold text-primary'
                      : 'border-(--border-subtle) bg-surface text-(--text-secondary) hover:text-(--text-primary)'
                  )}
                >
                  All ({hideable.length})
                </button>

                <button
                  type="button"
                  onClick={() => setActiveGroup('__base__')}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                    activeGroup === '__base__'
                      ? 'border-primary/40 bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] font-semibold text-primary'
                      : 'border-(--border-subtle) bg-surface text-(--text-secondary) hover:text-(--text-primary)'
                  )}
                >
                  {baseTableName} ({baseVisibleCount}/{base.length})
                </button>

                {relationGroups.map(([tableName, cols]) => {
                  const activeCount = cols.filter((c) =>
                    c.getIsVisible()
                  ).length;
                  const selected = activeGroup === tableName;
                  return (
                    <button
                      key={tableName}
                      type="button"
                      onClick={() => setActiveGroup(tableName)}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                        selected
                          ? 'border-primary/40 bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] font-semibold text-primary'
                          : 'border-(--border-subtle) bg-surface text-(--text-secondary) hover:text-(--text-primary)'
                      )}
                    >
                      <span>{tableName}</span>
                      <span
                        className={cn(
                          'rounded-full px-1.5 py-0.2 text-[10px] tabular-nums',
                          activeCount > 0
                            ? 'bg-primary/15 text-primary font-semibold'
                            : 'bg-(--surface-secondary) text-(--text-muted)'
                        )}
                      >
                        {activeCount}/{cols.length}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Base Table Section */}
          {filteredBase.length > 0 && (
            <section className="space-y-3 rounded-2xl bg-[color-mix(in_srgb,var(--text-secondary)_7%,var(--surface))] p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Columns3 size={15} className="text-primary" />
                  <h3 className="text-sm font-semibold text-(--text-primary)">
                    {baseTableName} Columns
                  </h3>
                  <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] font-medium text-(--text-secondary)">
                    {baseVisibleCount} of {base.length}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setColumnsVisibility(base, true)}
                    className="font-medium text-primary hover:underline"
                  >
                    Select all
                  </button>
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {filteredBase.map((column) => (
                  <ColumnOptionCard
                    key={column.id}
                    column={column}
                    label={columnLabel(column)}
                    disableHide={isHideDisabled(column)}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Extended / Related Tables */}
          {filteredRelationGroups.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                  Extended Table Columns
                </p>
                {relationVisibleCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setColumnsVisibility(relations, false)}
                    className="text-xs font-medium text-(--text-secondary) hover:text-danger"
                  >
                    Hide all extended ({relationVisibleCount})
                  </button>
                )}
              </div>

              {filteredRelationGroups.map(([tableName, groupColumns]) => {
                const groupVisible = groupColumns.filter((c) =>
                  c.getIsVisible()
                ).length;
                const allGroupOn = groupVisible === groupColumns.length;

                return (
                  <section
                    key={tableName}
                    className="space-y-3 rounded-2xl bg-[color-mix(in_srgb,var(--text-secondary)_7%,var(--surface))] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <TableProperties size={15} className="text-primary" />
                        <h3 className="text-sm font-semibold text-(--text-primary)">
                          {tableName}
                        </h3>
                        <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] font-medium text-(--text-secondary)">
                          {groupVisible} of {groupColumns.length}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setColumnsVisibility(groupColumns, !allGroupOn)
                        }
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        {allGroupOn ? 'Hide all' : 'Show all'}
                      </button>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {groupColumns.map((column) => (
                        <ColumnOptionCard
                          key={column.id}
                          column={column}
                          label={cleanFieldLabel(column, tableName)}
                          disableHide={isHideDisabled(column)}
                        />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}

          {filteredBase.length === 0 && filteredRelationGroups.length === 0 && (
            <div className="rounded-2xl border border-dashed border-(--border) bg-(--surface-muted)/40 py-12 text-center text-sm text-(--text-secondary)">
              No columns match &quot;{search}&quot;.
            </div>
          )}
        </DrawerBody>

        <DrawerFooter className="flex-row items-center justify-between gap-3">
          <span className="text-xs text-(--text-secondary)">
            Changes apply immediately to the table view.
          </span>
          <Button type="button" size="sm" onClick={() => setOpen(false)}>
            Done
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
