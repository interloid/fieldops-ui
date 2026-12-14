import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { PartsCatalogView } from '@/features/logistics/components/parts-catalog-view';

export default function PartsPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Parts Catalog"
                    description="Browse, order, and track equipment spare parts, OEM numbers, supplier catalogs, and minimum stock alerts."
                />
                <PartsCatalogView />
            </div>
        </PageContainer>
    );
}
