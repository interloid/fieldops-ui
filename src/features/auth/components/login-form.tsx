'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Building2,
  ChevronDown,
  ChevronUp,
  Headphones,
  LogIn,
  ShieldCheck,
  UserCheck,
  Wrench,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/store/auth-store';

import { defaultRouteForRole } from '../roles';
import { loginSchema, type LoginInput } from '../schemas';
import { PasswordInput } from './password-input';
import { useLogin } from '../hooks';

const DEMO_ACCOUNTS = [
  {
    id: 'operator-admin',
    label: 'Operator Admin',
    subtitle: 'Team, dispatch, settings',
    email: 'operator.admin@fieldops360.site',
    password: 'Password123!',
    icon: Building2,
    tone: 'text-emerald-600 bg-emerald-500/10',
  },
  {
    id: 'manager',
    label: 'Manager',
    subtitle: 'Queue, SLAs, schedule',
    email: 'manager@fieldops360.site',
    password: 'Password123!',
    icon: Headphones,
    tone: 'text-violet-600 bg-violet-500/10',
  },
  {
    id: 'dispatcher',
    label: 'Dispatcher',
    subtitle: 'Dispatch board & crew',
    email: 'dispatcher@fieldops360.site',
    password: 'Password123!',
    icon: Headphones,
    tone: 'text-indigo-600 bg-indigo-500/10',
  },
  {
    id: 'technician',
    label: 'Technician',
    subtitle: 'Field jobs & updates',
    email: 'technician@fieldops360.site',
    password: 'Password123!',
    icon: Wrench,
    tone: 'text-sky-600 bg-sky-500/10',
  },
  {
    id: 'customer-admin',
    label: 'Customer Admin',
    subtitle: 'Requests & locations',
    email: 'customer.admin@fieldops360.site',
    password: 'Password123!',
    icon: UserCheck,
    tone: 'text-amber-600 bg-amber-500/10',
  },
  {
    id: 'platform-admin',
    label: 'Platform Admin',
    subtitle: 'All workspaces',
    email: 'platform.admin@fieldops360.site',
    password: 'Password123!',
    icon: ShieldCheck,
    tone: 'text-slate-600 bg-slate-500/10',
    fullWidth: true,
  },
] as const;

export function LoginForm({ onSwitch }: { readonly onSwitch?: () => void }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useAuthStore((s) => s.login);
  const [showDemoDetails, setShowDemoDetails] = useState(false);

  const loginMutation = useLogin();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', remember: true },
  });

  const handleDemoSignIn = async (email: string, password: string) => {
    setValue('email', email);
    setValue('password', password);
    setValue('remember', true);
    await onSubmit({ email, password, remember: true });
  };

  const onSubmit = async (values: LoginInput) => {
    const session = await loginMutation.mutateAsync(values);
    login(session);
    const from = searchParams.get('from');
    const dest =
      from && from.startsWith('/') && !from.startsWith('/login')
        ? from
        : defaultRouteForRole(session.role ?? 'admin', session.user.orgType);
    router.push(dest);
  };

  return (
    <div className="space-y-7">
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
            <LogIn size={20} />
          </span>
          <h2 className="text-2xl font-bold text-(--text-primary)">
            Welcome back
          </h2>
        </div>
        <p className="text-sm text-(--text-secondary)">
          Sign in to your FieldOps workspace.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        {loginMutation.error && (
          <div className="rounded-xl border border-[color-mix(in_srgb,var(--danger)_40%,transparent)] bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] px-4 py-3 text-sm text-danger">
            {loginMutation.error?.message}
          </div>
        )}

        <FormField
          label="Email"
          htmlFor="email"
          required
          error={errors.email?.message}
        >
          <Input
            id="email"
            type="email"
            placeholder="you@company.com"
            autoComplete="email"
            {...register('email')}
          />
        </FormField>

        <FormField
          label="Password"
          htmlFor="password"
          required
          error={errors.password?.message}
        >
          <PasswordInput
            id="password"
            placeholder="Your Password"
            autoComplete="current-password"
            {...register('password')}
          />
        </FormField>

        <div className="flex items-center justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-(--text-secondary)">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-(--border) accent-primary"
              {...register('remember')}
            />
            Remember me
          </label>
          <Link
            href="/forgot-password"
            className="text-sm font-medium text-primary hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          loading={loginMutation.isPending}
          className="w-full"
          size="md"
        >
          Sign in
        </Button>
      </form>

      {/* Temporary Demo Quick Sign-in Widget */}
      <div className="rounded-2xl border border-(--border-subtle) bg-(--surface-muted)/50 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-(--text-primary)">
            Explore a demo account
          </span>
          <span className="text-[11px] text-(--text-secondary)">
            One click, no sign-up
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {DEMO_ACCOUNTS.map((acc) => {
            const Icon = acc.icon;
            return (
              <button
                key={acc.id}
                type="button"
                disabled={loginMutation.isPending}
                onClick={() => void handleDemoSignIn(acc.email, acc.password)}
                className={`flex items-center gap-2.5 rounded-xl border border-(--border-subtle) bg-surface p-2.5 text-left transition-all hover:border-primary/40 hover:shadow-xs cursor-pointer disabled:opacity-50 ${
                  'fullWidth' in acc && acc.fullWidth ? 'col-span-2' : ''
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${acc.tone}`}
                >
                  <Icon size={15} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-(--text-primary)">
                    {acc.label}
                  </p>
                  <p className="truncate text-[11px] text-(--text-secondary)">
                    {acc.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowDemoDetails((v) => !v)}
          className="flex w-full items-center justify-center gap-1 pt-0.5 text-[11px] font-medium text-(--text-secondary) hover:text-(--text-primary) cursor-pointer"
        >
          <span>View sign-in details</span>
          {showDemoDetails ? (
            <ChevronUp size={12} />
          ) : (
            <ChevronDown size={12} />
          )}
        </button>

        {showDemoDetails && (
          <div className="rounded-xl border border-(--border-subtle) bg-surface p-2.5 space-y-1 text-[11px] text-(--text-secondary)">
            {DEMO_ACCOUNTS.map((acc) => (
              <div key={acc.id} className="flex justify-between gap-2">
                <span className="font-medium text-(--text-primary)">
                  {acc.label}
                </span>
                <span className="truncate font-mono">{acc.email}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-center text-sm text-(--text-secondary)">
        Don’t have an account?{' '}
        {onSwitch ? (
          <button
            type="button"
            onClick={onSwitch}
            className="font-medium text-primary hover:underline"
          >
            Create one
          </button>
        ) : (
          <Link
            href="/register"
            className="font-medium text-primary hover:underline"
          >
            Create one
          </Link>
        )}
      </p>
    </div>
  );
}
