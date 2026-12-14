import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { ContractsView } from '@/features/service-management/components/contracts-view';

export default function ContractsPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Service Contracts"
                    description="Manage client service agreements, warranty coverage, renewal dates, covered equipment schedules, and entitlements."
                />
                <ContractsView />
            </div>
        </PageContainer>
    );
}
