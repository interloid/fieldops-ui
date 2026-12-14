'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Briefcase,
  Building2,
  Check,
  ChevronRight,
  Globe,
  LayoutGrid,
  List,
  MapPin,
  Network,
  Plus,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';

import { PageHeader } from '@/components/layout/page-header';
import { autoGridStyle } from '@/components/ui/auto-grid';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
import { FormField } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { OrgAvatar } from '@/components/ui/org-avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/ui/stat-card';
import { toast } from '@/components/ui/toast';
import { resolvePersona } from '@/config/navigation';
import { getCustomerLogo } from '@/features/customers/data/customers';
import { useMounted } from '@/hooks/use-mounted';
import { cn } from '@/lib/cn';
import { useAuthStore } from '@/store/auth-store';
import { useCustomersStore } from '@/store/customers-store';
import { useOperatorsStore } from '@/store/operators-store';
import { useOrgVerificationStore } from '@/store/org-verification-store';

import {
  type OrganizationDirectoryEntry,
  type OrganizationType,
  useOrganizationProfileStore,
} from '../store/organization-store';
import { SingleOrganizationWorkspace } from './single-organization-workspace';

const ORG_TYPE_META: Record<
  OrganizationType,
  {
    label: string;
    badgeVariant: BadgeVariant;
    icon: typeof Globe;
    accentClass: string;
  }
> = {
  platform: {
    label: 'Platform',
    badgeVariant: 'primary',
    icon: Globe,
    accentClass:
      'bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary',
  },
  operator: {
    label: 'Operator',
    badgeVariant: 'neutral',
    icon: Network,
    accentClass:
      'bg-[color-mix(in_srgb,var(--chart-open)_14%,transparent)] text-info',
  },
  customer: {
    label: 'Customer',
    badgeVariant: 'warning',
    icon: Building2,
    accentClass:
      'bg-[color-mix(in_srgb,var(--warning)_14%,transparent)] text-warning',
  },
};

const VERIFICATION_BADGE: Record<
  OrganizationDirectoryEntry['verificationStatus'],
  { label: string; variant: BadgeVariant }
> = {
  verified: { label: 'Verified', variant: 'success' },
  pending: { label: 'Pending', variant: 'warning' },
  rejected: { label: 'Rejected', variant: 'danger' },
};

function normalizeOrgType(raw?: string): OrganizationType {
  const t = raw?.toLowerCase();
  if (t === 'operator' || t === 'customer' || t === 'platform') return t;
  return 'customer';
}

export function OrganizationView() {
  const mounted = useMounted();
  const orgTabPillId = useId();
  const user = useAuthStore((s) => s.user);
  const role = useAuthStore((s) => s.role);

  const persona = resolvePersona(user?.orgType);
  const isPlatformAdmin = persona === 'platform' && role === 'admin';

  const platformProfile = useOrganizationProfileStore((s) => s.profile);
  const customOrganizations = useOrganizationProfileStore(
    (s) => s.customOrganizations
  );
  const addOrganization = useOrganizationProfileStore((s) => s.addOrganization);

  const orgVerifications = useOrgVerificationStore((s) => s.items);
  const verifHydrated = useOrgVerificationStore((s) => s.hydrated);
  const fetchVerifications = useOrgVerificationStore((s) => s.fetch);
  const setVerificationStatus = useOrgVerificationStore((s) => s.setStatus);

  const operators = useOperatorsStore((s) => s.items);
  const opHydrated = useOperatorsStore((s) => s.hydrated);
  const fetchOperators = useOperatorsStore((s) => s.fetch);

  const customers = useCustomersStore((s) => s.items);
  const custHydrated = useCustomersStore((s) => s.hydrated);
  const fetchCustomers = useCustomersStore((s) => s.fetch);

  const [typeFilter, setTypeFilter] = useState<'all' | OrganizationType>('all');
  const [statusFilter, setStatusFilter] = useState<
    'all' | OrganizationDirectoryEntry['verificationStatus']
  >('all');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [busyVerifyId, setBusyVerifyId] = useState<string | null>(null);

  const [newOrgForm, setNewOrgForm] = useState({
    name: '',
    type: 'operator' as OrganizationType,
    industry: 'Industrial HVAC & Facility Services',
    region: 'Mumbai',
    legalName: '',
    taxId: '',
  });

  // Hydrate organization lists for Platform Admin
  useEffect(() => {
    if (!isPlatformAdmin) return;
    if (!verifHydrated) void fetchVerifications();
    if (!opHydrated) void fetchOperators();
    if (!custHydrated) void fetchCustomers();
  }, [
    isPlatformAdmin,
    verifHydrated,
    fetchVerifications,
    opHydrated,
    fetchOperators,
    custHydrated,
    fetchCustomers,
  ]);

  const organizations = useMemo<OrganizationDirectoryEntry[]>(() => {
    const list: OrganizationDirectoryEntry[] = [];
    const seenNames = new Set<string>();

    const pushUnique = (entry: OrganizationDirectoryEntry) => {
      const key = `${entry.type}:${entry.name.trim().toLowerCase()}`;
      if (seenNames.has(key)) return;
      seenNames.add(key);
      list.push(entry);
    };

    // 1. Live reviewable orgs from /admin/organizations/review (includes platform, operators, customers)
    for (const org of orgVerifications) {
      const loc = org.locations?.[0];
      const orgType = normalizeOrgType(org.type);
      pushUnique({
        id: org.id,
        name: org.name,
        type: orgType,
        industry:
          org.industry?.trim() ||
          (orgType === 'operator'
            ? 'Field Service Operator'
            : orgType === 'platform'
              ? 'Platform Control Plane'
              : 'Commercial Client'),
        region:
          org.region?.trim() ||
          loc?.city?.trim() ||
          loc?.region?.trim() ||
          'Global',
        verificationStatus: org.verificationStatus,
        categories: org.categories,
        logoUrl:
          org.logoUrl ??
          (orgType === 'customer' ? getCustomerLogo(org.name) : undefined),
        createdAt: org.createdAt,
      });
    }

    // 2. Ensure the Platform Control Plane organization always appears cleanly
    pushUnique({
      id: 'org-platform',
      name: user?.organizationName || platformProfile.tradeName,
      type: 'platform',
      industry: platformProfile.industry,
      region: platformProfile.branches[0]?.city ?? 'HQ',
      verificationStatus: 'verified',
    });

    // 3. Custom organizations added by Platform Admin
    for (const custom of customOrganizations) {
      pushUnique(custom);
    }

    // 4. Operators not yet present in verification list
    for (const op of operators) {
      pushUnique({
        id: op.tenantOrganizationId ?? `op-${op.id}`,
        name: op.name,
        type: 'operator',
        industry:
          op.categories.length > 0
            ? op.categories.slice(0, 2).join(', ')
            : 'Service Operator',
        region: op.region?.trim() || 'Multi-region',
        verificationStatus: 'verified',
        categories: op.categories,
      });
    }

    // 5. Customers not yet present in verification list
    for (const cust of customers) {
      pushUnique({
        id: `cust-${cust.id}`,
        name: cust.name,
        type: 'customer',
        industry: cust.industry ?? 'Enterprise Client',
        region: cust.city?.trim() || 'National',
        verificationStatus: cust.status === 'Active' ? 'verified' : 'pending',
        logoUrl: cust.logoUrl ?? getCustomerLogo(cust.name),
      });
    }

    return list;
  }, [
    orgVerifications,
    user?.organizationName,
    platformProfile,
    customOrganizations,
    operators,
    customers,
  ]);

  const counts = useMemo(() => {
    let platform = 0;
    let operator = 0;
    let customer = 0;
    for (const o of organizations) {
      if (o.type === 'platform') platform += 1;
      else if (o.type === 'operator') operator += 1;
      else customer += 1;
    }
    return {
      all: organizations.length,
      platform,
      operator,
      customer,
    };
  }, [organizations]);

  const filteredOrgs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return organizations.filter((o) => {
      if (typeFilter !== 'all' && o.type !== typeFilter) return false;
      if (statusFilter !== 'all' && o.verificationStatus !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        o.name.toLowerCase().includes(q) ||
        o.type.toLowerCase().includes(q) ||
        o.industry.toLowerCase().includes(q) ||
        o.region.toLowerCase().includes(q)
      );
    });
  }, [organizations, typeFilter, statusFilter, search]);

  const selectedOrg = useMemo(
    () => organizations.find((o) => o.id === selectedOrgId) ?? null,
    [organizations, selectedOrgId]
  );

  const selectedCanVerify = useMemo(
    () =>
      Boolean(
        selectedOrg &&
        selectedOrg.type !== 'platform' &&
        orgVerifications.some((v) => v.id === selectedOrg.id)
      ),
    [selectedOrg, orgVerifications]
  );

  const handleVerifyDecision = async (
    org: OrganizationDirectoryEntry,
    decision: 'verified' | 'rejected'
  ) => {
    setBusyVerifyId(org.id);
    try {
      await setVerificationStatus(org.id, decision);
      toast.success(`${org.name} marked ${decision}`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to update status'
      );
    } finally {
      setBusyVerifyId(null);
    }
  };

  const handleCreateOrg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrgForm.name.trim()) return;
    const created = addOrganization(newOrgForm);
    toast.success(`${created.name} added`, {
      description: `Registered as ${ORG_TYPE_META[created.type].label} organization.`,
    });
    setNewOrgForm({
      name: '',
      type: 'operator',
      industry: 'Industrial HVAC & Facility Services',
      region: 'Mumbai',
      legalName: '',
      taxId: '',
    });
    setAddOpen(false);
    setSelectedOrgId(created.id);
  };

  if (!mounted) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-14 w-80 rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  // Tenant Admin (Operator / Customer) or non-admin sees only their own single organization
  if (!isPlatformAdmin) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Organization Profile"
          description="Manage corporate entity settings, branch locations, operating business hours, and brand assets."
        />
        <SingleOrganizationWorkspace
          orgId="current"
          orgName={user?.organizationName}
          orgType={normalizeOrgType(user?.orgType)}
          verificationStatus={user?.verificationStatus ?? undefined}
          isCurrentTenant
        />
      </div>
    );
  }

  // Platform Admin sees ALL organizations grouped & filterable by Organization Type
  return (
    <div className="space-y-6">
      <PageHeader
        title="Organizations"
        description="All platform, operator, and customer organizations across FieldOps."
      />

      {/* KPI Summary Row by Organization Type */}
      <div style={autoGridStyle(210)} className="grid gap-4">
        <StatCard
          title="Total Organizations"
          value={String(counts.all)}
          change="Active directory"
          icon={Briefcase}
          tone="primary"
          showChart={false}
        />
        <StatCard
          title="Platform Entities"
          value={String(counts.platform)}
          change="Control plane"
          icon={Globe}
          tone="primary"
          showChart={false}
        />
        <StatCard
          title="Service Operators"
          value={String(counts.operator)}
          change="Field workforce partners"
          icon={Network}
          tone="info"
          showChart={false}
        />
        <StatCard
          title="Client Customers"
          value={String(counts.customer)}
          change="Enterprise accounts"
          icon={Building2}
          tone="warning"
          showChart={false}
        />
      </div>

      {/* Filter Toolbar: Type of Organization Pills, Search, Status & View Toggle */}
      <Card className="space-y-3 rounded-2xl border border-(--border) bg-surface p-4 shadow-xs sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Organization Type Filter Tabs with liquid flow pill */}
          <div className="inline-flex flex-wrap items-center gap-1 rounded-full bg-(--surface-secondary)/70 p-1">
            {(
              [
                { id: 'all', label: 'All Types', count: counts.all },
                {
                  id: 'platform',
                  label: 'Platform',
                  count: counts.platform,
                },
                {
                  id: 'operator',
                  label: 'Operator',
                  count: counts.operator,
                },
                {
                  id: 'customer',
                  label: 'Customer',
                  count: counts.customer,
                },
              ] as const
            ).map((tab) => {
              const active = typeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTypeFilter(tab.id)}
                  className={cn(
                    'relative inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-200',
                    active
                      ? 'font-semibold text-white'
                      : 'text-(--text-secondary) hover:text-(--text-primary)'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`org-type-pill-${orgTabPillId}`}
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 32,
                        mass: 0.75,
                      }}
                      className="absolute inset-0 rounded-full bg-primary shadow-sm"
                      aria-hidden
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                  <span
                    className={cn(
                      'relative z-10 rounded-full px-1.5 py-0.2 text-[10px] tabular-nums',
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-surface text-(--text-muted)'
                    )}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Search + Status + Cards/Table Switch */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                size={14}
                className="absolute top-1/2 left-3 -translate-y-1/2 text-(--text-muted)"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search organizations..."
                className="h-9 w-56 rounded-xl border border-(--border-subtle) bg-(--surface-secondary)/60 pr-8 pl-8.5 text-xs text-(--text-primary) placeholder:text-(--text-secondary) focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-(--primary-soft)"
              />
              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearch('')}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-(--text-muted) hover:text-(--text-primary)"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <Select
              value={statusFilter}
              onValueChange={(v) =>
                setStatusFilter(
                  v as 'all' | OrganizationDirectoryEntry['verificationStatus']
                )
              }
            >
              <SelectTrigger className="h-9 w-36 border border-(--border-subtle) bg-surface px-3 text-xs shadow-none">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="verified">Verified</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>

            <div className="inline-flex rounded-xl border border-(--border-subtle) bg-(--surface-secondary) p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                title="Card grid view"
                className={cn(
                  'rounded-lg p-1.5 transition-colors',
                  viewMode === 'cards'
                    ? 'bg-surface text-primary shadow-2xs'
                    : 'text-(--text-secondary) hover:text-(--text-primary)'
                )}
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                title="Table list view"
                className={cn(
                  'rounded-lg p-1.5 transition-colors',
                  viewMode === 'table'
                    ? 'bg-surface text-primary shadow-2xs'
                    : 'text-(--text-secondary) hover:text-(--text-primary)'
                )}
              >
                <List size={15} />
              </button>
            </div>

            <Drawer open={addOpen} onOpenChange={setAddOpen}>
              <DrawerTrigger asChild>
                <Button size="sm" leftIcon={<Plus size={15} />}>
                  Create Organization
                </Button>
              </DrawerTrigger>
              <DrawerContent className="max-w-lg sm:max-w-lg">
                <DrawerHeader>
                  <DrawerTitle>Register Organization</DrawerTitle>
                  <DrawerDescription>
                    Add a new Platform, Operator, or Customer organization
                    entity.
                  </DrawerDescription>
                </DrawerHeader>
                <form
                  onSubmit={handleCreateOrg}
                  className="flex flex-1 flex-col overflow-hidden"
                >
                  <DrawerBody className="space-y-4">
                    <div className="form-fields space-y-4 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-5">
                      <FormField label="Organization Name" required>
                        <Input
                          required
                          placeholder="e.g. Apex HVAC Services"
                          value={newOrgForm.name}
                          onChange={(e) =>
                            setNewOrgForm({
                              ...newOrgForm,
                              name: e.target.value,
                            })
                          }
                        />
                      </FormField>

                      <FormField label="Organization Type" required>
                        <Select
                          value={newOrgForm.type}
                          onValueChange={(v) =>
                            setNewOrgForm({
                              ...newOrgForm,
                              type: v as OrganizationType,
                            })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="operator">
                              Operator (Service Provider)
                            </SelectItem>
                            <SelectItem value="customer">
                              Customer (Client Account)
                            </SelectItem>
                            <SelectItem value="platform">
                              Platform (Internal Entity)
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </FormField>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <FormField label="Industry">
                          <Input
                            value={newOrgForm.industry}
                            onChange={(e) =>
                              setNewOrgForm({
                                ...newOrgForm,
                                industry: e.target.value,
                              })
                            }
                          />
                        </FormField>
                        <FormField label="Primary Region / City">
                          <Input
                            value={newOrgForm.region}
                            onChange={(e) =>
                              setNewOrgForm({
                                ...newOrgForm,
                                region: e.target.value,
                              })
                            }
                          />
                        </FormField>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <FormField label="Legal Entity Name">
                          <Input
                            placeholder="Optional legal name"
                            value={newOrgForm.legalName}
                            onChange={(e) =>
                              setNewOrgForm({
                                ...newOrgForm,
                                legalName: e.target.value,
                              })
                            }
                          />
                        </FormField>
                        <FormField label="Tax ID / Registration">
                          <Input
                            placeholder="Optional tax ID"
                            value={newOrgForm.taxId}
                            onChange={(e) =>
                              setNewOrgForm({
                                ...newOrgForm,
                                taxId: e.target.value,
                              })
                            }
                          />
                        </FormField>
                      </div>
                    </div>
                  </DrawerBody>
                  <DrawerFooter className="flex-row items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setAddOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit">Create Organization</Button>
                  </DrawerFooter>
                </form>
              </DrawerContent>
            </Drawer>
          </div>
        </div>
      </Card>

      {/* Organizations Grid or Table */}
      {filteredOrgs.length === 0 ? (
        <Card className="rounded-2xl border border-dashed border-(--border) bg-(--surface-muted)/40 py-14 text-center">
          <p className="text-sm font-semibold text-(--text-primary)">
            No organizations match your filters
          </p>
          <p className="mt-1 text-xs text-(--text-secondary)">
            Adjust the organization type, status, or search term to view
            organizations.
          </p>
        </Card>
      ) : viewMode === 'cards' ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredOrgs.map((org) => {
            const typeMeta = ORG_TYPE_META[org.type];
            const TypeIcon = typeMeta.icon;
            const verif = VERIFICATION_BADGE[org.verificationStatus];

            return (
              <Card
                key={org.id}
                hover
                onClick={() => setSelectedOrgId(org.id)}
                className="group flex cursor-pointer flex-col justify-between gap-4 rounded-2xl border border-(--border) bg-surface p-5 transition-all hover:border-primary/45"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <OrgAvatar
                      name={org.name}
                      logoUrl={org.logoUrl}
                      size={42}
                    />
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-(--text-primary) group-hover:text-primary">
                        {org.name}
                      </h3>
                      <p className="mt-0.5 truncate text-xs text-(--text-secondary)">
                        {org.industry}
                      </p>
                    </div>
                  </div>

                  <Badge variant={verif.variant} dot>
                    {verif.label}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-(--border-subtle) pt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                        typeMeta.accentClass
                      )}
                    >
                      <TypeIcon size={12} />
                      {typeMeta.label}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-(--text-secondary)">
                      <MapPin size={12} />
                      {org.region}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-medium text-primary opacity-80 transition-opacity group-hover:opacity-100">
                    Manage
                    <ChevronRight size={14} />
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="overflow-hidden rounded-2xl border border-(--border) bg-surface p-0 shadow-xs">
          {/* Table Header Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-(--border-subtle) px-5 py-4">
            <div className="flex items-center gap-2.5">
              <h3 className="text-sm font-semibold text-(--text-primary)">
                Organization Directory
              </h3>
              <Badge variant="neutral">
                {filteredOrgs.length}{' '}
                {filteredOrgs.length === 1 ? 'organization' : 'organizations'}
              </Badge>
            </div>
            <span className="text-xs text-(--text-secondary)">
              Click any row to manage entity details &amp; verification
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="h-14 border-b border-(--border-subtle) bg-[color-mix(in_srgb,var(--surface-container)_55%,var(--surface-muted))] text-xs font-semibold uppercase tracking-wider text-(--text-secondary) dark:bg-[color-mix(in_srgb,var(--surface-container)_80%,#151718)]">
                  <th className="px-5 py-4">Organization</th>
                  <th className="px-5 py-4">Organization Type</th>
                  <th className="px-5 py-4">Industry</th>
                  <th className="px-5 py-4">Region</th>
                  <th className="px-5 py-4">Verification</th>
                  <th className="px-5 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-(--border-subtle)">
                {filteredOrgs.map((org) => {
                  const typeMeta = ORG_TYPE_META[org.type];
                  const TypeIcon = typeMeta.icon;
                  const verif = VERIFICATION_BADGE[org.verificationStatus];

                  return (
                    <tr
                      key={org.id}
                      onClick={() => setSelectedOrgId(org.id)}
                      className="cursor-pointer transition-colors hover:bg-(--surface-hover)"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <OrgAvatar
                            name={org.name}
                            logoUrl={org.logoUrl}
                            size={32}
                          />
                          <span className="font-semibold text-(--text-primary)">
                            {org.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold',
                            typeMeta.accentClass
                          )}
                        >
                          <TypeIcon size={12} />
                          {typeMeta.label}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-(--text-secondary)">
                        {org.industry}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-(--text-secondary)">
                        {org.region}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant={verif.variant} dot>
                          {verif.label}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Button
                          size="sm"
                          variant="ghost"
                          rightIcon={<ChevronRight size={14} />}
                        >
                          Manage
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Right-Side Drawer for Managing Selected Organization Profile & Verification */}
      <Drawer
        open={Boolean(selectedOrg)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setSelectedOrgId(null);
        }}
      >
        <DrawerContent className="max-w-3xl sm:max-w-4xl">
          {selectedOrg && (
            <>
              <DrawerHeader>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <OrgAvatar
                      name={selectedOrg.name}
                      logoUrl={selectedOrg.logoUrl}
                      size={44}
                    />
                    <div className="min-w-0">
                      <DrawerTitle className="flex flex-wrap items-center gap-2">
                        <span className="truncate">{selectedOrg.name}</span>
                        <Badge
                          variant={ORG_TYPE_META[selectedOrg.type].badgeVariant}
                        >
                          {ORG_TYPE_META[selectedOrg.type].label}
                        </Badge>
                        <Badge
                          variant={
                            VERIFICATION_BADGE[selectedOrg.verificationStatus]
                              .variant
                          }
                          dot
                        >
                          {
                            VERIFICATION_BADGE[selectedOrg.verificationStatus]
                              .label
                          }
                        </Badge>
                      </DrawerTitle>
                      <DrawerDescription className="truncate">
                        {selectedOrg.industry} · {selectedOrg.region}
                      </DrawerDescription>
                    </div>
                  </div>

                  {selectedCanVerify && (
                    <div className="flex items-center gap-2">
                      {selectedOrg.verificationStatus !== 'verified' && (
                        <Button
                          size="sm"
                          variant="primary"
                          disabled={busyVerifyId === selectedOrg.id}
                          leftIcon={<Check size={14} />}
                          onClick={() =>
                            void handleVerifyDecision(selectedOrg, 'verified')
                          }
                        >
                          Verify Org
                        </Button>
                      )}
                      {selectedOrg.verificationStatus !== 'rejected' && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busyVerifyId === selectedOrg.id}
                          leftIcon={<ShieldCheck size={14} />}
                          onClick={() =>
                            void handleVerifyDecision(selectedOrg, 'rejected')
                          }
                        >
                          Reject
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </DrawerHeader>

              <DrawerBody className="flex flex-col overflow-hidden p-0">
                <SingleOrganizationWorkspace
                  orgId={selectedOrg.id}
                  orgName={selectedOrg.name}
                  orgType={selectedOrg.type}
                  industry={selectedOrg.industry}
                  region={selectedOrg.region}
                  logoUrl={selectedOrg.logoUrl}
                  verificationStatus={selectedOrg.verificationStatus}
                  isCurrentTenant={selectedOrg.id === 'org-platform'}
                  inDrawer
                />
              </DrawerBody>

              <DrawerFooter className="flex-row items-center justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedOrgId(null)}
                >
                  Close
                </Button>
              </DrawerFooter>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </div>
  );
}
