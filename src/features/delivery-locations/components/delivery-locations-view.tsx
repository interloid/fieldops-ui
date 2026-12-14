'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  LayoutGrid,
  MapPin,
  Navigation,
  Pencil,
  Phone,
  Plus,
  Table2,
  Trash2,
  User,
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
import { toast } from '@/components/ui/toast';
import { ViewToggle } from '@/components/ui/view-toggle';
import { CustomerLink } from '@/features/customers/components/customer-link';
import { findCustomerByName } from '@/features/customers/data/customers';
import { useMounted } from '@/hooks/use-mounted';
import { useAuthStore } from '@/store/auth-store';
import { useCustomersStore } from '@/store/customers-store';
import { EditDeliveryLocationDrawer } from './edit-delivery-location-drawer';

export type DeliveryLocationRow = {
  id: string;
  name: string;
  contactName: string;
  contactPhone: string;
  instructions: string;
  siteId: string;
  siteName: string;
  siteAddress: string;
  city: string;
  customerId: string;
  customerName: string;
};

export function DeliveryLocationsView() {
  const mounted = useMounted();
  const customers = useCustomersStore((s) => s.items);
  const hydrated = useCustomersStore((s) => s.hydrated);
  const fetch = useCustomersStore((s) => s.fetch);
  const removeDeliveryPoint = useCustomersStore((s) => s.removeDeliveryPoint);

  const user = useAuthStore((s) => s.user);
  const role = useAuthStore((s) => s.role);

  // Platform admins / staff see all delivery points across all customers,
  // while customer tenants only see their own organization's points.
  const isCustomerTenant =
    role === 'customer' ||
    user?.orgType === 'customer' ||
    Boolean(user?.customerName && user.orgType !== 'platform');

  const isPlatformAdmin =
    user?.orgType === 'platform' || (role === 'admin' && !user?.orgType);
  const canManageLocations = isPlatformAdmin || Boolean(user?.isOrgAdmin);

  const [selectedCustomerFilter, setSelectedCustomerFilter] =
    useState<string>('all');
  const [layout, setLayout] = useState<'table' | 'cards'>('table');
  const [cardSearch, setCardSearch] = useState('');

  useEffect(() => {
    if (!hydrated) void fetch();
  }, [hydrated, fetch]);

  // Scoped customer records based on role and active selector
  const scopedCustomers = useMemo(() => {
    if (isCustomerTenant) {
      const myCustomerName = user?.customerName || user?.organizationName || '';
      const found = findCustomerByName(customers, myCustomerName);
      return found ? [found] : [];
    }
    if (selectedCustomerFilter !== 'all') {
      return customers.filter((c) => c.id === selectedCustomerFilter);
    }
    return customers;
  }, [customers, isCustomerTenant, user, selectedCustomerFilter]);

  // Flatten into clean single-row delivery point records
  const deliveryRows = useMemo<DeliveryLocationRow[]>(() => {
    const rows: DeliveryLocationRow[] = [];
    for (const c of scopedCustomers) {
      for (const loc of c.locations ?? []) {
        for (const dp of loc.deliveryPoints ?? []) {
          rows.push({
            id: dp.id,
            name: dp.name,
            contactName: dp.contactName ?? '',
            contactPhone: dp.contactPhone ?? '',
            instructions: dp.instructions ?? '',
            siteId: loc.id,
            siteName: loc.name,
            siteAddress: loc.address,
            city: loc.city,
            customerId: c.id,
            customerName: c.name,
          });
        }
      }
    }
    return rows;
  }, [scopedCustomers]);

  // KPI Metrics
  const totalDeliveryPoints = deliveryRows.length;
  const totalSites = useMemo(
    () => new Set(deliveryRows.map((r) => r.siteId)).size,
    [deliveryRows]
  );
  const totalCustomers = useMemo(
    () => new Set(deliveryRows.map((r) => r.customerId)).size,
    [deliveryRows]
  );
  const withContacts = useMemo(
    () => deliveryRows.filter((r) => r.contactName || r.contactPhone).length,
    [deliveryRows]
  );

  // Filtered rows for Cards view
  const filteredCardRows = useMemo(() => {
    const q = cardSearch.trim().toLowerCase();
    if (!q) return deliveryRows;
    return deliveryRows.filter((r) =>
      [
        r.name,
        r.customerName,
        r.siteName,
        r.city,
        r.siteAddress,
        r.contactName,
        r.contactPhone,
        r.instructions,
      ].some((v) => v.toLowerCase().includes(q))
    );
  }, [deliveryRows, cardSearch]);

  // Table Columns with database field names
  const columns = useMemo<ColumnDef<DeliveryLocationRow>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'name',
        meta: { filterVariant: 'text', filterLabel: 'Delivery Point' },
        cell: ({ row }) => (
          <div className="flex items-center gap-2 min-w-0">
            <Navigation size={14} className="shrink-0 text-primary" />
            <span className="truncate font-medium text-(--text-primary)">
              {row.original.name}
            </span>
          </div>
        ),
      },
      ...(!isCustomerTenant
        ? [
            {
              accessorKey: 'customerName',
              header: 'customer',
              meta: { filterVariant: 'text', filterLabel: 'Customer' },
              cell: ({ row }: { row: { original: DeliveryLocationRow } }) => (
                <CustomerLink name={row.original.customerName} />
              ),
            } as ColumnDef<DeliveryLocationRow>,
          ]
        : []),
      {
        accessorKey: 'siteName',
        header: 'site_name',
        meta: { filterVariant: 'text', filterLabel: 'Site' },
        cell: ({ row }) => (
          <span className="truncate text-(--text-secondary)">
            {row.original.siteName}
          </span>
        ),
      },
      {
        accessorKey: 'city',
        header: 'city',
        meta: { filterVariant: 'text', filterLabel: 'City' },
        cell: ({ row }) => (
          <span className="text-(--text-secondary)">{row.original.city}</span>
        ),
      },
      {
        accessorKey: 'contactName',
        header: 'contact_name',
        meta: { filterVariant: 'text', filterLabel: 'Contact' },
        cell: ({ row }) =>
          row.original.contactName ? (
            <span className="truncate text-(--text-primary)">
              {row.original.contactName}
            </span>
          ) : (
            <span className="text-(--text-muted)">—</span>
          ),
      },
      {
        accessorKey: 'contactPhone',
        header: 'contact_phone',
        cell: ({ row }) =>
          row.original.contactPhone ? (
            <span className="font-mono text-xs text-(--text-secondary)">
              {row.original.contactPhone}
            </span>
          ) : (
            <span className="text-(--text-muted)">—</span>
          ),
      },
      {
        accessorKey: 'instructions',
        header: 'instructions',
        cell: ({ row }) =>
          row.original.instructions ? (
            <span
              className="block max-w-xs truncate text-xs text-(--text-secondary)"
              title={row.original.instructions}
            >
              {row.original.instructions}
            </span>
          ) : (
            <span className="text-(--text-muted)">—</span>
          ),
      },
      {
        id: 'actions',
        header: '',
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-1">
            <EditDeliveryLocationDrawer
              customerId={row.original.customerId}
              locationId={row.original.siteId}
              locationName={row.original.siteName}
              customerName={row.original.customerName}
              deliveryPoint={{
                id: row.original.id,
                name: row.original.name,
                contactName: row.original.contactName,
                contactPhone: row.original.contactPhone,
                instructions: row.original.instructions,
              }}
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
              title={`Delete delivery point "${row.original.name}"?`}
              description="This delivery point will be permanently removed."
              confirmLabel="Delete"
              onConfirm={async () => {
                try {
                  await removeDeliveryPoint(
                    row.original.customerId,
                    row.original.siteId,
                    row.original.id
                  );
                  toast.success(
                    `Delivery point "${row.original.name}" deleted`
                  );
                } catch {
                  toast.error('Failed to delete delivery point');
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
    [isCustomerTenant, removeDeliveryPoint]
  );

  const layoutToggle = (
    <ViewToggle
      value={layout}
      onChange={setLayout}
      options={[
        { value: 'table', label: 'Table', icon: Table2 },
        { value: 'cards', label: 'Cards', icon: LayoutGrid },
      ]}
    />
  );

  const newButton = canManageLocations ? (
    <EditDeliveryLocationDrawer
      trigger={
        <Button size="sm" leftIcon={<Plus size={15} />}>
          New Delivery Point
        </Button>
      }
    />
  ) : null;

  const customerSelector = !isCustomerTenant && (
    <select
      value={selectedCustomerFilter}
      onChange={(e) => setSelectedCustomerFilter(e.target.value)}
      aria-label="Filter by organization"
      className="h-8.5 rounded-lg border border-(--border) bg-surface px-2.5 text-xs text-(--text-primary) outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-(--primary-soft)"
    >
      <option value="all">All Organizations ({customers.length})</option>
      {customers.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name} ({c.locations?.length ?? 0} sites)
        </option>
      ))}
    </select>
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
          title="Delivery Points"
          value={String(totalDeliveryPoints)}
          icon={Navigation}
        />
        <StatCard
          title="Customer Sites"
          value={String(totalSites)}
          icon={MapPin}
        />
        {!isCustomerTenant && (
          <StatCard
            title="Organizations"
            value={String(totalCustomers)}
            icon={Building2}
          />
        )}
        <StatCard
          title="Direct Contacts"
          value={String(withContacts)}
          icon={Phone}
        />
      </div>

      {/* Content view */}
      {layout === 'table' ? (
        <DataTable
          columns={columns}
          data={deliveryRows}
          loading={!hydrated}
          searchPlaceholder="Search delivery points, sites, contacts..."
          recordLabel="delivery point"
          getRowId={(dp) => dp.id}
          actions={
            <div className="flex items-center gap-2">
              {newButton}
              {customerSelector}
            </div>
          }
          toolbarEnd={layoutToggle}
          exportFileName="delivery-locations.csv"
          exportColumns={[
            { key: 'name', label: 'name' },
            { key: 'customerName', label: 'customer' },
            { key: 'siteName', label: 'site_name' },
            { key: 'siteAddress', label: 'address' },
            { key: 'city', label: 'city' },
            { key: 'contactName', label: 'contact_name' },
            { key: 'contactPhone', label: 'contact_phone' },
            { key: 'instructions', label: 'instructions' },
          ]}
          emptyMessage="No delivery locations found."
        />
      ) : (
        <div className="space-y-4">
          {/* Cards view toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-(--border) bg-surface px-3 py-2.5 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              {newButton}
              {customerSelector}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="group relative flex h-8.5 w-full items-center rounded-lg border border-(--border) bg-surface px-2.5 shadow-xs sm:w-64 transition-all duration-150 focus-within:border-primary focus-within:ring-2 focus-within:ring-(--primary-soft)">
                <input
                  value={cardSearch}
                  onChange={(e) => setCardSearch(e.target.value)}
                  placeholder="Search delivery points..."
                  className="h-full w-full bg-transparent text-xs sm:text-sm text-(--text-primary) outline-none placeholder:text-(--text-muted)"
                />
              </div>
              {layoutToggle}
            </div>
          </div>

          {filteredCardRows.length === 0 ? (
            <Card>
              <div className="py-12 text-center text-sm text-(--text-secondary)">
                No delivery locations match your criteria.
              </div>
            </Card>
          ) : (
            <div style={autoGridStyle(300)}>
              {filteredCardRows.map((dp) => (
                <Card
                  key={dp.id}
                  className="flex flex-col justify-between gap-3 p-4 border border-(--border-subtle) hover:border-(--border) transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                          <Navigation size={14} />
                        </span>
                        <div className="min-w-0">
                          <h4 className="font-semibold text-sm text-(--text-primary) truncate">
                            {dp.name}
                          </h4>
                          <p className="text-xs text-(--text-secondary) truncate">
                            {dp.siteName}
                          </p>
                        </div>
                      </div>
                      <Badge variant="neutral" className="shrink-0 text-[11px]">
                        {dp.city}
                      </Badge>
                    </div>

                    <div className="space-y-1.5 text-xs text-(--text-secondary) border-t border-(--border-subtle) pt-2">
                      {!isCustomerTenant && (
                        <div className="flex items-center gap-1.5">
                          <Building2
                            size={13}
                            className="shrink-0 text-(--text-muted)"
                          />
                          <span className="truncate">
                            <CustomerLink name={dp.customerName} />
                          </span>
                        </div>
                      )}

                      <div className="flex items-center gap-1.5">
                        <MapPin
                          size={13}
                          className="shrink-0 text-(--text-muted)"
                        />
                        <span className="truncate">{dp.siteAddress}</span>
                      </div>

                      {(dp.contactName || dp.contactPhone) && (
                        <div className="flex items-center gap-1.5">
                          <User
                            size={13}
                            className="shrink-0 text-(--text-muted)"
                          />
                          <span className="truncate text-(--text-primary) font-medium">
                            {dp.contactName || 'Staff'}
                          </span>
                          {dp.contactPhone && (
                            <span className="text-(--text-muted) font-mono">
                              · {dp.contactPhone}
                            </span>
                          )}
                        </div>
                      )}

                      {dp.instructions && (
                        <p className="rounded-md bg-(--surface-muted) p-2 text-[11px] text-(--text-secondary) italic">
                          &ldquo;{dp.instructions}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 border-t border-(--border-subtle) pt-2.5">
                    <EditDeliveryLocationDrawer
                      customerId={dp.customerId}
                      locationId={dp.siteId}
                      locationName={dp.siteName}
                      customerName={dp.customerName}
                      deliveryPoint={{
                        id: dp.id,
                        name: dp.name,
                        contactName: dp.contactName,
                        contactPhone: dp.contactPhone,
                        instructions: dp.instructions,
                      }}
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
                      title={`Delete delivery point "${dp.name}"?`}
                      description="This delivery point will be permanently removed."
                      confirmLabel="Delete"
                      onConfirm={async () => {
                        try {
                          await removeDeliveryPoint(
                            dp.customerId,
                            dp.siteId,
                            dp.id
                          );
                          toast.success(`Delivery point "${dp.name}" deleted`);
                        } catch {
                          toast.error('Failed to delete delivery point');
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
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
