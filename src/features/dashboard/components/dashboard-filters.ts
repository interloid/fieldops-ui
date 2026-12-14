import {
  type ServiceType,
  type WorkOrder,
  type WorkOrderPriority,
  type WorkOrderStatus,
} from '@/features/work-orders/data/work-orders';

/** Time windows the dashboard can scope its data to. */
export const DASHBOARD_RANGES = [
  { value: '7d', label: 'Last 7 days', days: 7 },
  { value: '30d', label: 'Last 30 days', days: 30 },
  { value: '90d', label: 'Last quarter', days: 90 },
  { value: 'all', label: 'All time', days: Infinity },
] as const;

export type DashboardRange = (typeof DASHBOARD_RANGES)[number]['value'];

export type DashboardFilters = {
  search: string;
  range: DashboardRange;
  statuses: WorkOrderStatus[];
  priorities: WorkOrderPriority[];
  regions: string[];
  serviceTypes?: ServiceType[];
};

export const defaultDashboardFilters: DashboardFilters = {
  search: '',
  range: 'all',
  statuses: [],
  priorities: [],
  regions: [],
  serviceTypes: [],
};

/** Derive a coarse "region" label from a work order's location string. */
export function regionOf(order: WorkOrder): string | null {
  const loc = order.location?.trim();
  if (!loc) return null;
  // Use the last comma-separated segment (state/metro) when present.
  const parts = loc
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  return parts.length > 1 ? parts[parts.length - 1] : loc;
}

/** Distinct regions present across the given work orders, sorted. */
export function regionsFrom(orders: WorkOrder[]): string[] {
  const set = new Set<string>();
  for (const order of orders) {
    const region = regionOf(order);
    if (region) set.add(region);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

/** Distinct service types present across the given work orders, sorted. */
export function serviceTypesFrom(orders: WorkOrder[]): ServiceType[] {
  const set = new Set<ServiceType>();
  for (const order of orders) {
    if (order.serviceType) set.add(order.serviceType);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

function rangeDays(range: DashboardRange): number {
  return DASHBOARD_RANGES.find((r) => r.value === range)?.days ?? Infinity;
}

/** True when a work order passes every active filter. */
export function matchesFilters(
  order: WorkOrder,
  filters: DashboardFilters
): boolean {
  const q = filters.search.trim().toLowerCase();
  if (q) {
    const haystack =
      `${order.workOrderNo || order.id} ${order.id} ${order.customer} ${order.technician} ${order.serviceType ?? ''}`.toLowerCase();
    if (!haystack.includes(q)) return false;
  }

  if (filters.statuses.length && !filters.statuses.includes(order.status)) {
    return false;
  }

  if (
    filters.priorities.length &&
    !filters.priorities.includes(order.priority)
  ) {
    return false;
  }

  if (filters.regions.length) {
    const region = regionOf(order);
    if (!region || !filters.regions.includes(region)) return false;
  }

  if (filters.serviceTypes && filters.serviceTypes.length > 0) {
    if (
      !order.serviceType ||
      !filters.serviceTypes.includes(order.serviceType)
    ) {
      return false;
    }
  }

  const days = rangeDays(filters.range);
  if (Number.isFinite(days)) {
    const stamp = order.createdAt ?? order.due;
    if (stamp) {
      const when = new Date(stamp).getTime();
      if (!Number.isNaN(when)) {
        const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
        if (when < cutoff) return false;
      }
    }
  }

  return true;
}

/** Whether any filter is narrowing the data (used to show a reset affordance). */
export function isFiltering(filters: DashboardFilters): boolean {
  return (
    filters.search.trim() !== '' ||
    filters.statuses.length > 0 ||
    filters.priorities.length > 0 ||
    filters.regions.length > 0 ||
    (filters.serviceTypes !== undefined && filters.serviceTypes.length > 0) ||
    filters.range !== defaultDashboardFilters.range
  );
}
