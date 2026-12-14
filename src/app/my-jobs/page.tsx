import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { MyJobsView } from '@/features/my-jobs/components/my-jobs-view';

export default function MyJobsPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="My Jobs"
                    description="Accept assignments, start work, and complete jobs in the field."
                />
                <MyJobsView />
            </div>
        </PageContainer>
    );
}
