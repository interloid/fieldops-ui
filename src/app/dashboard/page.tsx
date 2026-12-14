'use client';

import { PageContainer } from '@/components/layout/page-container';
import { CustomerDashboard } from '@/features/dashboard/components/customer-dashboard';
import { DashboardView } from '@/features/dashboard/components/dashboard-view';
import { useAuthStore } from '@/store/auth-store';

export default function DashboardPage() {
    const role = useAuthStore((s) => s.role);
    const user = useAuthStore((s) => s.user);
    const isCustomer = role === 'customer' || user?.orgType === 'customer';

    return (
        <PageContainer>
            <div className="space-y-5">
                {isCustomer ? (
                    <CustomerDashboard
                        customerName={user?.customerName ?? ''}
                    />
                ) : (
                    <DashboardView />
                )}
            </div>
        </PageContainer>
    );
}
