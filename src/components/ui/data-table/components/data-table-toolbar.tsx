'use client';

import { useState } from 'react';
import {
  Search,
  Download,
  Trash2,
  FilterX,
  X,
  Rows3,
  Check,
  Plus,
} from 'lucide-react';
import { Button } from '../../button';
import { cn } from '@/lib/cn';

import { ColumnVisibility } from './column-visibility';
import { FilterViews } from './filter-views';
import { CreateViewDialog } from './create-view-dialog';
import { DataTableToolbarProps } from '../types';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { toast } from '@/components/ui/toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu/dropdown-menu';

export function DataTableToolbar<T extends object>({
  table,
  actions,
  searchPlaceholder,
  globalFilter,
  selectedCount = 0,
  onGlobalFilterChange,
  onExport,
  onDeleteSelected,
  toolbarEnd,
  views,
  viewsKey,
  columnFilters,
  onApplyView,
  enableViews = true,
  density = 'compact',
  onDensityChange,
  enableDensityToggle = true,
  recordLabel,
}: Readonly<DataTableToolbarProps<T>>) {
  const [createViewOpen, setCreateViewOpen] = useState(false);

  const hasActiveFilters =
    table.getState().columnFilters.length > 0 || Boolean(globalFilter);

  const clearFilters = () => {
    table.resetColumnFilters();
    onGlobalFilterChange?.('');
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-(--border) bg-surface px-3 py-2.5 shadow-xs">
      {/* Left: primary actions, delete selected, saved views, and clear filters */}
      <div className="flex flex-wrap items-center gap-2">
        {actions}

        {selectedCount > 0 && onDeleteSelected && (
          <ConfirmDialog
            title={`Delete ${selectedCount} selected ${recordLabel ? (selectedCount === 1 ? recordLabel : `${recordLabel}s`) : 'record(s)'}?`}
            description="This action cannot be undone. Are you sure you want to permanently delete these items?"
            confirmLabel={`Delete (${selectedCount})`}
            confirmVariant="danger"
            onConfirm={() => {
              onDeleteSelected();
              toast.success(
                `Deleted ${selectedCount} ${recordLabel ? (selectedCount === 1 ? recordLabel : `${recordLabel}s`) : 'record(s)'}`
              );
            }}
            trigger={
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Trash2 size={14} />}
                className="border-[color-mix(in_srgb,var(--danger)_30%,transparent)] bg-[color-mix(in_srgb,var(--danger)_8%,transparent)] text-danger hover:border-danger hover:bg-[color-mix(in_srgb,var(--danger)_15%,transparent)] focus-visible:ring-danger transition-colors"
              >
                Delete ({selectedCount})
              </Button>
            }
          />
        )}

        {viewsKey && onApplyView && enableViews && (
          <>
            <span className="mx-1 hidden h-5 w-px bg-(--border) sm:block" />
            <FilterViews
              viewsKey={viewsKey}
              defaults={views ?? [{ id: 'all', label: 'All', value: [] }]}
              activeValue={columnFilters ?? []}
              emptyValue={[]}
              onApply={(v) => onApplyView((v as never) ?? [])}
              onOpenCreateDialog={() => setCreateViewOpen(true)}
            />
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Plus size={14} />}
              onClick={() => setCreateViewOpen(true)}
              className="h-8"
            >
              New View
            </Button>
          </>
        )}

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            leftIcon={<FilterX size={14} />}
            className="text-xs text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--surface-hover)"
          >
            Clear filters
          </Button>
        )}
      </div>

      {/* Right: search, export, density, column picker, and additional toolbar items */}
      <div className="flex flex-wrap items-center gap-2">
        <div
          className={cn(
            'group relative flex h-8 w-full items-center rounded-lg border border-(--border) bg-surface px-2.5 shadow-xs sm:w-64',
            'transition-all duration-150',
            'focus-within:border-primary focus-within:ring-2 focus-within:ring-(--primary-soft)'
          )}
        >
          <Search
            size={14}
            className="shrink-0 text-(--text-muted) transition-colors group-focus-within:text-primary"
          />
          <input
            value={globalFilter ?? ''}
            onChange={(e) => onGlobalFilterChange?.(e.target.value)}
            placeholder={searchPlaceholder ?? 'Search...'}
            className="h-full w-full bg-transparent pl-2 pr-1 text-xs text-(--text-primary) outline-none placeholder:text-(--text-muted)"
          />
          {globalFilter && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onGlobalFilterChange?.('')}
              className="rounded p-0.5 text-(--text-muted) hover:text-(--text-primary) transition-colors"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {onExport && (
          <ConfirmDialog
            title="Export records to CSV?"
            description={
              selectedCount > 0
                ? `Are you sure you want to export ${selectedCount} selected ${recordLabel ? (selectedCount === 1 ? recordLabel : `${recordLabel}s`) : 'record(s)'} (with all selected columns) to a CSV file?`
                : `Are you sure you want to export records matching the current view (with all selected columns) to a CSV file?`
            }
            confirmLabel="Export CSV"
            confirmVariant="primary"
            onConfirm={() => {
              onExport();
              toast.success('Export started', {
                description: 'Your file download has begun.',
              });
            }}
            trigger={
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Download size={14} />}
              >
                Export
              </Button>
            }
          />
        )}

        {enableDensityToggle && onDensityChange && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Rows3 size={14} />}
              >
                Density
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-32 p-1">
              <DropdownMenuItem
                onClick={() => onDensityChange('compact')}
                className="flex items-center justify-between text-xs py-1.5"
              >
                <span>Compact</span>
                {density === 'compact' && (
                  <Check size={13} className="text-primary" />
                )}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => onDensityChange('normal')}
                className="flex items-center justify-between text-xs py-1.5"
              >
                <span>Normal</span>
                {density === 'normal' && (
                  <Check size={13} className="text-primary" />
                )}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => onDensityChange('spacious')}
                className="flex items-center justify-between text-xs py-1.5"
              >
                <span>Spacious</span>
                {density === 'spacious' && (
                  <Check size={13} className="text-primary" />
                )}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        <ColumnVisibility table={table} recordLabel={recordLabel} />

        {toolbarEnd}
      </div>

      {viewsKey && onApplyView && (
        <CreateViewDialog
          open={createViewOpen}
          onOpenChange={setCreateViewOpen}
          table={table}
          viewsKey={viewsKey}
          currentFilters={columnFilters}
          onApply={(v) => onApplyView(v)}
        />
      )}
    </div>
  );
}
