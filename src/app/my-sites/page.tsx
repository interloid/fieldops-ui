'use client';

import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { CustomerSitesView } from '@/features/customers/components/customer-sites-view';
import { useAuthStore } from '@/store/auth-store';

export default function MySitesPage() {
    const user = useAuthStore((s) => s.user);
    const customerName = user?.customerName ?? '';

    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="My Sites"
                    description="Your locations, delivery points, and installed assets."
                />
                <CustomerSitesView customerName={customerName} />
            </div>
        </PageContainer>
    );
}
