import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { ReportsView } from '@/features/reports/components/reports-view';

export default function ReportsPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Reports"
                    description="Build, filter, and export operational reports."
                />
                <ReportsView />
            </div>
        </PageContainer>
    );
}
