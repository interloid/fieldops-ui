import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { AvailableCasesView } from '@/features/available-cases/components/available-cases-view';

export default function AvailableCasesPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Available Cases"
                    description="Open service requests in your coverage area. Express interest and dispatch will assign the ones you win."
                />
                <AvailableCasesView />
            </div>
        </PageContainer>
    );
}
