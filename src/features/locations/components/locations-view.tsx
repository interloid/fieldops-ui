'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  LayoutGrid,
  MapPin,
  Navigation,
  Pencil,
  Plus,
  Table2,
  Trash2,
  Warehouse,
} from 'lucide-react';
import type { ColumnDef } from '@tanstack/react-table';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { DataTable } from '@/components/ui/data-table';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/ui/stat-card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from '@/components/ui/toast';
import { ViewToggle } from '@/components/ui/view-toggle';
import { CustomerLink } from '@/features/customers/components/customer-link';
import { findCustomerByName } from '@/features/customers/data/customers';
import { buildSiteGeoIndex } from '@/features/work-orders/lib/work-order-location';
import { useMounted } from '@/hooks/use-mounted';
import {
  locationsService,
  type OrgLocation,
} from '@/services/locations.service';
import { useAuthStore } from '@/store/auth-store';
import { useCustomersStore } from '@/store/customers-store';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import { EditDeliveryLocationDrawer } from '@/features/delivery-locations/components/edit-delivery-location-drawer';
import { EditLocationDrawer } from './edit-location-drawer';

const TYPE_LABEL: Record<string, string> = {
  hq: 'Headquarters',
  warehouse: 'Warehouse',
  customer_site: 'Customer Site',
};

export type LocationItem = {
  id: string;
  name: string;
  type: 'hq' | 'warehouse' | 'customer_site';
  typeLabel: string;
  customerId?: string;
  customerName?: string;
  address: string;
  city: string;
  deliveryPoints: {
    id: string;
    name: string;
    contactName?: string | null;
    contactPhone?: string | null;
    instructions?: string | null;
  }[];
  lat?: number;
  lng?: number;
};

export function LocationsView() {
  const mounted = useMounted();
  const customers = useCustomersStore((s) => s.items);
  const hydrated = useCustomersStore((s) => s.hydrated);
  const fetchCustomers = useCustomersStore((s) => s.fetch);
  const removeCustomerLocation = useCustomersStore((s) => s.removeLocation);
  const workOrders = useWorkOrdersStore((s) => s.items);

  const user = useAuthStore((s) => s.user);
  const role = useAuthStore((s) => s.role);

  const isCustomerTenant =
    role === 'customer' ||
    user?.orgType === 'customer' ||
    Boolean(user?.customerName && user.orgType !== 'platform');

  const isPlatformAdmin =
    user?.orgType === 'platform' || (role === 'admin' && !user?.orgType);
  const canManageLocations = isPlatformAdmin || Boolean(user?.isOrgAdmin);

  const [facilities, setFacilities] = useState<OrgLocation[]>([]);
  const [facilitiesLoading, setFacilitiesLoading] = useState(true);

  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [view, setView] = useState<'table' | 'cards'>('table');
  const [cardSearch, setCardSearch] = useState('');

  const refreshFacilities = () => {
    locationsService
      .list()
      .then((all) =>
        setFacilities(all.filter((l) => l.type !== 'customer_site'))
      )
      .catch(() => setFacilities([]))
      .finally(() => setFacilitiesLoading(false));
  };

  useEffect(() => {
    if (!hydrated) void fetchCustomers();
    refreshFacilities();
  }, [hydrated, fetchCustomers]);

  // Scoped customer sites based on role and filter
  const scopedCustomers = useMemo(() => {
    if (isCustomerTenant) {
      const myName = user?.customerName || user?.organizationName || '';
      const found = findCustomerByName(customers, myName);
      return found ? [found] : [];
    }
    if (selectedFilter === 'facilities_only') return [];
    if (selectedFilter !== 'all') {
      return customers.filter((c) => c.id === selectedFilter);
    }
    return customers;
  }, [customers, isCustomerTenant, user, selectedFilter]);

  // Build unified items list
  const locationItems = useMemo<LocationItem[]>(() => {
    const geo = buildSiteGeoIndex(workOrders);
    const list: LocationItem[] = [];

    // Include facilities if not a customer tenant and not filtering to a specific customer
    if (
      !isCustomerTenant &&
      (selectedFilter === 'all' || selectedFilter === 'facilities_only')
    ) {
      for (const f of facilities) {
        list.push({
          id: f.id,
          name: f.name,
          type: (f.type as 'hq' | 'warehouse') || 'warehouse',
          typeLabel: TYPE_LABEL[f.type] ?? f.type,
          address: f.address ?? '',
          city: f.city ?? '',
          deliveryPoints: [],
          lat: f.lat,
          lng: f.lng,
        });
      }
    }

    // Include customer sites
    for (const c of scopedCustomers) {
      for (const loc of c.locations ?? []) {
        const coords = geo.bySite(loc.name, loc.city);
        list.push({
          id: loc.id,
          name: loc.name,
          type: 'customer_site',
          typeLabel: 'Customer Site',
          customerId: c.id,
          customerName: c.name,
          address: loc.address ?? '',
          city: loc.city ?? '',
          deliveryPoints: loc.deliveryPoints ?? [],
          lat: coords?.lat,
          lng: coords?.lng,
        });
      }
    }

    return list;
  }, [
    facilities,
    scopedCustomers,
    workOrders,
    isCustomerTenant,
    selectedFilter,
  ]);

  // KPI Metrics
  const totalLocations = locationItems.length;
  const totalFacilities = locationItems.filter(
    (l) => l.type !== 'customer_site'
  ).length;
  const totalSites = locationItems.filter(
    (l) => l.type === 'customer_site'
  ).length;
  const totalDeliveryPoints = locationItems.reduce(
    (sum, l) => sum + l.deliveryPoints.length,
    0
  );

  // Cards view filtering
  const filteredCardItems = useMemo(() => {
    const q = cardSearch.trim().toLowerCase();
    if (!q) return locationItems;
    return locationItems.filter((item) =>
      [item.name, item.customerName, item.address, item.city, item.typeLabel]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [locationItems, cardSearch]);

  // Table column definitions with database field names
  const columns = useMemo<ColumnDef<LocationItem>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'name',
        meta: { filterVariant: 'text', filterLabel: 'Name' },
        cell: ({ row }) => {
          const isFacility = row.original.type !== 'customer_site';
          return (
            <div className="flex items-center gap-2 min-w-0">
              {isFacility ? (
                <Building2 size={15} className="shrink-0 text-primary" />
              ) : (
                <MapPin
                  size={15}
                  className="shrink-0 text-sky-600 dark:text-sky-400"
                />
              )}
              <span className="truncate font-medium text-(--text-primary)">
                {row.original.name}
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: 'type',
        header: 'type',
        meta: { filterVariant: 'enum', filterLabel: 'Type' },
        cell: ({ row }) => (
          <Badge
            variant={
              row.original.type === 'customer_site' ? 'neutral' : 'primary'
            }
          >
            {row.original.typeLabel}
          </Badge>
        ),
      },
      ...(!isCustomerTenant
        ? [
            {
              accessorKey: 'customerName',
              header: 'customer',
              meta: { filterVariant: 'text', filterLabel: 'Customer' },
              cell: ({ row }: { row: { original: LocationItem } }) =>
                row.original.customerName ? (
                  <CustomerLink name={row.original.customerName} />
                ) : (
                  <span className="text-(--text-muted)">—</span>
                ),
            } as ColumnDef<LocationItem>,
          ]
        : []),
      {
        accessorKey: 'address',
        header: 'address',
        meta: { filterVariant: 'text', filterLabel: 'Address' },
        cell: ({ row }) => (
          <span className="truncate text-(--text-secondary)">
            {row.original.address || '—'}
          </span>
        ),
      },
      {
        accessorKey: 'city',
        header: 'city',
        meta: { filterVariant: 'text', filterLabel: 'City' },
        cell: ({ row }) => (
          <span className="text-(--text-secondary)">
            {row.original.city || '—'}
          </span>
        ),
      },
      {
        accessorKey: 'deliveryPoints',
        header: 'delivery_points',
        cell: ({ row }) => {
          const count = row.original.deliveryPoints.length;
          return (
            <div className="flex items-center gap-1.5 text-xs text-(--text-secondary)">
              <Navigation size={13} className="shrink-0 text-primary" />
              <span>
                {count} point{count === 1 ? '' : 's'}
              </span>
            </div>
          );
        },
      },
      {
        id: 'actions',
        header: '',
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-1">
            {row.original.customerId && (
              <EditDeliveryLocationDrawer
                customerId={row.original.customerId}
                locationId={row.original.id}
                locationName={row.original.name}
                trigger={
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Add delivery point to ${row.original.name}`}
                    title="Add delivery point"
                    className="text-(--text-secondary) hover:text-primary"
                  >
                    <Plus size={13} />
                  </Button>
                }
              />
            )}
            <EditLocationDrawer
              location={{
                id: row.original.id,
                name: row.original.name,
                address: row.original.address,
                city: row.original.city,
                customerId: row.original.customerId,
                customerName: row.original.customerName,
                type: row.original.type,
              }}
              onSuccess={refreshFacilities}
              trigger={
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label={`Edit ${row.original.name}`}
                >
                  <Pencil size={13} />
                </Button>
              }
            />
            <ConfirmDialog
              title={`Delete "${row.original.name}"?`}
              description="This location and its delivery points will be permanently removed."
              confirmLabel="Delete"
              onConfirm={async () => {
                try {
                  if (row.original.customerId) {
                    await removeCustomerLocation(
                      row.original.customerId,
                      row.original.id
                    );
                  } else {
                    await locationsService.delete(row.original.id);
                    refreshFacilities();
                  }
                  toast.success(`Location "${row.original.name}" deleted`);
                } catch {
                  toast.error('Failed to delete location');
                }
              }}
              trigger={
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label={`Delete ${row.original.name}`}
                  className="text-(--text-secondary) hover:text-danger"
                >
                  <Trash2 size={13} />
                </Button>
              }
            />
          </div>
        ),
      },
    ],
    [isCustomerTenant, removeCustomerLocation]
  );

  const layoutToggle = (
    <ViewToggle
      value={view}
      onChange={setView}
      options={[
        { value: 'table', label: 'Table', icon: Table2 },
        { value: 'cards', label: 'Cards', icon: LayoutGrid },
      ]}
    />
  );

  const newButton = canManageLocations ? (
    <EditLocationDrawer
      onSuccess={refreshFacilities}
      trigger={
        <Button size="sm" leftIcon={<Plus size={15} />}>
          New Location
        </Button>
      }
    />
  ) : null;

  const organizationSelector = !isCustomerTenant && (
    <Select value={selectedFilter} onValueChange={setSelectedFilter}>
      <SelectTrigger className="h-8.5 w-auto min-w-[210px] rounded-lg text-xs">
        <SelectValue placeholder="Filter by organization" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">
          All Locations ({customers.length} orgs + facilities)
        </SelectItem>
        <SelectItem value="facilities_only">
          Org Facilities Only ({facilities.length})
        </SelectItem>
        {customers.map((c) => (
          <SelectItem key={c.id} value={c.id}>
            {c.name} ({c.locations?.length ?? 0} sites)
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  if (!mounted) {
    return (
      <div style={autoGridStyle(300)}>
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <Skeleton className="h-32 w-full" />
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* KPI StatCards */}
      <div style={autoGridStyle(220)}>
        <StatCard
          title="Total Locations"
          value={String(totalLocations)}
          icon={MapPin}
          showChart={false}
        />
        {!isCustomerTenant && (
          <StatCard
            title="Org Facilities"
            value={String(totalFacilities)}
            icon={Warehouse}
            showChart={false}
          />
        )}
        <StatCard
          title="Customer Sites"
          value={String(totalSites)}
          icon={Building2}
          showChart={false}
        />
        <StatCard
          title="Delivery Points"
          value={String(totalDeliveryPoints)}
          icon={Navigation}
          showChart={false}
        />
      </div>

      {/* View Switcher content */}
      {view === 'table' ? (
        <DataTable
          columns={columns}
          data={locationItems}
          loading={!hydrated || facilitiesLoading}
          searchPlaceholder="Search locations, address, city, customer..."
          recordLabel="location"
          getRowId={(l) => l.id}
          actions={
            <div className="flex items-center gap-2">
              {newButton}
              {organizationSelector}
            </div>
          }
          toolbarEnd={layoutToggle}
          exportFileName="locations.csv"
          exportColumns={[
            { key: 'name', label: 'name' },
            { key: 'typeLabel', label: 'type' },
            { key: 'customerName', label: 'customer' },
            { key: 'address', label: 'address' },
            { key: 'city', label: 'city' },
          ]}
          emptyMessage="No locations found."
        />
      ) : (
        <div className="space-y-4">
          {/* Cards view toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-(--border) bg-surface px-3 py-2.5 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              {newButton}
              {organizationSelector}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="group relative flex h-8.5 w-full items-center rounded-lg border border-(--border) bg-surface px-2.5 shadow-xs sm:w-64 transition-all duration-150 focus-within:border-primary focus-within:ring-2 focus-within:ring-(--primary-soft)">
                <input
                  value={cardSearch}
                  onChange={(e) => setCardSearch(e.target.value)}
                  placeholder="Search locations..."
                  className="h-full w-full bg-transparent text-xs sm:text-sm text-(--text-primary) outline-none placeholder:text-(--text-muted)"
                />
              </div>
              {layoutToggle}
            </div>
          </div>

          {filteredCardItems.length === 0 ? (
            <Card>
              <div className="py-12 text-center text-sm text-(--text-secondary)">
                No locations match your criteria.
              </div>
            </Card>
          ) : (
            <div style={autoGridStyle(320)}>
              {filteredCardItems.map((item) => {
                const isFacility = item.type !== 'customer_site';
                return (
                  <Card
                    key={item.id}
                    className="flex flex-col justify-between gap-3 p-4 border border-(--border-subtle) hover:border-(--border) transition-colors"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                            {isFacility ? (
                              <Building2 size={16} />
                            ) : (
                              <MapPin size={16} />
                            )}
                          </span>
                          <div className="min-w-0">
                            <h4 className="font-semibold text-sm text-(--text-primary) truncate">
                              {item.name}
                            </h4>
                            <p className="text-xs text-(--text-secondary) truncate">
                              {item.address || item.city || 'No address set'}
                            </p>
                          </div>
                        </div>
                        <Badge
                          variant={isFacility ? 'primary' : 'neutral'}
                          className="shrink-0 text-[11px]"
                        >
                          {item.city || item.typeLabel}
                        </Badge>
                      </div>

                      <div className="space-y-1.5 text-xs text-(--text-secondary) border-t border-(--border-subtle) pt-2">
                        {!isCustomerTenant && item.customerName && (
                          <div className="flex items-center gap-1.5">
                            <Building2
                              size={13}
                              className="shrink-0 text-(--text-muted)"
                            />
                            <span className="truncate">
                              <CustomerLink name={item.customerName} />
                            </span>
                          </div>
                        )}

                        <div className="flex items-center gap-1.5">
                          <MapPin
                            size={13}
                            className="shrink-0 text-(--text-muted)"
                          />
                          <span className="truncate">
                            {[item.address, item.city]
                              .filter(Boolean)
                              .join(', ') || '—'}
                          </span>
                        </div>

                        <div className="pt-1">
                          <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-(--text-secondary)">
                            <span>
                              Delivery Points ({item.deliveryPoints.length})
                            </span>
                            {item.customerId && (
                              <EditDeliveryLocationDrawer
                                customerId={item.customerId}
                                locationId={item.id}
                                locationName={item.name}
                                customerName={item.customerName}
                                trigger={
                                  <button
                                    type="button"
                                    className="text-primary hover:underline flex items-center gap-1"
                                  >
                                    <Plus size={11} /> Add
                                  </button>
                                }
                              />
                            )}
                          </div>
                          {item.deliveryPoints.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {item.deliveryPoints.map((dp) => (
                                <span
                                  key={dp.id}
                                  className="inline-flex items-center gap-1 rounded-md bg-(--surface-muted) px-2 py-0.5 text-[11px] text-(--text-primary)"
                                >
                                  <Navigation
                                    size={10}
                                    className="text-primary"
                                  />
                                  {dp.name}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-[11px] text-(--text-muted) italic">
                              No delivery points configured
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-1.5 border-t border-(--border-subtle) pt-2.5">
                      <EditLocationDrawer
                        location={{
                          id: item.id,
                          name: item.name,
                          address: item.address,
                          city: item.city,
                          customerId: item.customerId,
                          customerName: item.customerName,
                          type: item.type,
                        }}
                        onSuccess={refreshFacilities}
                        trigger={
                          <Button
                            size="sm"
                            variant="ghost"
                            leftIcon={<Pencil size={12} />}
                          >
                            Edit
                          </Button>
                        }
                      />
                      <ConfirmDialog
                        title={`Delete location "${item.name}"?`}
                        description="This location and its delivery points will be permanently removed."
                        confirmLabel="Delete"
                        onConfirm={async () => {
                          try {
                            if (item.customerId) {
                              await removeCustomerLocation(
                                item.customerId,
                                item.id
                              );
                            } else {
                              await locationsService.delete(item.id);
                              refreshFacilities();
                            }
                            toast.success(`Location "${item.name}" deleted`);
                          } catch {
                            toast.error('Failed to delete location');
                          }
                        }}
                        trigger={
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-(--text-secondary) hover:text-danger"
                          >
                            <Trash2 size={12} />
                          </Button>
                        }
                      />
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
