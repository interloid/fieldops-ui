import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { AssetsKpis } from '@/features/assets/components/assets-kpis';
import { AssetsTable } from '@/features/assets/components/assets-table';

export default function AssetsPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Assets"
                    description="Monitor equipment health, warranties, and maintenance status."
                />
                <AssetsKpis />
                <AssetsTable />
            </div>
        </PageContainer>
    );
}
