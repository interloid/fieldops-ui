'use client';

import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { MyAssetsView } from '@/features/assets/components/my-assets-view';
import { useAuthStore } from '@/store/auth-store';

export default function MyAssetsPage() {
    const user = useAuthStore((s) => s.user);
    const customerName = user?.customerName ?? '';

    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="My Assets"
                    description="Equipment installed across your sites and its current health."
                />
                <MyAssetsView customerName={customerName} />
            </div>
        </PageContainer>
    );
}
