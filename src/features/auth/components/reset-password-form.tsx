'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, ShieldCheck } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form';
import { authService } from '@/services/auth.service';

import { PasswordInput } from './password-input';

const PASSWORD_RE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

export function ResetPasswordForm() {
    const router = useRouter();
    const params = useSearchParams();
    const token = params.get('token') ?? '';

    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [done, setDone] = useState(false);

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!PASSWORD_RE.test(password)) {
            setError(
                'Password needs 8+ chars with upper & lower case, a number, and a special character.',
            );
            return;
        }
        if (password !== confirm) {
            setError('Passwords do not match.');
            return;
        }

        setSubmitting(true);
        try {
            await authService.resetPassword(token, password);
            setDone(true);
            setTimeout(() => router.push('/login'), 1800);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'This reset link is invalid or has expired.',
            );
            setSubmitting(false);
        }
    };

    if (!token) {
        return (
            <div className="space-y-4">
                <h2 className="text-2xl font-bold text-(--text-primary)">
                    Invalid link
                </h2>
                <p className="text-sm text-(--text-secondary)">
                    This reset link is missing its token. Request a new one.
                </p>
                <Link
                    href="/forgot-password"
                    className="inline-block text-sm font-medium text-primary hover:underline"
                >
                    Request a new link
                </Link>
            </div>
        );
    }

    if (done) {
        return (
            <div className="space-y-4">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                    <CheckCircle2 size={20} />
                </span>
                <h2 className="text-2xl font-bold text-(--text-primary)">
                    Password updated
                </h2>
                <p className="text-sm text-(--text-secondary)">
                    Redirecting you to sign in…
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-7">
            <div className="space-y-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                    <ShieldCheck size={20} />
                </span>
                <h2 className="text-2xl font-bold text-(--text-primary)">
                    Set a new password
                </h2>
                <p className="text-sm text-(--text-secondary)">
                    Choose a strong password for your account.
                </p>
            </div>

            <form onSubmit={onSubmit} className="space-y-5">
                {error && (
                    <div className="rounded-xl border border-[color-mix(in_srgb,var(--danger)_40%,transparent)] bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] px-4 py-3 text-sm text-danger">
                        {error}
                    </div>
                )}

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
                    Update password
                </Button>
            </form>
        </div>
    );
}
