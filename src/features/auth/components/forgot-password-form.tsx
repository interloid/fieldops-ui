'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, KeyRound, ShieldCheck } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { authService } from '@/services/auth.service';

import { OtpInput } from './otp-input';
import { PasswordInput } from './password-input';
import { OTP_PURPOSE } from '../constants';

type Stage = 'email' | 'verify' | 'done';

export function ForgotPasswordForm() {
    const [stage, setStage] = useState<Stage>('email');
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const sendCode = async () => {
        setSubmitting(true);
        setError(null);
        try {
            await authService.sendOtp(email, OTP_PURPOSE.RESET_PASSWORD);
            setCode('');
            setStage('verify');
        } catch (err) {
            setError(
                err instanceof Error ? err.message : 'Something went wrong',
            );
        } finally {
            setSubmitting(false);
        }
    };

    const onSendSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        void sendCode();
    };

    const onResetSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (code.length !== 6) {
            setError('Enter the 6-digit code.');
            return;
        }
        if (password !== confirm) {
            setError('Passwords do not match.');
            return;
        }
        setSubmitting(true);
        setError(null);
        try {
            await authService.verifyOtp(
                email,
                code,
                OTP_PURPOSE.RESET_PASSWORD,
            );
            await authService.resetPasswordWithOtp(email, code, password);
            setStage('done');
        } catch (err) {
            setError(
                err instanceof Error ? err.message : 'Could not reset password',
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (stage === 'done') {
        return (
            <div className="space-y-6">
                <div className="flex items-center gap-3">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--success)_15%,transparent)] text-primary">
                        <CheckCircle2 size={20} />
                    </span>
                    <h2 className="text-2xl font-bold text-(--text-primary)">
                        Password updated
                    </h2>
                </div>
                <div className="space-y-2">
                    <p className="text-sm text-(--text-secondary)">
                        Your password has been reset. You can now sign in with
                        your new password.
                    </p>
                </div>
                <Link
                    href="/login"
                    className="inline-block text-sm font-medium text-primary hover:underline"
                >
                    Back to sign in
                </Link>
            </div>
        );
    }

    if (stage === 'verify') {
        return (
            <div className="space-y-6">
                <div className="space-y-3">
                    <div className="flex items-center gap-3">
                        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                            <ShieldCheck size={20} />
                        </span>
                        <h2 className="text-2xl font-bold text-(--text-primary)">
                            Enter code &amp; new password
                        </h2>
                    </div>
                    <p className="text-sm text-(--text-secondary)">
                        We sent a 6-digit code to{' '}
                        <span className="font-medium text-(--text-primary)">
                            {email}
                        </span>
                        .
                    </p>
                </div>

                <form onSubmit={onResetSubmit} className="space-y-5">
                    {error && (
                        <div className="rounded-xl border border-[color-mix(in_srgb,var(--danger)_40%,transparent)] bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] px-4 py-3 text-sm text-danger">
                            {error}
                        </div>
                    )}

                    <OtpInput value={code} onChange={setCode} autoFocus />

                    <FormField label="New password" htmlFor="password" required>
                        <PasswordInput
                            id="password"
                            autoComplete="new-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </FormField>

                    <FormField
                        label="Confirm password"
                        htmlFor="confirm"
                        required
                    >
                        <PasswordInput
                            id="confirm"
                            autoComplete="new-password"
                            value={confirm}
                            onChange={(e) => setConfirm(e.target.value)}
                        />
                    </FormField>

                    <Button
                        type="submit"
                        loading={submitting}
                        className="w-full"
                        size="md"
                    >
                        Reset password
                    </Button>
                </form>

                <div className="flex items-center justify-between text-sm">
                    <button
                        type="button"
                        onClick={() => {
                            setError(null);
                            setStage('email');
                        }}
                        disabled={submitting}
                        className="font-medium text-(--text-secondary) hover:text-primary disabled:opacity-50"
                    >
                        Wrong email? Change it
                    </button>
                    <button
                        type="button"
                        onClick={() => void sendCode()}
                        disabled={submitting}
                        className="font-medium text-(--text-secondary) hover:text-primary disabled:opacity-50"
                    >
                        Resend code
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-7">
            <div className="space-y-3">
                <div className="flex items-center gap-3">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                        <KeyRound size={20} />
                    </span>
                    <h2 className="text-2xl font-bold text-(--text-primary)">
                        Forgot password?
                    </h2>
                </div>
                <p className="text-sm text-(--text-secondary)">
                    Enter your email and we’ll send you a verification code.
                </p>
            </div>

            <form onSubmit={onSendSubmit} className="space-y-5">
                {error && (
                    <div className="rounded-xl border border-[color-mix(in_srgb,var(--danger)_40%,transparent)] bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] px-4 py-3 text-sm text-danger">
                        {error}
                    </div>
                )}

                <FormField label="Email" htmlFor="email" required>
                    <Input
                        id="email"
                        type="email"
                        placeholder="you@company.com"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </FormField>

                <Button
                    type="submit"
                    loading={submitting}
                    className="w-full"
                    size="md"
                >
                    Send code
                </Button>
            </form>

            <p className="text-center text-sm text-(--text-secondary)">
                Remembered it?{' '}
                <Link
                    href="/login"
                    className="font-medium text-primary hover:underline"
                >
                    Sign in
                </Link>
            </p>
        </div>
    );
}
