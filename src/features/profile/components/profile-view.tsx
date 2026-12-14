'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Camera,
  Check,
  Eye,
  EyeOff,
  Lock,
  Minus,
  Moon,
  Pencil,
  Shield,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FormField } from '@/components/ui/form';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/toast';
import { UserAvatar } from '@/components/ui/user-avatar';
import { useMounted } from '@/hooks/use-mounted';
import { cn } from '@/lib/cn';
import { switchThemeWithTransition } from '@/lib/theme-transition';
import { authService } from '@/services/auth.service';
import { profileService } from '@/services/profile.service';
import { useAuthStore } from '@/store/auth-store';
import { useThemeStore } from '@/store/theme-store';

import { useProfilePersona } from '../lib/use-profile-persona';
import { ChangePhotoDialog } from './change-photo-dialog';
import { EditOrganizationDrawer } from './edit-organization-drawer';
import { LockableInput, LockableTextarea } from './locked-field';
import { ProfileAccessCard } from './profile-access-card';
import { ProfileWorkCard } from './profile-work-card';

type ProfileSection = 'profile' | 'company';

type ProfileFormDraft = Partial<{
  firstName: string;
  lastName: string;
  phone: string;
  department: string;
  location: string;
  timezone: string;
  bio: string;
}>;

/** Heading for the role-context section, per account kind. */
const WORK_SECTION = {
  'field-tech': {
    title: 'Field assignment',
    description: 'Your technician record, skills, and current workload.',
  },
  'customer-contact': {
    title: 'Company & account',
    description: 'The customer account this login belongs to.',
  },
  'operator-admin': {
    title: 'Service organization',
    description: 'Details for the operator company you administer.',
  },
  staff: {
    title: 'Company & organization',
    description: 'Your position within the platform operations team.',
  },
} as const;

function SectionShell({
  icon: Icon,
  title,
  description,
  action,
  className,
  children,
}: Readonly<{
  icon: typeof Shield;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}>) {
  return (
    <Card
      className={cn(
        'flex flex-col rounded-2xl border-0 bg-surface p-4 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.08),0_1px_3px_rgba(15,23,42,0.05)] sm:p-5',
        className
      )}
    >
      <div className="mb-3.5 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--primary)_10%,var(--surface))] text-primary">
            <Icon size={17} />
          </span>
          <div>
            <h2 className="text-base font-semibold text-(--text-primary)">
              {title}
            </h2>
            {description && (
              <p className="mt-0.5 text-xs text-(--text-secondary)">
                {description}
              </p>
            )}
          </div>
        </div>
        {action}
      </div>
      {children}
    </Card>
  );
}

/** Miniature full-page application preview for Light vs Dark mode clarity. */
function ThemeFullPagePreview({ mode }: Readonly<{ mode: 'light' | 'dark' }>) {
  const isDark = mode === 'dark';

  const bgCanvas = isDark ? 'bg-[#0b1120]' : 'bg-[#f4f6f9]';
  const bgSidebar = isDark ? 'bg-[#111827]' : 'bg-white';
  const bgSurface = isDark ? 'bg-[#172033]' : 'bg-white';
  const bgMuted = isDark ? 'bg-[#1e293b]' : 'bg-slate-100';
  const txtPrimary = isDark ? 'bg-slate-100' : 'bg-slate-800';
  const txtMuted = isDark ? 'bg-slate-600' : 'bg-slate-300';

  return (
    <div
      className={cn(
        'flex h-48 w-full overflow-hidden rounded-xl shadow-[0_2px_10px_rgba(15,23,42,0.08)] sm:h-56',
        bgCanvas
      )}
    >
      {/* Mini Sidebar */}
      <div
        className={cn(
          'flex w-14 shrink-0 flex-col justify-between p-2',
          bgSidebar
        )}
      >
        <div className="space-y-2">
          <div className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-md bg-primary" />
            <span className={cn('h-1.5 w-6 rounded-full', txtPrimary)} />
          </div>
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center gap-1 rounded-md bg-primary/15 px-1 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              <span className="h-1.5 w-6 rounded-full bg-primary" />
            </div>
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="flex items-center gap-1 px-1 py-0.5">
                <span className={cn('h-1.5 w-1.5 rounded-full', txtMuted)} />
                <span
                  className={cn(
                    'h-1.5 rounded-full',
                    n % 2 === 0 ? 'w-5' : 'w-7',
                    txtMuted
                  )}
                />
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-1 px-0.5">
          <span className="h-3 w-3 rounded-full bg-primary/80" />
          <span className={cn('h-1.5 w-6 rounded-full', txtMuted)} />
        </div>
      </div>

      {/* Mini Main Viewport */}
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-2.5">
        {/* Mini Top App Header */}
        <div
          className={cn(
            'flex items-center justify-between rounded-lg px-2.5 py-1.5 shadow-2xs',
            bgSurface
          )}
        >
          <span className={cn('h-2 w-16 rounded-full', txtPrimary)} />
          <div className="flex items-center gap-1.5">
            <span className={cn('h-2.5 w-12 rounded-full', bgMuted)} />
            <span className="h-3.5 w-3.5 rounded-full bg-primary/80" />
          </div>
        </div>

        {/* Mini KPI Strip */}
        <div className="grid grid-cols-3 gap-1.5">
          {['bg-primary', 'bg-amber-500', 'bg-emerald-500'].map(
            (accent, idx) => (
              <div
                key={idx}
                className={cn(
                  'space-y-1 rounded-lg p-1.5 shadow-2xs',
                  bgSurface
                )}
              >
                <div className="flex items-center justify-between">
                  <span className={cn('h-1.5 w-7 rounded-full', txtMuted)} />
                  <span className={cn('h-1.5 w-1.5 rounded-full', accent)} />
                </div>
                <span
                  className={cn('block h-2.5 w-8 rounded-full', txtPrimary)}
                />
              </div>
            )
          )}
        </div>

        {/* Mini Content Grid (Table + Right Widget) */}
        <div className="grid min-h-0 flex-1 grid-cols-3 gap-1.5">
          <div
            className={cn(
              'col-span-2 flex flex-col justify-between rounded-lg p-2 shadow-2xs',
              bgSurface
            )}
          >
            <div className="flex items-center justify-between">
              <span className={cn('h-1.5 w-14 rounded-full', txtPrimary)} />
              <span className="h-2.5 w-8 rounded-full bg-primary/85" />
            </div>
            <div className="space-y-1.5">
              {[1, 2, 3].map((row) => (
                <div
                  key={row}
                  className={cn(
                    'flex items-center justify-between rounded-md px-1.5 py-1',
                    bgMuted
                  )}
                >
                  <span className={cn('h-1.5 w-14 rounded-full', txtPrimary)} />
                  <span className="h-1.5 w-5 rounded-full bg-primary/70" />
                </div>
              ))}
            </div>
          </div>

          <div
            className={cn(
              'flex flex-col justify-between rounded-lg p-2 shadow-2xs',
              bgSurface
            )}
          >
            <span className={cn('h-1.5 w-10 rounded-full', txtPrimary)} />
            <div className="flex items-end gap-1 pt-1">
              <span className="h-4 w-2 rounded-t bg-primary/40" />
              <span className="h-7 w-2 rounded-t bg-primary/75" />
              <span className="h-5 w-2 rounded-t bg-primary/55" />
              <span className="h-9 w-2 rounded-t bg-primary" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProfileView() {
  const mounted = useMounted();
  const user = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);

  const theme = useThemeStore((s) => s.theme);
  const persona = useProfilePersona();

  const [activeSection, setActiveSection] = useState<ProfileSection>('profile');

  // Global form lock state for Profile form
  const [editingProfile, setEditingProfile] = useState(false);
  const [draft, setDraft] = useState<ProfileFormDraft>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Global form lock state for Password form
  const [editingPw, setEditingPw] = useState(false);
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [showPw, setShowPw] = useState({
    current: false,
    next: false,
    confirm: false,
  });
  const [savingPw, setSavingPw] = useState(false);
  const [pwMessage, setPwMessage] = useState<{
    text: string;
    ok: boolean;
  } | null>(null);

  useEffect(() => {
    let active = true;
    profileService
      .get()
      .then((fresh) => {
        if (active && fresh) {
          updateUser(fresh);
        }
      })
      .catch((err) => {
        console.warn('Failed to fetch latest user profile:', err);
      });
    return () => {
      active = false;
    };
  }, [updateUser]);

  const form = useMemo(
    () => ({
      firstName: draft.firstName ?? user?.firstName ?? '',
      lastName: draft.lastName ?? user?.lastName ?? '',
      email: user?.email ?? '',
      phone: draft.phone ?? user?.phone ?? '',
      department: draft.department ?? user?.department ?? '',
      location: draft.location ?? user?.location ?? '',
      timezone: draft.timezone ?? user?.timezone ?? '',
      bio: draft.bio ?? user?.bio ?? '',
    }),
    [draft, user]
  );

  const passwordChecks = useMemo(() => {
    const val = pw.next;
    const checks = [
      { id: 'len', label: 'At least 12 characters', met: val.length >= 12 },
      {
        id: 'case',
        label: 'Upper- and lower-case letters',
        met: /[a-z]/.test(val) && /[A-Z]/.test(val),
      },
      { id: 'num', label: 'At least one number', met: /\d/.test(val) },
      {
        id: 'sym',
        label: 'A symbol, like ! or #',
        met: /[^A-Za-z0-9]/.test(val),
      },
    ];
    const score = checks.filter((c) => c.met).length;
    const strength =
      val.length === 0
        ? { label: '—', pct: 0, barClass: 'bg-transparent' }
        : score <= 1
          ? { label: 'Weak', pct: 25, barClass: 'bg-danger' }
          : score === 2
            ? { label: 'Fair', pct: 50, barClass: 'bg-warning' }
            : score === 3
              ? { label: 'Good', pct: 75, barClass: 'bg-info' }
              : { label: 'Strong', pct: 100, barClass: 'bg-success' };

    return { checks, strength };
  }, [pw.next]);

  if (!mounted) {
    return (
      <div className="w-full space-y-4">
        <Skeleton className="h-11 w-64 rounded-xl" />
        <div className="flex flex-col gap-4 lg:flex-row">
          <Skeleton className="h-96 w-full rounded-2xl lg:w-64" />
          <div className="grid flex-1 grid-cols-1 gap-4 xl:grid-cols-12">
            <Skeleton className="h-96 w-full rounded-2xl xl:col-span-7" />
            <Skeleton className="h-80 w-full rounded-2xl xl:col-span-5" />
          </div>
        </div>
      </div>
    );
  }

  const fullName = `${form.firstName} ${form.lastName}`.trim() || 'Account';
  const orgType = user?.orgType ?? 'platform';
  const workMeta = WORK_SECTION[persona.kind];

  const navItems: {
    id: ProfileSection;
    label: string;
    subtitle: string;
    icon: typeof UserIcon;
  }[] = [
    {
      id: 'profile',
      label: 'Profile',
      subtitle: 'Personal info, password & theme',
      icon: UserIcon,
    },
    {
      id: 'company',
      label: 'Company & access',
      subtitle: 'Organization, role & permissions',
      icon: Building2,
    },
  ];

  const startEditingProfile = () => {
    setSaved(false);
    setSaveError(null);
    setEditingProfile(true);
  };

  const cancelProfileEdits = () => {
    setDraft({});
    setEditingProfile(false);
    setSaveError(null);
  };

  const saveProfile = async () => {
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setSaveError('First and last name are required.');
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      const updated = await profileService.update({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim() || undefined,
        department: form.department.trim() || undefined,
        location: form.location.trim() || undefined,
        timezone: form.timezone.trim() || undefined,
        bio: form.bio.trim() || undefined,
      });

      updateUser({
        ...updated,
        department: form.department.trim() || undefined,
        location: form.location.trim() || undefined,
        timezone: form.timezone.trim() || undefined,
        bio: form.bio.trim() || undefined,
      });

      setDraft({});
      setEditingProfile(false);
      setSaved(true);
      toast.success('Profile updated');
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Failed to update profile details.'
      );
    } finally {
      setSaving(false);
    }
  };

  const startEditingPw = () => {
    setPwMessage(null);
    setEditingPw(true);
  };

  const cancelPasswordEdits = () => {
    setPw({ current: '', next: '', confirm: '' });
    setEditingPw(false);
    setShowPw({ current: false, next: false, confirm: false });
    setPwMessage(null);
  };

  const submitPassword = async () => {
    if (!pw.current.trim()) {
      setPwMessage({ text: 'Enter your current password.', ok: false });
      return;
    }
    if (pw.next.length < 12) {
      setPwMessage({
        text: 'New password must be at least 12 characters.',
        ok: false,
      });
      return;
    }
    if (pw.next !== pw.confirm) {
      setPwMessage({ text: 'Passwords do not match.', ok: false });
      return;
    }

    setSavingPw(true);
    setPwMessage(null);
    try {
      await authService.changePassword(pw.current, pw.next);
      setPw({ current: '', next: '', confirm: '' });
      setEditingPw(false);
      setShowPw({ current: false, next: false, confirm: false });
      setPwMessage({ text: 'Password updated successfully.', ok: true });
      toast.success('Password updated');
    } catch (err) {
      setPwMessage({
        text: err instanceof Error ? err.message : 'Failed to update password.',
        ok: false,
      });
    } finally {
      setSavingPw(false);
    }
  };

  const eyeToggleButton = (
    field: 'current' | 'next' | 'confirm',
    label: string
  ) => {
    if (!editingPw) return null;
    return (
      <button
        type="button"
        onClick={() =>
          setShowPw((s) => ({
            ...s,
            [field]: !s[field],
          }))
        }
        aria-label={showPw[field] ? `Hide ${label}` : `Show ${label}`}
        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-(--text-muted) transition-colors hover:bg-(--surface-secondary) hover:text-(--text-primary)"
      >
        {showPw[field] ? <EyeOff size={14} /> : <Eye size={14} />}
      </button>
    );
  };

  return (
    <div className="w-full space-y-4">
      {/* Compact Header */}
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-(--text-primary) sm:text-2xl">
            Account &amp; Profile
          </h1>
          <p className="text-xs text-(--text-secondary) sm:text-sm">
            Forms are locked by default. Click a section&apos;s edit icon to
            unlock editable fields.
          </p>
        </div>
      </header>

      {/* Unified Left Identity + Nav Rail / Right Content */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        <aside className="w-full shrink-0 space-y-3 lg:sticky lg:top-6 lg:w-64">
          {/* Compact Identity Card */}
          <Card className="rounded-2xl border-0 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--primary)_10%,var(--surface))_0%,var(--surface)_100%)] p-4 text-center shadow-[0_4px_20px_-4px_rgba(15,23,42,0.08),0_1px_3px_rgba(15,23,42,0.05)]">
            <div className="flex flex-col items-center">
              <ChangePhotoDialog fullName={fullName}>
                <button
                  type="button"
                  aria-label="Change profile photo"
                  className="group relative cursor-pointer"
                >
                  <span className="block rounded-full shadow-sm">
                    <UserAvatar
                      name={fullName}
                      src={user?.avatarUrl}
                      size={74}
                    />
                  </span>
                  <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/45 text-white opacity-0 transition-opacity group-hover:opacity-100">
                    <Camera size={18} />
                  </span>
                </button>
              </ChangePhotoDialog>

              <p className="mt-2.5 max-w-full truncate text-sm font-bold text-(--text-primary)">
                {fullName}
              </p>
              <p className="mt-0.5 max-w-full truncate text-xs text-(--text-secondary)">
                {form.department || persona.displayRole}
              </p>
              <p className="mt-0.5 max-w-full truncate text-[11px] text-(--text-muted)">
                {form.email || '—'}
              </p>

              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[color-mix(in_srgb,var(--primary)_11%,var(--surface))] px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  {persona.roleLabel}
                </span>
                {user?.organizationName && (
                  <span className="max-w-full truncate rounded-full bg-(--surface-secondary) px-2.5 py-0.5 text-[11px] font-medium text-(--text-secondary)">
                    {user.organizationName}
                  </span>
                )}
              </div>
            </div>
          </Card>

          {/* Vertical Section Menu */}
          <Card className="rounded-2xl border-0 bg-surface p-1.5 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.08),0_1px_3px_rgba(15,23,42,0.05)]">
            <nav aria-label="Profile sections" className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSection(item.id)}
                    className={cn(
                      'flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-all',
                      active
                        ? 'bg-[color-mix(in_srgb,var(--primary)_11%,transparent)]'
                        : 'hover:bg-(--surface-hover)'
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors',
                        active
                          ? 'bg-primary text-white shadow-xs'
                          : 'bg-(--surface-secondary) text-(--text-secondary)'
                      )}
                    >
                      <Icon size={15} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          'truncate text-sm leading-tight',
                          active
                            ? 'font-semibold text-(--text-primary)'
                            : 'font-medium text-(--text-primary)'
                        )}
                      >
                        {item.label}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-(--text-secondary)">
                        {item.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </nav>
          </Card>
        </aside>

        {/* Right Content Area */}
        <main className="min-w-0 flex-1 space-y-4">
          {activeSection === 'profile' && (
            <>
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-stretch">
                {/* Card 1: Profile Form inside Grey Shaded Container */}
                <div className="flex flex-col xl:col-span-7">
                  <SectionShell
                    className="flex-1"
                    icon={UserIcon}
                    title="Your profile"
                    description="How you appear on work orders, schedules, and activity logs."
                    action={
                      editingProfile ? (
                        <button
                          type="button"
                          onClick={cancelProfileEdits}
                          disabled={saving}
                          title="Cancel and lock form"
                          aria-label="Cancel profile edits"
                          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-(--surface-secondary) px-3 text-xs font-medium text-(--text-secondary) transition-colors hover:text-(--text-primary)"
                        >
                          <X size={13} />
                          Cancel
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={startEditingProfile}
                          title="Unlock profile form to edit"
                          aria-label="Edit profile"
                          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-[color-mix(in_srgb,var(--primary)_11%,var(--surface))] px-3.5 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
                        >
                          <Pencil size={13} />
                          Edit
                        </button>
                      )
                    }
                  >
                    <div className="form-fields flex-1 space-y-3.5 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-4 sm:p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-(--text-secondary)">
                          Personal &amp; Contact Information
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-(--text-muted)">
                          <Lock size={11} />
                          {editingProfile
                            ? 'Editable fields unlocked'
                            : 'Form locked'}
                        </span>
                      </div>

                      <div className="grid gap-3.5 sm:grid-cols-2">
                        <FormField label="First name" required>
                          <LockableInput
                            aria-label="First name"
                            value={form.firstName}
                            locked={!editingProfile}
                            onChange={(e) =>
                              setDraft((d) => ({
                                ...d,
                                firstName: e.target.value,
                              }))
                            }
                          />
                        </FormField>

                        <FormField label="Last name" required>
                          <LockableInput
                            aria-label="Last name"
                            value={form.lastName}
                            locked={!editingProfile}
                            onChange={(e) =>
                              setDraft((d) => ({
                                ...d,
                                lastName: e.target.value,
                              }))
                            }
                          />
                        </FormField>

                        <FormField
                          label="Work email"
                          required
                          hint="Managed by login identity — cannot be modified."
                        >
                          <LockableInput
                            type="email"
                            aria-label="Work email"
                            value={form.email}
                            blocked
                          />
                        </FormField>

                        <FormField
                          label="Assigned role"
                          required
                          hint="Assigned by organization administrator."
                        >
                          <LockableInput
                            aria-label="Assigned role"
                            value={persona.roleLabel}
                            blocked
                          />
                        </FormField>

                        <FormField label="Phone">
                          <LockableInput
                            aria-label="Phone"
                            value={form.phone}
                            placeholder="e.g. +1 (555) 012-3456"
                            locked={!editingProfile}
                            onChange={(e) =>
                              setDraft((d) => ({
                                ...d,
                                phone: e.target.value,
                              }))
                            }
                          />
                        </FormField>

                        <FormField label="Job title / Department">
                          <LockableInput
                            aria-label="Job title or Department"
                            value={form.department}
                            placeholder={persona.displayRole}
                            locked={!editingProfile}
                            onChange={(e) =>
                              setDraft((d) => ({
                                ...d,
                                department: e.target.value,
                              }))
                            }
                          />
                        </FormField>

                        <FormField label="Location">
                          <LockableInput
                            aria-label="Location"
                            value={form.location}
                            placeholder="e.g. Austin, TX"
                            locked={!editingProfile}
                            onChange={(e) =>
                              setDraft((d) => ({
                                ...d,
                                location: e.target.value,
                              }))
                            }
                          />
                        </FormField>

                        <FormField label="Timezone">
                          <LockableInput
                            aria-label="Timezone"
                            value={form.timezone}
                            placeholder="e.g. America/Chicago"
                            locked={!editingProfile}
                            onChange={(e) =>
                              setDraft((d) => ({
                                ...d,
                                timezone: e.target.value,
                              }))
                            }
                          />
                        </FormField>
                      </div>

                      <FormField label="About">
                        <LockableTextarea
                          aria-label="About"
                          rows={2}
                          value={form.bio}
                          placeholder="Short role summary visible to dispatchers and team members"
                          locked={!editingProfile}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              bio: e.target.value,
                            }))
                          }
                          className="min-h-16 resize-none"
                        />
                      </FormField>
                    </div>

                    {saveError && (
                      <div className="mt-3 rounded-xl bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] px-3 py-2 text-xs text-danger">
                        {saveError}
                      </div>
                    )}

                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
                      <div className="text-xs text-(--text-secondary)">
                        {saved ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-success">
                            <Check size={14} />
                            Changes saved
                          </span>
                        ) : editingProfile ? (
                          'Save changes to lock the form again.'
                        ) : (
                          'Click Edit to unlock editable fields.'
                        )}
                      </div>

                      {editingProfile && (
                        <Button
                          size="sm"
                          onClick={() => void saveProfile()}
                          loading={saving}
                          disabled={saving}
                          className="rounded-full px-5"
                        >
                          Save changes
                        </Button>
                      )}
                    </div>
                  </SectionShell>
                </div>

                {/* Card 2: Password Form inside Grey Shaded Container */}
                <div className="flex flex-col xl:col-span-5">
                  <SectionShell
                    className="flex-1"
                    icon={Lock}
                    title="Password"
                    description="Locked by default. Unlock to update your account password."
                    action={
                      editingPw ? (
                        <button
                          type="button"
                          onClick={cancelPasswordEdits}
                          disabled={savingPw}
                          title="Cancel and lock password form"
                          aria-label="Cancel password edits"
                          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-(--surface-secondary) px-3 text-xs font-medium text-(--text-secondary) transition-colors hover:text-(--text-primary)"
                        >
                          <X size={13} />
                          Cancel
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={startEditingPw}
                          title="Unlock password form"
                          aria-label="Edit password"
                          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-[color-mix(in_srgb,var(--primary)_11%,var(--surface))] px-3.5 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
                        >
                          <Pencil size={13} />
                          Edit
                        </button>
                      )
                    }
                  >
                    <div className="form-fields flex flex-1 flex-col justify-between space-y-3.5 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-4 sm:p-5">
                      <div className="space-y-3.5">
                        <FormField label="Current password" required>
                          <LockableInput
                            aria-label="Current password"
                            type={showPw.current ? 'text' : 'password'}
                            placeholder={
                              editingPw
                                ? 'Enter current password'
                                : '••••••••••••'
                            }
                            value={pw.current}
                            locked={!editingPw}
                            trailingAction={eyeToggleButton(
                              'current',
                              'current password'
                            )}
                            onChange={(e) =>
                              setPw({ ...pw, current: e.target.value })
                            }
                          />
                        </FormField>

                        <div className="space-y-3.5">
                          <FormField label="New password" required>
                            <LockableInput
                              aria-label="New password"
                              type={showPw.next ? 'text' : 'password'}
                              placeholder={
                                editingPw
                                  ? 'Min. 12 characters'
                                  : '••••••••••••'
                              }
                              value={pw.next}
                              locked={!editingPw}
                              trailingAction={eyeToggleButton(
                                'next',
                                'new password'
                              )}
                              onChange={(e) =>
                                setPw({ ...pw, next: e.target.value })
                              }
                            />
                          </FormField>

                          <FormField label="Repeat new password" required>
                            <LockableInput
                              aria-label="Repeat new password"
                              type={showPw.confirm ? 'text' : 'password'}
                              placeholder={
                                editingPw
                                  ? 'Re-enter new password'
                                  : '••••••••••••'
                              }
                              value={pw.confirm}
                              locked={!editingPw}
                              trailingAction={eyeToggleButton(
                                'confirm',
                                'confirmation password'
                              )}
                              onChange={(e) =>
                                setPw({ ...pw, confirm: e.target.value })
                              }
                            />
                          </FormField>
                        </div>
                      </div>

                      {/* Borderless Strength Meter & Checklist Card */}
                      <div className="space-y-2.5 rounded-xl bg-surface p-3.5 shadow-2xs">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-(--text-secondary)">
                            Password strength
                          </span>
                          <span className="font-semibold text-(--text-primary)">
                            {passwordChecks.strength.label}
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-(--surface-secondary)">
                          <div
                            className={cn(
                              'h-full rounded-full transition-all duration-300',
                              passwordChecks.strength.barClass
                            )}
                            style={{
                              width: `${passwordChecks.strength.pct}%`,
                            }}
                          />
                        </div>

                        <div className="grid gap-1.5 pt-0.5 sm:grid-cols-2">
                          {passwordChecks.checks.map((item) => (
                            <div
                              key={item.id}
                              className={cn(
                                'flex items-center gap-2 text-xs transition-colors',
                                item.met
                                  ? 'font-medium text-(--text-primary)'
                                  : 'text-(--text-secondary)'
                              )}
                            >
                              <span
                                className={cn(
                                  'flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-colors',
                                  item.met
                                    ? 'bg-[color-mix(in_srgb,var(--success)_16%,transparent)] text-success'
                                    : 'bg-(--surface-secondary) text-(--text-muted)'
                                )}
                              >
                                {item.met ? (
                                  <Check size={10} />
                                ) : (
                                  <Minus size={10} />
                                )}
                              </span>
                              <span>{item.label}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        {pwMessage ? (
                          <span
                            className={cn(
                              'text-xs font-medium',
                              pwMessage.ok ? 'text-success' : 'text-danger'
                            )}
                          >
                            {pwMessage.text}
                          </span>
                        ) : (
                          <span className="text-xs text-(--text-secondary)">
                            {editingPw
                              ? 'Enter your current and new password to save.'
                              : 'Click Edit to unlock password fields.'}
                          </span>
                        )}
                      </div>

                      {editingPw && (
                        <Button
                          size="sm"
                          onClick={() => void submitPassword()}
                          loading={savingPw}
                          disabled={savingPw}
                          leftIcon={<Lock size={13} />}
                          className="rounded-full px-5"
                        >
                          Update password
                        </Button>
                      )}
                    </div>
                  </SectionShell>
                </div>
              </div>

              <SectionShell
                icon={Sun}
                title="Appearance"
                description="Preview and choose how FieldOps renders across full workspaces, dispatch boards, and forms."
              >
                <div className="rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    {[
                      {
                        value: 'light' as const,
                        label: 'Light mode',
                        hint: 'Bright high-contrast surfaces for daylight field & dispatch use',
                        icon: Sun,
                      },
                      {
                        value: 'dark' as const,
                        label: 'Dark mode',
                        hint: 'Low-glare dark workspace optimized for control rooms & night shifts',
                        icon: Moon,
                      },
                    ].map((opt) => {
                      const active = theme === opt.value;
                      const Icon = opt.icon;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={(e) =>
                            switchThemeWithTransition(opt.value, e)
                          }
                          className={cn(
                            'flex cursor-pointer flex-col gap-3 rounded-2xl bg-surface p-3.5 text-left transition-all',
                            active
                              ? 'shadow-sm ring-2 ring-primary'
                              : 'shadow-xs hover:shadow-md'
                          )}
                        >
                          <ThemeFullPagePreview mode={opt.value} />

                          <div className="flex items-center justify-between gap-2 px-0.5">
                            <div>
                              <p className="flex items-center gap-1.5 text-sm font-semibold text-(--text-primary)">
                                <Icon
                                  size={15}
                                  className={
                                    active
                                      ? 'text-primary'
                                      : 'text-(--text-secondary)'
                                  }
                                />
                                {opt.label}
                              </p>
                              <p className="mt-0.5 text-xs text-(--text-secondary)">
                                {opt.hint}
                              </p>
                            </div>
                            {active && (
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                                <Check size={12} />
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </SectionShell>
            </>
          )}

          {activeSection === 'company' && (
            <div className="space-y-4">
              <SectionShell
                icon={Building2}
                title={workMeta.title}
                description={workMeta.description}
                action={
                  persona.isOrgAdmin && orgType !== 'platform' ? (
                    <EditOrganizationDrawer
                      trigger={
                        <button
                          type="button"
                          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-[color-mix(in_srgb,var(--primary)_11%,var(--surface))] px-3.5 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
                        >
                          <Pencil size={13} />
                          Edit organization
                        </button>
                      }
                    />
                  ) : undefined
                }
              >
                <ProfileWorkCard persona={persona} />
              </SectionShell>

              <SectionShell
                icon={Shield}
                title="Role & access"
                description="Permissions, verification status, and workspaces this account can reach."
              >
                <ProfileAccessCard persona={persona} />
              </SectionShell>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
