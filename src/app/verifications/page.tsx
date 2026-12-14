import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { VerificationsView } from '@/features/verification/components/verifications-view';

export default function VerificationsPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Verifications"
                    description="Review and approve incoming organization registration and account verification requests."
                />
                <VerificationsView />
            </div>
        </PageContainer>
    );
}
