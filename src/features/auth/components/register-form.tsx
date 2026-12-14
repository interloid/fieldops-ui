'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    Building2,
    ClipboardList,
    MailCheck,
    MapPin,
    Network,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { FormField, FormSelect } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/cn';
import {
    CATEGORY_LABELS,
    SERVICE_CATEGORIES,
    type ServiceCategory,
} from '@/features/operators/data/operators';
import { casesService } from '@/services/cases.service';
import { useAuthStore } from '@/store/auth-store';

import { registerSchema, type RegisterInput } from '../schemas';
import { OtpInput } from './otp-input';
import { PasswordInput } from './password-input';
import { useRegister, useSendOtp, useVerifyOtp } from '../hooks';

type OrgType = 'customer' | 'operator';
type StepKey = 'account' | 'verify' | 'location' | 'coverage' | 'request';

const STEP_META: Record<StepKey, { label: string; Icon: LucideIcon }> = {
    account: { label: 'Account', Icon: Building2 },
    verify: { label: 'Verify email', Icon: MailCheck },
    location: { label: 'Location', Icon: MapPin },
    coverage: { label: 'Coverage', Icon: Network },
    request: { label: 'First request', Icon: ClipboardList },
};

// Onboarding differs by account kind: a customer sets up a site + first
// request; an operator declares the service coverage it can be dispatched for.
const FLOWS: Record<OrgType, StepKey[]> = {
    customer: ['account', 'verify', 'location', 'request'],
    operator: ['account', 'verify', 'coverage'],
};

// Fields validated before leaving the account step.
const STEP_1_FIELDS = [
    'firstName',
    'lastName',
    'organizationName',
    'email',
    'password',
    'confirmPassword',
    'acceptTerms',
] as const;

const ORG_TYPES: { value: OrgType; title: string }[] = [
    { value: 'customer', title: 'Customer' },
    { value: 'operator', title: 'Operator' },
];

export function RegisterForm({ onSwitch }: { readonly onSwitch?: () => void }) {
    const router = useRouter();
    const login = useAuthStore((s) => s.login);
    // 0-based index into the active flow's step list.
    const [stepIndex, setStepIndex] = useState(0);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [geoStatus, setGeoStatus] = useState<
        'idle' | 'loading' | 'success' | 'error'
    >('idle');

    // Email verification (OTP)
    const [otp, setOtp] = useState('');
    const [otpError, setOtpError] = useState<string | null>(null);

    const sendOtpMutation = useSendOtp();
    const verifyOtpMutation = useVerifyOtp();
    const registerMutation = useRegister();

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        trigger,
        control,
        formState: { errors },
    } = useForm<RegisterInput>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            orgType: 'customer',
            firstName: '',
            lastName: '',
            organizationName: '',
            email: '',
            password: '',
            confirmPassword: '',
            categories: [],
            region: '',
            address: '',
            city: '',
            requestType: 'Installation',
            requestPriority: 'Medium',
            requestSubject: '',
            requestDescription: '',
        },
    });

    const orgType: OrgType = watch('orgType') ?? 'customer';
    const steps = FLOWS[orgType];
    const stepKey = steps[Math.min(stepIndex, steps.length - 1)];

    const latitude = watch('latitude');
    const longitude = watch('longitude');
    const categories = watch('categories') ?? [];

    const toggleCategory = (cat: ServiceCategory) => {
        const next = categories.includes(cat)
            ? categories.filter((c) => c !== cat)
            : [...categories, cat];
        setValue('categories', next, { shouldValidate: false });
    };

    const captureLocation = () => {
        if (!('geolocation' in navigator)) {
            setGeoStatus('error');
            return;
        }
        setGeoStatus('loading');
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setValue('latitude', pos.coords.latitude);
                setValue('longitude', pos.coords.longitude);
                setGeoStatus('success');
            },
            () => setGeoStatus('error'),
            { enableHighAccuracy: true, timeout: 10000 },
        );
    };

    const email = watch('email');

    // Step 1 → send a verification code to the email, then advance to verify.
    const goToVerify = async () => {
        const valid = await trigger(STEP_1_FIELDS);
        if (!valid) return;
        setError(null);
        setOtpError(null);
        try {
            await sendOtpMutation.mutateAsync(email);
            setOtp('');
            setStepIndex(1);
        } catch (e) {
            setError(
                e instanceof Error ? e.message : 'Could not send code',
            );
        }
    };

    const resendOtp = async () => {
        setOtpError(null);
        try {
            await sendOtpMutation.mutateAsync(email);
            setOtp('');
        } catch (e) {
            setOtpError(e instanceof Error ? e.message : 'Could not resend');
        }
    };

    // Step 2 → validate the code (without consuming) before moving on.
    const verifyEmail = async (code = otp) => {
        if (code.length !== 6) return;
        setOtpError(null);
        try {
            await verifyOtpMutation.mutateAsync({ email, otp: code });
            setStepIndex(2);
        } catch (e) {
            setOtpError(
                e instanceof Error ? e.message : 'Invalid code',
            );
        }
    };

    const finish = async (values: RegisterInput) => {
        if (
            values.orgType === 'operator' &&
            (values.categories?.length ?? 0) === 0
        ) {
            setError('Select at least one service category.');
            return;
        }
        setSubmitting(true);
        setError(null);
        try {
            const session = await registerMutation.mutateAsync(values);
            login(session);

            // Customer only — optionally file the first request. Non-fatal.
            if (
                values.orgType === 'customer' &&
                values.requestSubject?.trim()
            ) {
                try {
                    await casesService.create('', {
                        subject: values.requestSubject,
                        description: values.requestDescription ?? '',
                        serviceType: values.requestType ?? 'Installation',
                        priority: values.requestPriority ?? 'Medium',
                        location: [values.address, values.city]
                            .filter(Boolean)
                            .join(', '),
                    });
                } catch {
                    // Ignore — the account is created; they can file it later.
                }
            }
            router.push('/dashboard');
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Registration failed');
            setSubmitting(false);
            setStepIndex(0);
        }
    };

    const heading = STEP_META[stepKey];

    return (
        <div className="space-y-6">
            {/* Header + step indicator */}
            <div className="space-y-4">
                <div className="space-y-3">
                    <div className="flex items-center gap-3">
                        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                            <heading.Icon size={20} />
                        </span>
                        <h2 className="text-2xl font-bold text-(--text-primary)">
                            {stepKey === 'account' && 'Create your account'}
                            {stepKey === 'verify' && 'Verify your email'}
                            {stepKey === 'location' && 'Add your HQ location'}
                            {stepKey === 'coverage' && 'Your service coverage'}
                            {stepKey === 'request' && 'File your first request'}
                        </h2>
                    </div>
                    <p className="text-sm text-(--text-secondary)">
                        {stepKey === 'account' &&
                            'Set up your organization’s FieldOps workspace.'}
                        {stepKey === 'verify' &&
                            'Enter the 6-digit code we sent to your email.'}
                        {stepKey === 'location' &&
                            'Optional — helps place jobs on the dispatch map.'}
                        {stepKey === 'coverage' &&
                            'What you service and where — used to route jobs to you.'}
                        {stepKey === 'request' &&
                            'Optional — installation, repair, or another service.'}
                    </p>
                </div>

                <div className="flex items-center justify-center gap-2">
                    {steps.map((key, i) => (
                        <div key={key} className="flex items-center gap-2">
                            <div
                                className={cn(
                                    'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors',
                                    stepIndex >= i
                                        ? 'bg-primary text-white'
                                        : 'bg-[color-mix(in_srgb,var(--text-secondary)_15%,transparent)] text-(--text-secondary)',
                                )}
                            >
                                {i + 1}
                            </div>
                            {i < steps.length - 1 && (
                                <div
                                    className={cn(
                                        'h-0.5 w-10 rounded transition-colors',
                                        stepIndex > i
                                            ? 'bg-primary'
                                            : 'bg-[color-mix(in_srgb,var(--text-secondary)_15%,transparent)]',
                                    )}
                                />
                            )}
                        </div>
                    ))}
                </div>
            </div>

            <form onSubmit={handleSubmit(finish)} className="space-y-4">
                {error && (
                    <div className="rounded-xl border border-[color-mix(in_srgb,var(--danger)_40%,transparent)] bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] px-4 py-3 text-sm text-danger">
                        {error}
                    </div>
                )}

                {/* ---------- Step: account + organization ---------- */}
                {stepKey === 'account' && (
                    <>
                        {/* Account kind — compact radio group */}
                        <fieldset>
                            <legend className="mb-1.5 text-sm font-medium text-(--text-primary)">
                                Account type
                            </legend>
                            <div className="flex flex-wrap gap-4">
                                {ORG_TYPES.map((opt) => (
                                    <label
                                        key={opt.value}
                                        className="flex cursor-pointer items-center gap-2 text-sm text-(--text-primary)"
                                    >
                                        <input
                                            type="radio"
                                            value={opt.value}
                                            checked={orgType === opt.value}
                                            onChange={() =>
                                                setValue('orgType', opt.value)
                                            }
                                            className="h-4 w-4 accent-primary"
                                        />
                                        {opt.title}
                                    </label>
                                ))}
                            </div>
                        </fieldset>

                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                label="First Name"
                                htmlFor="firstName"
                                required
                                error={errors.firstName?.message}
                            >
                                <Input id="firstName" {...register('firstName')} />
                            </FormField>
                            <FormField
                                label="Last Name"
                                htmlFor="lastName"
                                required
                                error={errors.lastName?.message}
                            >
                                <Input id="lastName" {...register('lastName')} />
                            </FormField>
                        </div>

                        <FormField
                            label={
                                orgType === 'operator'
                                    ? 'Service company'
                                    : 'Company / organization'
                            }
                            htmlFor="organizationName"
                            required
                            error={errors.organizationName?.message}
                        >
                            <Input
                                id="organizationName"
                                placeholder={
                                    orgType === 'operator'
                                        ? 'CoolAir HVAC Services'
                                        : 'Acme Beverages'
                                }
                                {...register('organizationName')}
                            />
                        </FormField>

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

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FormField
                                label="Password"
                                htmlFor="password"
                                required
                                error={errors.password?.message}
                            >
                                <PasswordInput
                                    id="password"
                                    autoComplete="new-password"
                                    {...register('password')}
                                />
                            </FormField>
                            <FormField
                                label="Confirm Password"
                                htmlFor="confirmPassword"
                                required
                                error={errors.confirmPassword?.message}
                            >
                                <PasswordInput
                                    id="confirmPassword"
                                    autoComplete="new-password"
                                    {...register('confirmPassword')}
                                />
                            </FormField>
                        </div>

                        <div className="space-y-1">
                            <label className="flex cursor-pointer items-start gap-2 text-sm text-(--text-secondary)">
                                <input
                                    type="checkbox"
                                    className="mt-0.5 h-4 w-4 rounded border-(--border) accent-primary"
                                    {...register('acceptTerms')}
                                />
                                <span>
                                    I agree to the{' '}
                                    <span className="font-medium text-primary">
                                        Terms of Service
                                    </span>{' '}
                                    and{' '}
                                    <span className="font-medium text-primary">
                                        Privacy Policy
                                    </span>
                                    .
                                </span>
                            </label>
                            {errors.acceptTerms && (
                                <p className="text-xs text-danger">
                                    {errors.acceptTerms.message}
                                </p>
                            )}
                        </div>

                        <Button
                            type="button"
                            onClick={goToVerify}
                            loading={sendOtpMutation.isPending}
                            className="w-full"
                            size="md"
                        >
                            Continue
                        </Button>
                    </>
                )}

                {/* ---------- Step: verify email (OTP) ---------- */}
                {stepKey === 'verify' && (
                    <div className="space-y-5">
                        <p className="text-center text-sm text-(--text-secondary)">
                            Sent to{' '}
                            <span className="font-medium text-(--text-primary)">
                                {email}
                            </span>
                        </p>

                        <OtpInput
                            value={otp}
                            onChange={setOtp}
                            onComplete={(code) => verifyEmail(code)}
                            autoFocus
                            disabled={verifyOtpMutation.isPending}
                        />

                        {otpError && (
                            <p className="text-center text-sm text-danger">
                                {otpError}
                            </p>
                        )}

                        <div className="flex gap-3">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setStepIndex(0)}
                                size="md"
                            >
                                Back
                            </Button>
                            <Button
                                type="button"
                                onClick={() => verifyEmail()}
                                loading={verifyOtpMutation.isPending}
                                disabled={otp.length !== 6}
                                className="flex-1"
                                size="md"
                            >
                                Verify &amp; continue
                            </Button>
                        </div>
                        <button
                            type="button"
                            onClick={resendOtp}
                            disabled={sendOtpMutation.isPending}
                            className="w-full text-center text-sm font-medium text-(--text-secondary) hover:text-primary disabled:opacity-50"
                        >
                            {sendOtpMutation.isPending ? 'Sending…' : 'Resend code'}
                        </button>
                    </div>
                )}

                {/* ---------- Step: location (customer) ---------- */}
                {stepKey === 'location' && (
                    <>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
                            <FormField label="HQ Address" htmlFor="address">
                                <Input
                                    id="address"
                                    placeholder="12 Industrial Area"
                                    {...register('address')}
                                />
                            </FormField>
                            <button
                                type="button"
                                onClick={captureLocation}
                                className="flex h-10 items-center justify-center gap-2 rounded-lg border border-(--border) px-4 text-sm font-medium text-(--text-primary) transition-colors hover:border-primary hover:text-primary"
                            >
                                <MapPin size={15} />
                                {geoStatus === 'loading'
                                    ? 'Locating…'
                                    : 'Use my location'}
                            </button>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FormField label="City" htmlFor="city">
                                <Input
                                    id="city"
                                    placeholder="Mumbai"
                                    {...register('city')}
                                />
                            </FormField>
                            <FormField label="Coordinates" htmlFor="coords">
                                <Input
                                    id="coords"
                                    readOnly
                                    placeholder="Tap “Use my location”"
                                    value={
                                        latitude != null && longitude != null
                                            ? `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`
                                            : ''
                                    }
                                />
                            </FormField>
                        </div>
                        {geoStatus === 'success' && (
                            <p className="-mt-2 text-xs text-primary">
                                Location captured. It’ll be saved as your HQ.
                            </p>
                        )}
                        {geoStatus === 'error' && (
                            <p className="-mt-2 text-xs text-danger">
                                Couldn’t get your location — enter the address
                                manually instead.
                            </p>
                        )}

                        <div className="flex gap-3">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setStepIndex(1)}
                                size="md"
                            >
                                Back
                            </Button>
                            <Button
                                type="button"
                                onClick={() => setStepIndex(3)}
                                className="flex-1"
                                size="md"
                            >
                                Continue
                            </Button>
                        </div>
                        <button
                            type="button"
                            onClick={() => setStepIndex(3)}
                            className="w-full text-center text-sm font-medium text-(--text-secondary) hover:text-primary"
                        >
                            Skip for now
                        </button>
                    </>
                )}

                {/* ---------- Step: coverage (operator) ---------- */}
                {stepKey === 'coverage' && (
                    <>
                        <FormField
                            label="Service categories"
                            required
                            hint="What your company services."
                        >
                            <div className="flex flex-wrap gap-2">
                                {SERVICE_CATEGORIES.map((cat) => {
                                    const active = categories.includes(cat);
                                    return (
                                        <button
                                            key={cat}
                                            type="button"
                                            onClick={() => toggleCategory(cat)}
                                            aria-pressed={active}
                                            className={cn(
                                                'rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors',
                                                active
                                                    ? 'border-primary bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-primary'
                                                    : 'border-(--border) text-(--text-secondary) hover:border-[color-mix(in_srgb,var(--primary)_45%,var(--border))]',
                                            )}
                                        >
                                            {CATEGORY_LABELS[cat]}
                                        </button>
                                    );
                                })}
                            </div>
                        </FormField>

                        <FormField
                            label="Coverage region"
                            htmlFor="region"
                            hint="Where you operate — e.g. West Zone, NCR."
                        >
                            <Input
                                id="region"
                                placeholder="West Zone"
                                {...register('region')}
                            />
                        </FormField>

                        <div className="flex gap-3">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setStepIndex(1)}
                                size="md"
                            >
                                Back
                            </Button>
                            <Button
                                type="submit"
                                loading={submitting}
                                className="flex-1"
                                size="md"
                            >
                                Create account
                            </Button>
                        </div>
                    </>
                )}

                {/* ---------- Step: first request (customer) ---------- */}
                {stepKey === 'request' && (
                    <>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FormField label="Request type">
                                <FormSelect
                                    control={control}
                                    name="requestType"
                                    options={[
                                        'Installation',
                                        'Repair',
                                        'Maintenance',
                                        'Inspection',
                                        'Emergency',
                                    ]}
                                />
                            </FormField>
                            <FormField label="Priority">
                                <FormSelect
                                    control={control}
                                    name="requestPriority"
                                    options={['Low', 'Medium', 'High', 'Critical']}
                                />
                            </FormField>
                        </div>

                        <FormField label="Subject" htmlFor="requestSubject">
                            <Input
                                id="requestSubject"
                                placeholder="e.g. Install new HVAC unit"
                                {...register('requestSubject')}
                            />
                        </FormField>

                        <FormField label="Details" htmlFor="requestDescription">
                            <Textarea
                                id="requestDescription"
                                rows={3}
                                placeholder="Describe what you need…"
                                {...register('requestDescription')}
                            />
                        </FormField>

                        <div className="flex gap-3">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setStepIndex(2)}
                                size="md"
                            >
                                Back
                            </Button>
                            <Button
                                type="submit"
                                loading={submitting}
                                className="flex-1"
                                size="md"
                            >
                                Create account &amp; request
                            </Button>
                        </div>
                        <button
                            type="button"
                            disabled={submitting}
                            onClick={() => {
                                setValue('requestSubject', '');
                                handleSubmit(finish)();
                            }}
                            className="w-full text-center text-sm font-medium text-(--text-secondary) hover:text-primary disabled:opacity-50"
                        >
                            Skip &amp; finish
                        </button>
                    </>
                )}
            </form>

            <p className="text-center text-sm text-(--text-secondary)">
                Already have an account?{' '}
                {onSwitch ? (
                    <button
                        type="button"
                        onClick={onSwitch}
                        className="font-medium text-primary hover:underline"
                    >
                        Sign in
                    </button>
                ) : (
                    <Link
                        href="/login"
                        className="font-medium text-primary hover:underline"
                    >
                        Sign in
                    </Link>
                )}
            </p>
        </div>
    );
}
