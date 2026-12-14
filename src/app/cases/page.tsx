import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { CasesQueue } from '@/features/cases/components/cases-queue';

export default function CasesPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Cases"
                    description="Review customer service requests and convert them into work orders."
                />
                <CasesQueue />
            </div>
        </PageContainer>
    );
}
