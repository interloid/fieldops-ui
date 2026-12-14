'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { CheckCircle2, ArrowRight, LogIn } from 'lucide-react';

import { AuthShell } from '@/features/auth/components/auth-shell';
import { useAuthStore } from '@/store/auth-store';
import { Button } from '@/components/ui/button';

export default function LogoutPage() {
    const logout = useAuthStore((s) => s.logout);

    useEffect(() => {
        logout();
    }, [logout]);

    return (
        <AuthShell>
            <div className="space-y-6 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/25">
                    <CheckCircle2 size={32} />
                </div>

                <div className="space-y-2">
                    <h2 className="text-2xl font-bold tracking-tight text-(--text-primary)">
                        Signed out successfully
                    </h2>
                    <p className="text-sm text-(--text-secondary) max-w-sm mx-auto">
                        Your session has been securely terminated. Thank you for using FieldOps.
                    </p>
                </div>

                <div className="pt-4 flex flex-col gap-3">
                    <Button asChild className="w-full h-11 text-base font-semibold">
                        <Link href="/login">
                            <LogIn size={18} className="mr-2" />
                            Sign In Again
                        </Link>
                    </Button>

                    <Button variant="ghost" asChild className="w-full">
                        <Link href="/" className="text-sm text-(--text-secondary) hover:text-(--text-primary)">
                            Return to Homepage <ArrowRight size={14} className="ml-1.5 inline" />
                        </Link>
                    </Button>
                </div>
            </div>
        </AuthShell>
    );
}
