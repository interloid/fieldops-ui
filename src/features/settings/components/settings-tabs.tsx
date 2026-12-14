'use client';

import { useEffect, useState } from 'react';
import {
    Bell,
    Building2,
    CalendarClock,
    Gauge,
    MapPin,
    ShieldAlert,
    ShieldCheck,
    TrendingUp,
    User,
    UserCog,
    Warehouse,
} from 'lucide-react';
import { EditOrganizationDrawer } from '@/features/profile/components/edit-organization-drawer';
import { orgVerificationService } from '@/services/org-verification.service';

import {
    locationsService,
    type OrgLocation,
} from '@/services/locations.service';
import { type SlaPolicy } from '@/services/sla.service';
import { useSlaStore } from '@/store/sla-store';

import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/cn';
import { useMounted } from '@/hooks/use-mounted';
import { useAuthStore } from '@/store/auth-store';
import {
    useSettingsStore,
    type NotificationPrefs,
} from '@/store/settings-store';

import { SectionShell } from './section-shell';
import { CustomerSlaTab } from './customer-sla-tab';
import { BusinessHoursTab } from './business-hours-tab';
import { EscalationTab } from './escalation-tab';
import { SecurityTab } from './security-tab';

function ProfileTab() {
    const user = useAuthStore((s) => s.user);
    const updateUser = useAuthStore((s) => s.updateUser);
    const [form, setForm] = useState({
        firstName: user?.firstName ?? 'Vikram',
        lastName: user?.lastName ?? 'K',
        email: user?.email ?? 'vikram@fieldops.com',
        phone: user?.phone ?? '',
    });
    const [saved, setSaved] = useState(false);

    const save = () => {
        updateUser(form);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <SectionShell
            title="Profile"
            description="Update your personal information."
        >
            <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="First Name" required>
                    <Input
                        value={form.firstName}
                        onChange={(e) =>
                            setForm({ ...form, firstName: e.target.value })
                        }
                    />
                </FormField>
                <FormField label="Last Name" required>
                    <Input
                        value={form.lastName}
                        onChange={(e) =>
                            setForm({ ...form, lastName: e.target.value })
                        }
                    />
                </FormField>
                <FormField label="Email" required>
                    <Input
                        type="email"
                        value={form.email}
                        onChange={(e) =>
                            setForm({ ...form, email: e.target.value })
                        }
                    />
                </FormField>
                <FormField label="Phone">
                    <Input
                        value={form.phone}
                        onChange={(e) =>
                            setForm({ ...form, phone: e.target.value })
                        }
                    />
                </FormField>
            </div>
            <div className="flex items-center gap-3">
                <Button onClick={save}>Save Changes</Button>
                {saved && (
                    <span className="text-sm text-primary">
                        Saved!
                    </span>
                )}
            </div>
        </SectionShell>
    );
}

function OrganizationTab() {
    const user = useAuthStore((s) => s.user);
    const isOrgAdmin = user?.isOrgAdmin ?? false;
    const organization = useSettingsStore((s) => s.organization);
    const updateOrganization = useSettingsStore((s) => s.updateOrganization);
    const [form, setForm] = useState(organization);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        orgVerificationService
            .getCurrentOrg()
            .then((org) => {
                setForm((prev) => ({
                    ...prev,
                    name: org.name || prev.name,
                    industry: org.industry || prev.industry,
                }));
            })
            .catch(() => {});
    }, []);

    const save = async () => {
        if (!isOrgAdmin) return;
        try {
            await orgVerificationService.updateCurrentOrg({
                name: form.name,
                industry: form.industry,
            });
            useAuthStore.getState().updateUser({
                organizationName: form.name,
            });
        } catch {
            // Keep local update
        }
        updateOrganization(form);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <div className="space-y-6">
        <SectionShell
            title="Organization"
            description="Manage your organization details."
            actions={
                isOrgAdmin ? (
                    <EditOrganizationDrawer
                        trigger={
                            <Button variant="outline" size="sm" leftIcon={<Building2 size={14} />}>
                                Edit in Drawer
                            </Button>
                        }
                        onSuccess={(updated) => {
                            setForm((prev) => ({
                                ...prev,
                                name: updated.name || prev.name,
                                industry: updated.industry || prev.industry,
                            }));
                        }}
                    />
                ) : undefined
            }
        >
            {!isOrgAdmin && (
                <div className="flex items-start gap-3 rounded-xl border border-[color-mix(in_srgb,var(--warning)_40%,transparent)] bg-[color-mix(in_srgb,var(--warning)_10%,transparent)] p-3.5 text-xs text-(--text-secondary) mb-4">
                    <ShieldAlert size={16} className="mt-0.5 shrink-0 text-warning" />
                    <div>
                        <p className="font-semibold text-(--text-primary)">
                            View-only member access
                        </p>
                        <p className="mt-0.5">
                            You are registered as a member in this organization. You can create and track service requests, but only organization administrators can edit company settings.
                        </p>
                    </div>
                </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Organization Name" required className="sm:col-span-2">
                    <Input
                        value={form.name}
                        disabled={!isOrgAdmin}
                        onChange={(e) =>
                            setForm({ ...form, name: e.target.value })
                        }
                    />
                </FormField>
                <FormField label="Industry">
                    <Input
                        value={form.industry}
                        disabled={!isOrgAdmin}
                        onChange={(e) =>
                            setForm({ ...form, industry: e.target.value })
                        }
                    />
                </FormField>
                <FormField label="Timezone">
                    <Input
                        value={form.timezone}
                        disabled={!isOrgAdmin}
                        onChange={(e) =>
                            setForm({ ...form, timezone: e.target.value })
                        }
                    />
                </FormField>
                <FormField label="Support Email" required className="sm:col-span-2">
                    <Input
                        type="email"
                        value={form.supportEmail}
                        disabled={!isOrgAdmin}
                        onChange={(e) =>
                            setForm({ ...form, supportEmail: e.target.value })
                        }
                    />
                </FormField>
            </div>
            {isOrgAdmin && (
                <div className="flex items-center gap-3">
                    <Button onClick={save}>Save Changes</Button>
                    {saved && (
                        <span className="text-sm text-primary">
                            Saved!
                        </span>
                    )}
                </div>
            )}
        </SectionShell>

        <OrganizationLocations />
        </div>
    );
}

const LOCATION_META: Record<
    string,
    { label: string; Icon: typeof MapPin }
> = {
    hq: { label: 'Headquarters', Icon: Building2 },
    warehouse: { label: 'Warehouse', Icon: Warehouse },
    customer_site: { label: 'Customer site', Icon: MapPin },
};

function OrganizationLocations() {
    const [locations, setLocations] = useState<OrgLocation[] | null>(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        locationsService
            .list()
            .then(setLocations)
            .catch(() => setError(true));
    }, []);

    return (
        <SectionShell
            title="Locations"
            description="Sites linked to your organization, including your HQ."
        >
            {error && (
                <p className="text-sm text-(--text-secondary)">
                    Couldn’t load locations.
                </p>
            )}

            {!error && locations === null && (
                <div className="space-y-2">
                    <Skeleton className="h-14 w-full" />
                    <Skeleton className="h-14 w-full" />
                </div>
            )}

            {!error && locations?.length === 0 && (
                <p className="text-sm text-(--text-secondary)">
                    No locations yet. Add one during onboarding or from a
                    customer.
                </p>
            )}

            {!error && locations && locations.length > 0 && (
                <ul className="divide-y divide-(--border-subtle)">
                    {locations.map((loc) => {
                        const meta =
                            LOCATION_META[loc.type] ??
                            LOCATION_META.customer_site;
                        return (
                            <li
                                key={loc.id}
                                className="flex items-start gap-3 py-3"
                            >
                                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                                    <meta.Icon size={17} />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                        <p className="truncate font-medium text-(--text-primary)">
                                            {loc.name}
                                        </p>
                                        <span className="rounded-full bg-[color-mix(in_srgb,var(--text-secondary)_12%,transparent)] px-2 py-0.5 text-[11px] font-medium text-(--text-secondary)">
                                            {meta.label}
                                        </span>
                                    </div>
                                    <p className="truncate text-sm text-(--text-secondary)">
                                        {[loc.address, loc.city]
                                            .filter(Boolean)
                                            .join(', ') || '—'}
                                        {loc.customerName
                                            ? ` · ${loc.customerName}`
                                            : ''}
                                    </p>
                                </div>
                                {loc.lat != null && loc.lng != null && (
                                    <span className="shrink-0 text-xs text-(--text-secondary)">
                                        {loc.lat.toFixed(3)},{' '}
                                        {loc.lng.toFixed(3)}
                                    </span>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </SectionShell>
    );
}

function NotificationsTab() {
    const notifications = useSettingsStore((s) => s.notifications);
    const setNotification = useSettingsStore((s) => s.setNotification);

    const rows: { key: keyof NotificationPrefs; label: string; desc: string }[] =
        [
            { key: 'email', label: 'Email', desc: 'Work order and SLA updates via email.' },
            { key: 'sms', label: 'SMS', desc: 'Critical alerts via text message.' },
            { key: 'push', label: 'Push', desc: 'Browser and mobile push notifications.' },
            { key: 'inApp', label: 'In-App', desc: 'Show alerts inside the app.' },
            { key: 'weeklyDigest', label: 'Weekly Digest', desc: 'A summary email every Monday.' },
        ];

    return (
        <SectionShell
            title="Notifications"
            description="Choose how you want to be notified."
        >
            <div className="divide-y divide-(--border)">
                {rows.map((row) => (
                    <div
                        key={row.key}
                        className="flex items-center justify-between py-4 first:pt-0 last:pb-0"
                    >
                        <div>
                            <p className="text-sm font-medium text-(--text-primary)">
                                {row.label}
                            </p>
                            <p className="text-xs text-(--text-secondary)">
                                {row.desc}
                            </p>
                        </div>
                        <Switch
                            checked={notifications[row.key]}
                            onCheckedChange={(v) => setNotification(row.key, v)}
                        />
                    </div>
                ))}
            </div>
        </SectionShell>
    );
}

export function SettingsTabs() {
    const mounted = useMounted();

    if (!mounted) {
        return (
            <div className="space-y-5">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-105 w-full" />
            </div>
        );
    }

    return (
        <SettingsTabsInner />
    );
}

function SlaTab() {
    const policies = useSlaStore((s) => s.policies);
    const fetchPolicies = useSlaStore((s) => s.fetchPolicies);
    const savePolicies = useSlaStore((s) => s.savePolicies);
    const [draft, setDraft] = useState<SlaPolicy[]>([]);
    const [saved, setSaved] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (policies.length === 0) void fetchPolicies();
    }, [policies.length, fetchPolicies]);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- sync editable draft when the saved policies change
        setDraft(policies);
    }, [policies]);

    const setField = (
        priority: string,
        field: 'responseMinutes' | 'resolutionMinutes',
        value: number,
    ) => {
        setDraft((prev) =>
            prev.map((p) =>
                p.priority === priority ? { ...p, [field]: value } : p,
            ),
        );
    };

    const save = async () => {
        setSaving(true);
        try {
            await savePolicies(draft);
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } finally {
            setSaving(false);
        }
    };

    return (
        <SectionShell
            title="SLA policies"
            description="Response and resolution targets (in minutes) per priority. Work-order timers and dashboard compliance use these."
        >
            <div className="space-y-3">
                <div className="grid grid-cols-[1fr_auto_auto] items-center gap-4 text-xs font-semibold uppercase tracking-wide text-(--text-secondary)">
                    <span>Priority</span>
                    <span className="w-28 text-right">Response (min)</span>
                    <span className="w-28 text-right">Resolution (min)</span>
                </div>
                {draft.map((p) => (
                    <div
                        key={p.priority}
                        className="grid grid-cols-[1fr_auto_auto] items-center gap-4"
                    >
                        <span className="text-sm font-medium text-(--text-primary)">
                            {p.priority}
                        </span>
                        <Input
                            type="number"
                            min={1}
                            className="w-28 text-right"
                            value={p.responseMinutes}
                            onChange={(e) =>
                                setField(
                                    p.priority,
                                    'responseMinutes',
                                    Number(e.target.value),
                                )
                            }
                        />
                        <Input
                            type="number"
                            min={1}
                            className="w-28 text-right"
                            value={p.resolutionMinutes}
                            onChange={(e) =>
                                setField(
                                    p.priority,
                                    'resolutionMinutes',
                                    Number(e.target.value),
                                )
                            }
                        />
                    </div>
                ))}
            </div>
            <div className="flex items-center gap-3">
                <Button onClick={save} loading={saving}>
                    Save policies
                </Button>
                {saved && (
                    <span className="text-sm text-success">Saved!</span>
                )}
            </div>
        </SectionShell>
    );
}

type SettingsSection = {
    id: string;
    label: string;
    group: 'Account' | 'Service levels' | 'Workspace';
    Icon: typeof User;
    render: () => React.ReactNode;
};

const SECTIONS: SettingsSection[] = [
    {
        id: 'profile',
        label: 'Profile',
        group: 'Account',
        Icon: User,
        render: () => <ProfileTab />,
    },
    {
        id: 'organization',
        label: 'Organization',
        group: 'Account',
        Icon: Building2,
        render: () => <OrganizationTab />,
    },
    {
        id: 'sla',
        label: 'SLA policies',
        group: 'Service levels',
        Icon: Gauge,
        render: () => <SlaTab />,
    },
    {
        id: 'customer-sla',
        label: 'Customer SLA',
        group: 'Service levels',
        Icon: UserCog,
        render: () => <CustomerSlaTab />,
    },
    {
        id: 'business-hours',
        label: 'Business hours',
        group: 'Service levels',
        Icon: CalendarClock,
        render: () => <BusinessHoursTab />,
    },
    {
        id: 'escalation',
        label: 'Escalation',
        group: 'Service levels',
        Icon: TrendingUp,
        render: () => <EscalationTab />,
    },
    {
        id: 'security',
        label: 'Security & access',
        group: 'Workspace',
        Icon: ShieldCheck,
        render: () => <SecurityTab />,
    },
    {
        id: 'notifications',
        label: 'Notifications',
        group: 'Workspace',
        Icon: Bell,
        render: () => <NotificationsTab />,
    },
];

const SECTION_GROUPS: SettingsSection['group'][] = [
    'Account',
    'Service levels',
    'Workspace',
];

function SettingsTabsInner() {
    const [active, setActive] = useState<string>('profile');
    const current = SECTIONS.find((s) => s.id === active) ?? SECTIONS[0];

    return (
        <div className="space-y-5">
            {/* Top segmented navigator — grouped, full width, scrolls on overflow */}
            <div className="overflow-x-auto">
                <div className="flex w-max min-w-full items-stretch gap-1 rounded-2xl border border-(--border) bg-surface p-1.5">
                    {SECTION_GROUPS.map((group, groupIndex) => (
                        <div key={group} className="flex items-center gap-1">
                            {groupIndex > 0 && (
                                <span
                                    aria-hidden
                                    className="mx-1 h-6 w-px shrink-0 bg-(--border-subtle)"
                                />
                            )}
                            {SECTIONS.filter((s) => s.group === group).map(
                                (section) => {
                                    const isActive = section.id === active;
                                    return (
                                        <button
                                            key={section.id}
                                            type="button"
                                            title={`${group} · ${section.label}`}
                                            onClick={() => setActive(section.id)}
                                            className={cn(
                                                'flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
                                                isActive
                                                    ? 'bg-primary text-white shadow-sm'
                                                    : 'text-(--text-secondary) hover:bg-(--surface-secondary) hover:text-(--text-primary)',
                                            )}
                                        >
                                            <section.Icon size={16} />
                                            {section.label}
                                        </button>
                                    );
                                },
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Content — full width */}
            <div className="min-w-0">{current.render()}</div>
        </div>
    );
}
