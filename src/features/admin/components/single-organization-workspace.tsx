'use client';

import { useMemo, useState } from 'react';
import {
  Briefcase,
  Building2,
  Upload,
  Calendar,
  CheckCircle2,
  Globe,
  MapPin,
  Palette,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/toast';
import { uploadsService } from '@/services/uploads.service';
import { BusinessHoursTab } from '@/features/settings/components/business-hours-tab';
import { orgVerificationService } from '@/services/org-verification.service';
import { useAuthStore } from '@/store/auth-store';

import {
  createOrgProfileTemplate,
  type OrgBranch,
  type OrganizationType,
  useOrganizationProfileStore,
} from '../store/organization-store';

type SingleOrganizationWorkspaceProps = Readonly<{
  orgId?: string;
  orgName?: string;
  orgType?: OrganizationType;
  industry?: string;
  region?: string;
  logoUrl?: string;
  verificationStatus?: string;
  isCurrentTenant?: boolean;
  inDrawer?: boolean;
}>;

/**
 * Reusable single-organization profile workspace (hero image banner, compact
 * KPI strip, entity/tax profile, branches, business hours & holidays, and PDF
 * branding) scoped to `orgId`.
 */
export function SingleOrganizationWorkspace({
  orgId = 'current',
  orgName,
  orgType,
  industry,
  region,
  logoUrl,
  verificationStatus,
  isCurrentTenant = false,
  inDrawer = false,
}: SingleOrganizationWorkspaceProps) {
  const user = useAuthStore((s) => s.user);
  const defaultProfile = useOrganizationProfileStore((s) => s.profile);
  const storedProfile = useOrganizationProfileStore(
    (s) => s.profilesByOrgId[orgId]
  );
  const updateProfile = useOrganizationProfileStore((s) => s.updateProfile);
  const addBranch = useOrganizationProfileStore((s) => s.addBranch);
  const removeBranch = useOrganizationProfileStore((s) => s.removeBranch);
  const addHoliday = useOrganizationProfileStore((s) => s.addHoliday);
  const removeHoliday = useOrganizationProfileStore((s) => s.removeHoliday);

  const profile = useMemo(() => {
    if (storedProfile) return storedProfile;
    if (orgId === 'current' || orgId === 'org-platform') {
      if (!orgName || orgName === defaultProfile.tradeName) {
        return defaultProfile;
      }
    }
    if (orgName) {
      return createOrgProfileTemplate(orgName, industry, region);
    }
    return defaultProfile;
  }, [storedProfile, orgId, orgName, defaultProfile, industry, region]);

  const [openBranch, setOpenBranch] = useState(false);
  const [openHoliday, setOpenHoliday] = useState(false);
  const [failedLogoUrl, setFailedLogoUrl] = useState<string | null>(null);

  const [branchForm, setBranchForm] = useState({
    code: '',
    name: '',
    type: 'Regional Office' as OrgBranch['type'],
    city: '',
    region: region || 'Western',
    address: '',
    headcount: 15,
    phone: '',
  });

  const [holidayForm, setHolidayForm] = useState({
    name: '',
    date: '2026-12-31',
    region: 'All Regions',
  });

  const saveCorporateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isCurrentTenant) {
      try {
        await orgVerificationService.updateCurrentOrg({
          name: profile.tradeName,
          industry: profile.industry,
        });
        useAuthStore.getState().updateUser({
          organizationName: profile.tradeName,
        });
      } catch {
        // Persisted locally when backend offline
      }
    }
    updateProfile(profile, orgId);
    toast.success('Organization profile saved', {
      description: `${profile.tradeName} entity details and branding updated.`,
    });
  };

  const handleAddBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchForm.name.trim() || !branchForm.code.trim()) return;
    addBranch(
      {
        ...branchForm,
        code: branchForm.code.trim().toUpperCase(),
        headcount: Number(branchForm.headcount),
      },
      orgId
    );
    toast.success('Branch added', {
      description: `${branchForm.name} added to hierarchy.`,
    });
    setBranchForm({
      code: '',
      name: '',
      type: 'Regional Office',
      city: '',
      region: region || 'Western',
      address: '',
      headcount: 15,
      phone: '',
    });
    setOpenBranch(false);
  };

  const handleAddHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    if (!holidayForm.name.trim()) return;
    addHoliday(holidayForm, orgId);
    toast.success('Holiday added', {
      description: `${holidayForm.name} added to regional calendar.`,
    });
    setHolidayForm({ name: '', date: '2026-12-31', region: 'All Regions' });
    setOpenHoliday(false);
  };

  const totalStaff = profile.branches.reduce((s, b) => s + b.headcount, 0);
  const statusLabel =
    verificationStatus ?? user?.verificationStatus ?? 'verified';

  const compactKpis = [
    {
      label: 'Entity Type',
      value: orgType
        ? orgType.charAt(0).toUpperCase() + orgType.slice(1)
        : 'Enterprise',
      sub: statusLabel,
      icon: Briefcase,
      tone: 'bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary',
    },
    {
      label: 'Branches',
      value: String(profile.branches.length),
      sub: 'Multi-region',
      icon: Building2,
      tone: 'bg-[color-mix(in_srgb,var(--chart-open)_12%,transparent)] text-info',
    },
    {
      label: 'Personnel',
      value: String(totalStaff),
      sub: 'Across hubs',
      icon: Users,
      tone: 'bg-[color-mix(in_srgb,var(--success)_12%,transparent)] text-success',
    },
    {
      label: 'Holidays',
      value: String(profile.holidays.length),
      sub: 'SLA exclusions',
      icon: Calendar,
      tone: 'bg-[color-mix(in_srgb,var(--warning)_12%,transparent)] text-warning',
    },
  ];

  const [uploadedLogoUrl, setUploadedLogoUrl] = useState<string | undefined>(
    undefined
  );
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const effectiveLogoUrl = uploadedLogoUrl ?? logoUrl;
  const showHeroPhoto =
    Boolean(effectiveLogoUrl) && failedLogoUrl !== effectiveLogoUrl;

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const res = await uploadsService.uploadFile(file, 'assets');
      const nextUrl = res.url;
      setUploadedLogoUrl(nextUrl);
      setFailedLogoUrl(null);
      toast.success('Organization image uploaded', { heading: 'Organization' });
    } catch {
      toast.error('Failed to upload organization image', {
        heading: 'Organization',
      });
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  };

  return (
    <Tabs
      defaultValue="entity"
      className={inDrawer ? 'flex min-h-0 flex-1 flex-col' : 'space-y-4'}
    >
      {/* Stationary Top Zone: Full-Width Photo + Compact KPIs + Equal-Width Tab Bar */}
      <div
        className={
          inDrawer
            ? 'shrink-0 space-y-4 border-b border-(--border-subtle) px-6 pt-5 pb-3.5'
            : 'space-y-4'
        }
      >
        {/* 1. Full-Container Organization Image Banner */}
        <div className="relative flex h-64 w-full items-end overflow-hidden rounded-2xl border border-(--border-subtle) bg-[linear-gradient(135deg,color-mix(in_srgb,var(--primary)_90%,#0b3b3c),color-mix(in_srgb,var(--primary)_55%,#0f172a))] p-5 text-white shadow-sm sm:h-72">
          <label className="absolute top-4 right-4 z-20 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-black/45 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-black/65">
            <Upload size={13} />
            <span>{uploadingLogo ? 'Uploading...' : 'Upload Logo'}</span>
            <input
              type="file"
              accept="image/*"
              disabled={uploadingLogo}
              onChange={(e) => void handleLogoUpload(e)}
              className="hidden"
            />
          </label>
          {showHeroPhoto && effectiveLogoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={effectiveLogoUrl}
              alt={profile.tradeName}
              onError={() => setFailedLogoUrl(effectiveLogoUrl)}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <Building2
              size={136}
              className="pointer-events-none absolute -top-4 right-4 text-white/10"
              aria-hidden
            />
          )}

          {/* Bottom scrim so overlay text stays crisp over any photo */}
          <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-black/10" />

          <div className="relative z-10 min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              {orgType && (
                <span className="inline-flex items-center rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                  {orgType.charAt(0).toUpperCase() + orgType.slice(1)}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/25 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-100 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                {statusLabel}
              </span>
            </div>
            <h3 className="truncate text-xl font-bold tracking-tight text-white">
              {profile.tradeName}
            </h3>
            <p className="truncate text-xs text-white/85">
              {profile.legalName} · {profile.industry}
            </p>
            <p className="truncate text-[11px] text-white/70">
              {profile.website} · {profile.supportEmail}
            </p>
          </div>
        </div>

        {/* 2. Small Compact KPI Cards */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {compactKpis.map((kpi) => {
            const KpiIcon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="flex items-center gap-2.5 rounded-xl border border-(--border-subtle) bg-surface px-3 py-2.5 shadow-2xs"
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${kpi.tone}`}
                >
                  <KpiIcon size={15} />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-(--text-secondary)">
                    {kpi.label}
                  </p>
                  <p className="truncate text-sm font-bold text-(--text-primary)">
                    {kpi.value}
                  </p>
                  <p className="truncate text-[10px] text-(--text-muted)">
                    {kpi.sub}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* 3. Full-Width Equal-Spaced Pill Tabs */}
        <TabsList className="grid w-full grid-cols-2 gap-1 sm:grid-cols-4">
          <TabsTrigger
            value="entity"
            className="flex w-full items-center justify-center text-center"
          >
            Entity &amp; Tax Profile
          </TabsTrigger>
          <TabsTrigger
            value="branches"
            className="flex w-full items-center justify-center text-center"
          >
            Branches ({profile.branches.length})
          </TabsTrigger>
          <TabsTrigger
            value="hours"
            className="flex w-full items-center justify-center text-center"
          >
            Hours &amp; Holidays
          </TabsTrigger>
          <TabsTrigger
            value="branding"
            className="flex w-full items-center justify-center text-center"
          >
            Branding &amp; PDF
          </TabsTrigger>
        </TabsList>
      </div>

      {/* Scrollable Tab Panels (independent from stationary header zone) */}
      <div
        className={
          inDrawer
            ? 'min-h-0 flex-1 overflow-y-auto px-6 py-4 [scrollbar-gutter:stable]'
            : 'mt-4'
        }
      >
        <TabsContent value="entity">
          <Card className="p-5">
            <form onSubmit={saveCorporateProfile} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-(--text-primary)">
                    Corporate Legal &amp; Tax Identity
                  </h3>
                  <p className="text-xs text-(--text-secondary)">
                    Used on customer invoices, quotes, and compliance exports.
                  </p>
                </div>
                <Badge variant="success">
                  <ShieldCheck size={12} className="mr-1" />
                  {statusLabel} Entity
                </Badge>
              </div>

              {/* Grey shaded form container with crisp white input boxes */}
              <div className="form-fields grid gap-4 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-4 sm:grid-cols-2 sm:p-5">
                <FormField label="Legal Entity Name" required>
                  <Input
                    required
                    value={profile.legalName}
                    onChange={(e) =>
                      updateProfile({ legalName: e.target.value }, orgId)
                    }
                  />
                </FormField>
                <FormField label="Trade / Display Name" required>
                  <Input
                    required
                    value={profile.tradeName}
                    onChange={(e) =>
                      updateProfile({ tradeName: e.target.value }, orgId)
                    }
                  />
                </FormField>
                <FormField label="Tax ID / GSTIN / EIN" required>
                  <Input
                    required
                    value={profile.taxId}
                    onChange={(e) =>
                      updateProfile({ taxId: e.target.value }, orgId)
                    }
                  />
                </FormField>
                <FormField label="Corporate Registration #">
                  <Input
                    value={profile.registrationNo}
                    onChange={(e) =>
                      updateProfile({ registrationNo: e.target.value }, orgId)
                    }
                  />
                </FormField>
                <FormField label="Primary Industry">
                  <Input
                    value={profile.industry}
                    onChange={(e) =>
                      updateProfile({ industry: e.target.value }, orgId)
                    }
                  />
                </FormField>
                <FormField label="Corporate Website">
                  <Input
                    value={profile.website}
                    onChange={(e) =>
                      updateProfile({ website: e.target.value }, orgId)
                    }
                  />
                </FormField>
                <FormField label="Support Email" required>
                  <Input
                    type="email"
                    required
                    value={profile.supportEmail}
                    onChange={(e) =>
                      updateProfile({ supportEmail: e.target.value }, orgId)
                    }
                  />
                </FormField>
                <FormField label="Dispatch Hotline">
                  <Input
                    value={profile.supportPhone}
                    onChange={(e) =>
                      updateProfile({ supportPhone: e.target.value }, orgId)
                    }
                  />
                </FormField>
              </div>

              <div className="flex justify-end">
                <Button type="submit" leftIcon={<CheckCircle2 size={15} />}>
                  Save Corporate Profile
                </Button>
              </div>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="branches" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-(--text-primary)">
                Headquarters &amp; Regional Branches
              </h3>
              <p className="text-xs text-(--text-secondary)">
                Manage organizational hierarchy and regional command centers.
              </p>
            </div>
            <Drawer open={openBranch} onOpenChange={setOpenBranch}>
              <DrawerTrigger asChild>
                <Button size="sm" leftIcon={<Plus size={15} />}>
                  Add Branch
                </Button>
              </DrawerTrigger>
              <DrawerContent>
                <DrawerHeader>
                  <DrawerTitle>Register Branch Office</DrawerTitle>
                  <DrawerDescription>
                    Add a regional office or subsidiary location.
                  </DrawerDescription>
                </DrawerHeader>
                <form
                  onSubmit={handleAddBranch}
                  className="flex flex-1 flex-col overflow-hidden"
                >
                  <DrawerBody className="space-y-4">
                    <div className="form-fields space-y-4 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-5">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <FormField label="Branch Code" required>
                          <Input
                            required
                            placeholder="e.g. REG-HYD"
                            value={branchForm.code}
                            onChange={(e) =>
                              setBranchForm({
                                ...branchForm,
                                code: e.target.value,
                              })
                            }
                          />
                        </FormField>
                        <FormField label="Branch Type" required>
                          <Select
                            value={branchForm.type}
                            onValueChange={(v) =>
                              setBranchForm({
                                ...branchForm,
                                type: v as OrgBranch['type'],
                              })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Headquarters">
                                Headquarters
                              </SelectItem>
                              <SelectItem value="Regional Office">
                                Regional Office
                              </SelectItem>
                              <SelectItem value="Service Depot">
                                Service Depot
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </FormField>
                      </div>
                      <FormField label="Branch Name" required>
                        <Input
                          required
                          placeholder="e.g. Hyderabad Operations Center"
                          value={branchForm.name}
                          onChange={(e) =>
                            setBranchForm({
                              ...branchForm,
                              name: e.target.value,
                            })
                          }
                        />
                      </FormField>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <FormField label="City" required>
                          <Input
                            required
                            value={branchForm.city}
                            onChange={(e) =>
                              setBranchForm({
                                ...branchForm,
                                city: e.target.value,
                              })
                            }
                          />
                        </FormField>
                        <FormField label="Headcount">
                          <Input
                            type="number"
                            min={1}
                            value={branchForm.headcount}
                            onChange={(e) =>
                              setBranchForm({
                                ...branchForm,
                                headcount: Number(e.target.value),
                              })
                            }
                          />
                        </FormField>
                      </div>
                      <FormField label="Address">
                        <Input
                          value={branchForm.address}
                          onChange={(e) =>
                            setBranchForm({
                              ...branchForm,
                              address: e.target.value,
                            })
                          }
                        />
                      </FormField>
                    </div>
                  </DrawerBody>
                  <DrawerFooter className="flex-row items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setOpenBranch(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit">Create Branch</Button>
                  </DrawerFooter>
                </form>
              </DrawerContent>
            </Drawer>
          </div>

          <div style={autoGridStyle(280)} className="grid gap-4">
            {profile.branches.map((branch) => (
              <Card key={branch.id} hover className="space-y-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-primary">
                        {branch.code}
                      </span>
                      <Badge
                        variant={
                          branch.type === 'Headquarters' ? 'primary' : 'neutral'
                        }
                      >
                        {branch.type}
                      </Badge>
                    </div>
                    <h4 className="mt-1 font-semibold text-(--text-primary)">
                      {branch.name}
                    </h4>
                  </div>
                  {branch.type !== 'Headquarters' && (
                    <ConfirmDialog
                      title={`Remove branch "${branch.name}"?`}
                      description="This will remove the branch office from your organization hierarchy."
                      confirmLabel="Remove Branch"
                      onConfirm={() => {
                        removeBranch(branch.id, orgId);
                        toast.success('Branch removed');
                      }}
                      trigger={
                        <button
                          type="button"
                          aria-label="Remove branch"
                          className="rounded-lg p-1.5 text-(--text-secondary) hover:bg-danger/10 hover:text-danger"
                        >
                          <Trash2 size={14} />
                        </button>
                      }
                    />
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-(--text-secondary)">
                  <MapPin size={13} />
                  <span>
                    {branch.city} · {branch.address}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-(--border-subtle) pt-3 text-xs text-(--text-secondary)">
                  <span>{branch.headcount} personnel</span>
                  <span>{branch.phone}</span>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="hours" className="space-y-6">
          <BusinessHoursTab />

          <Card className="space-y-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-(--text-primary)">
                  Regional Holiday Calendar
                </h3>
                <p className="text-xs text-(--text-secondary)">
                  SLA response clocks automatically pause or switch to on-call
                  during holidays.
                </p>
              </div>
              <Drawer open={openHoliday} onOpenChange={setOpenHoliday}>
                <DrawerTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<Plus size={14} />}
                  >
                    Add Holiday
                  </Button>
                </DrawerTrigger>
                <DrawerContent className="max-w-md sm:max-w-md">
                  <DrawerHeader>
                    <DrawerTitle>Add Regional Holiday</DrawerTitle>
                    <DrawerDescription>
                      Define a public holiday or non-operating day for SLA
                      schedules.
                    </DrawerDescription>
                  </DrawerHeader>
                  <form
                    onSubmit={handleAddHoliday}
                    className="flex flex-1 flex-col overflow-hidden"
                  >
                    <DrawerBody className="space-y-4">
                      <div className="form-fields space-y-4 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-5">
                        <FormField label="Holiday Name" required>
                          <Input
                            required
                            placeholder="e.g. New Year's Day"
                            value={holidayForm.name}
                            onChange={(e) =>
                              setHolidayForm({
                                ...holidayForm,
                                name: e.target.value,
                              })
                            }
                          />
                        </FormField>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <FormField label="Date" required>
                            <Input
                              type="date"
                              required
                              value={holidayForm.date}
                              onChange={(e) =>
                                setHolidayForm({
                                  ...holidayForm,
                                  date: e.target.value,
                                })
                              }
                            />
                          </FormField>
                          <FormField label="Region" required>
                            <Input
                              required
                              value={holidayForm.region}
                              onChange={(e) =>
                                setHolidayForm({
                                  ...holidayForm,
                                  region: e.target.value,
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
                        onClick={() => setOpenHoliday(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit">Add Holiday</Button>
                    </DrawerFooter>
                  </form>
                </DrawerContent>
              </Drawer>
            </div>

            <div className="divide-y divide-(--border-subtle) rounded-xl border border-(--border-subtle)">
              {profile.holidays.map((hol) => (
                <div
                  key={hol.id}
                  className="flex items-center justify-between px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-(--text-primary)">
                      {hol.name}
                    </p>
                    <p className="text-xs text-(--text-secondary)">
                      {hol.date} · {hol.region}
                    </p>
                  </div>
                  <ConfirmDialog
                    title={`Remove holiday "${hol.name}"?`}
                    description="SLA clocks will no longer pause on this date."
                    confirmLabel="Remove Holiday"
                    onConfirm={() => removeHoliday(hol.id, orgId)}
                    trigger={
                      <button
                        type="button"
                        aria-label="Remove holiday"
                        className="rounded-lg p-1.5 text-(--text-secondary) hover:bg-danger/10 hover:text-danger"
                      >
                        <Trash2 size={14} />
                      </button>
                    }
                  />
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="branding">
          <Card className="space-y-4 p-5">
            <div className="flex items-center gap-2">
              <Palette size={18} className="text-primary" />
              <div>
                <h3 className="text-base font-semibold text-(--text-primary)">
                  Document &amp; PDF Branding
                </h3>
                <p className="text-xs text-(--text-secondary)">
                  Configure numbering prefixes, currency, and customer-facing
                  document footers.
                </p>
              </div>
            </div>

            <div className="form-fields space-y-4 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-4 sm:p-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <FormField label="Default Timezone">
                  <Input
                    value={profile.timezone}
                    onChange={(e) =>
                      updateProfile({ timezone: e.target.value }, orgId)
                    }
                  />
                </FormField>
                <FormField label="Billing Currency">
                  <Input
                    value={profile.currency}
                    onChange={(e) =>
                      updateProfile({ currency: e.target.value }, orgId)
                    }
                  />
                </FormField>
                <FormField label="Invoice Prefix">
                  <Input
                    value={profile.invoicePrefix}
                    onChange={(e) =>
                      updateProfile({ invoicePrefix: e.target.value }, orgId)
                    }
                  />
                </FormField>
              </div>

              <FormField label="Invoice & Quote PDF Footer">
                <Textarea
                  rows={2}
                  value={profile.invoiceFooter}
                  onChange={(e) =>
                    updateProfile({ invoiceFooter: e.target.value }, orgId)
                  }
                />
              </FormField>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-(--surface-secondary) px-4 py-3">
              <div className="flex items-center gap-2.5">
                <Globe size={16} className="text-primary" />
                <div>
                  <p className="text-sm font-medium text-(--text-primary)">
                    Include Corporate Letterhead on PDF Exports
                  </p>
                  <p className="text-xs text-(--text-secondary)">
                    Displays {profile.tradeName} logo and Tax ID (
                    {profile.taxId}) in document headers.
                  </p>
                </div>
              </div>
              <Switch
                checked={profile.showLogoOnPdf}
                onCheckedChange={(v) =>
                  updateProfile({ showLogoOnPdf: v }, orgId)
                }
              />
            </div>

            <div className="flex justify-end">
              <Button
                onClick={() => toast.success('Branding preferences saved')}
              >
                Save Branding
              </Button>
            </div>
          </Card>
        </TabsContent>
      </div>
    </Tabs>
  );
}
