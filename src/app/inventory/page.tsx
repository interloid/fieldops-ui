import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { InventoryKpis } from '@/features/inventory/components/inventory-kpis';
import { InventoryTable } from '@/features/inventory/components/inventory-table';

export default function InventoryPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Inventory"
                    description="Track parts, stock levels, and reorder thresholds."
                />
                <InventoryKpis />
                <InventoryTable />
            </div>
        </PageContainer>
    );
}
