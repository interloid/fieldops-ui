'use client';

import { ReactNode } from 'react';

import { useAuthGuard } from '@/hooks/use-auth-guard';
import { useRoleGuard } from '@/hooks/use-role-guard';
import { useBootstrapData } from '@/hooks/use-bootstrap-data';

import { PageLoader, RouteProgress } from '@/components/ui/page-loader';
import { VerificationBanner } from '@/features/verification/components/verification-banner';

import { AppHeader } from '../app-header/app-header';
import { AppSidebar } from '../app-sidebar';
import { PageTransition } from './page-transition';
import { Toaster } from '@/components/ui/toast';

type AppLayoutProps = Readonly<{
    children: ReactNode;
}>;

export function AppLayout({ children }: AppLayoutProps) {
    const { ready, bare } = useAuthGuard();
    useRoleGuard();
    useBootstrapData();

    // While a redirect is resolving (unauth → /login, or auth → home), show the
    // loader rather than protected content — previously a blank screen.
    if (!ready) {
        return <PageLoader variant="screen" label="Starting FieldOps" />;
    }

    if (bare) {
        return <>{children}</>;
    }

    return (
        <div className="flex h-screen overflow-hidden bg-[linear-gradient(160deg,var(--sidebar)_0%,var(--sidebar-dark)_100%)]">
            <RouteProgress />
            <AppSidebar />
            <div className="relative z-10 flex flex-1 flex-col overflow-hidden p-0 lg:p-1.5 lg:pl-0">
                <div className="flex flex-1 flex-col overflow-hidden rounded-none border-0 bg-surface shadow-none lg:rounded-xl lg:border lg:border-(--border) lg:shadow-2xl">
                    <AppHeader />
                    <main className="flex-1 overflow-y-auto bg-background">
                        <div className="px-4 pt-3 empty:hidden sm:px-6 sm:pt-4">
                            <VerificationBanner />
                        </div>
                        <PageTransition>{children}</PageTransition>
                    </main>
                </div>
            </div>
            <Toaster />
        </div>
    );
}
