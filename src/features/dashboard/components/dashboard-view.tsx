'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  LayoutGrid,
  SlidersHorizontal,
  RefreshCw,
  RotateCcw,
  Clock3,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useMounted } from '@/hooks/use-mounted';
import { cn } from '@/lib/cn';
import {
  AnalyticsKpisWidget,
  RevenueWidget,
  SlaTrendWidget,
  SlaGaugeWidget,
  ServiceTypeWidget,
  TechnicianPerformanceWidget,
  RegionalBreakdownWidget,
  RegionStatusWidget,
} from '@/features/analytics/components/widgets';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import { useDashboardLayoutStore } from '@/features/dashboard/store/dashboard-layout-store';

import { DashboardFilterBar } from './dashboard-filter-bar';
import {
  defaultDashboardFilters,
  isFiltering,
  regionsFrom,
  serviceTypesFrom,
  type DashboardFilters,
} from './dashboard-filters';
import { DashboardOverview } from './dashboard-overview';
import { ResizableTile } from './resizable-tile';
import { getWorkOrderMetrics } from '../analytics';

type DashboardMode = 'overview' | 'analytics';

const MODES: {
  value: DashboardMode;
  label: string;
  icon: typeof LayoutGrid;
}[] = [
  { value: 'overview', label: 'Overview', icon: LayoutGrid },
  { value: 'analytics', label: 'Analytics', icon: BarChart3 },
];

export function DashboardView() {
  const mounted = useMounted();
  const switcherPillId = useId();
  const [mode, setMode] = useState<DashboardMode>('overview');
  const [filters, setFilters] = useState<DashboardFilters>(
    defaultDashboardFilters
  );
  const [filtersOpen, setFiltersOpen] = useState(true);

  const hydrated = useWorkOrdersStore((s) => s.hydrated);
  const fetch = useWorkOrdersStore((s) => s.fetch);
  const items = useWorkOrdersStore((s) => s.items);
  const customTiles = useDashboardLayoutStore((s) => s.tiles);
  const resetLayout = useDashboardLayoutStore((s) => s.resetAll);
  const hasCustomLayout = mounted && Object.keys(customTiles).length > 0;

  const metrics = useMemo(() => getWorkOrderMetrics(items), [items]);

  useEffect(() => {
    if (!hydrated) void fetch();
  }, [hydrated, fetch]);

  const regions = useMemo(() => regionsFrom(items), [items]);
  const serviceTypes = useMemo(() => serviceTypesFrom(items), [items]);

  const lastUpdated = new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const handleRefresh = () => {
    void fetch();
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-surface px-3 py-2 shadow-[0_4px_16px_-4px_rgba(15,23,42,0.07),0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 pl-1.5 text-xs text-(--text-secondary) sm:text-sm">
            <Clock3 size={15} />
            Last Updated
            <span className="font-medium text-(--text-primary)">
              {lastUpdated}
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            leftIcon={<RefreshCw size={14} />}
            className="rounded-full"
          >
            Refresh
          </Button>
          {hasCustomLayout && (
            <Button
              variant="ghost"
              size="sm"
              onClick={resetLayout}
              leftIcon={<RotateCcw size={14} />}
              className="rounded-full"
            >
              Reset Layout
            </Button>
          )}
        </div>

        {/* Full-circle Liquid Flow Dashboard Switcher */}
        <div
          role="tablist"
          aria-label="Dashboard view"
          className="inline-flex items-center gap-1 rounded-full bg-(--surface-secondary)/85 p-1"
        >
          {MODES.map((m) => {
            const Icon = m.icon;
            const active = mode === m.value;
            return (
              <button
                key={m.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(m.value)}
                className={cn(
                  'relative inline-flex min-w-[116px] cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium transition-colors duration-200 sm:text-sm',
                  active
                    ? 'font-semibold text-white'
                    : 'text-(--text-secondary) hover:text-(--text-primary)'
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`dashboard-mode-pill-${switcherPillId}`}
                    transition={{
                      type: 'spring',
                      stiffness: 220,
                      damping: 26,
                      mass: 0.9,
                    }}
                    className="absolute inset-0 rounded-full bg-primary shadow-sm"
                    aria-hidden
                  />
                )}
                <Icon size={15} className="relative z-10 shrink-0" />
                <span className="relative z-10">{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row-reverse lg:items-start">
        {filtersOpen ? (
          <DashboardFilterBar
            filters={filters}
            onChange={setFilters}
            onCollapse={() => setFiltersOpen(false)}
            regions={regions}
            serviceTypes={serviceTypes}
            workOrders={items}
          />
        ) : (
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="relative inline-flex items-center gap-2 self-start rounded-2xl border-0 bg-(--surface-secondary) px-3 py-3 text-sm font-medium text-(--text-secondary) shadow-md transition-all hover:bg-(--surface-hover) hover:text-primary lg:flex-col lg:gap-3 lg:px-3 lg:py-5"
          >
            <SlidersHorizontal
              size={16}
              className={isFiltering(filters) ? 'text-primary' : ''}
            />
            <span className="lg:[writing-mode:vertical-rl]">Filters</span>
            {isFiltering(filters) && (
              <span className="absolute -right-1 -top-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white shadow-sm">
                {filters.statuses.length +
                  filters.priorities.length +
                  filters.regions.length +
                  (filters.serviceTypes?.length ?? 0) +
                  (filters.search ? 1 : 0) +
                  (filters.range !== defaultDashboardFilters.range ? 1 : 0)}
              </span>
            )}
          </button>
        )}

        <div className="min-w-0 flex-1 space-y-3">
          {mode === 'overview' ? (
            <DashboardOverview filters={filters} metrics={metrics} />
          ) : (
            <>
              <div data-widget="Key Metrics">
                <AnalyticsKpisWidget filters={filters} />
              </div>

              <div className="grid grid-cols-12 gap-3">
                <ResizableTile id="sla-gauge">
                  <SlaGaugeWidget filters={filters} />
                </ResizableTile>
                <ResizableTile id="revenue">
                  <RevenueWidget filters={filters} />
                </ResizableTile>
                <ResizableTile id="service-types">
                  <ServiceTypeWidget filters={filters} />
                </ResizableTile>
                <ResizableTile id="sla-trend">
                  <SlaTrendWidget filters={filters} />
                </ResizableTile>
                <ResizableTile id="technician-performance">
                  <TechnicianPerformanceWidget filters={filters} />
                </ResizableTile>
                <ResizableTile id="regional-breakdown">
                  <RegionalBreakdownWidget filters={filters} />
                </ResizableTile>
                <ResizableTile id="region-status">
                  <RegionStatusWidget filters={filters} />
                </ResizableTile>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
