import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { OperatorsTable } from '@/features/operators/components/operators-table';

export default function OperatorsPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Operators"
                    description="External service companies you dispatch to, by category and coverage area."
                />
                <OperatorsTable />
            </div>
        </PageContainer>
    );
}
