import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { ServiceRequestsView } from '@/features/service-management/components/service-requests-view';

export default function ServiceRequestsPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Service Requests"
                    description="Manage inbound customer repair requests, triage workflows, initial assessments, and auto-dispatch conversion."
                />
                <ServiceRequestsView />
            </div>
        </PageContainer>
    );
}
