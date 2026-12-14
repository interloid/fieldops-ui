import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { WarehousesView } from '@/features/logistics/components/warehouses-view';

export default function WarehousesPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Warehouses & Depots"
                    description="Manage distribution facilities, technician mobile van stocks, depot bins, and storage locations."
                />
                <WarehousesView />
            </div>
        </PageContainer>
    );
}
