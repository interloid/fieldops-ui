import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { StockTransfersView } from '@/features/logistics/components/stock-transfers-view';

export default function StockTransfersPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Stock Transfers"
                    description="Manage inter-warehouse stock movements, technician part requests, goods receipts, and transit tracking."
                />
                <StockTransfersView />
            </div>
        </PageContainer>
    );
}
