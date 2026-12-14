import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { CustomersKpis } from '@/features/customers/components/customers-kpis';
import { CustomersTable } from '@/features/customers/components/customers-table';

export default function CustomersPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Customers"
                    description="Manage customer accounts, contracts, and contacts."
                />
                <CustomersKpis />
                <CustomersTable />
            </div>
        </PageContainer>
    );
}
