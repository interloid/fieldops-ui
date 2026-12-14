import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { DeliveryLocationsView } from '@/features/delivery-locations/components/delivery-locations-view';

export default function DeliveryLocationsPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Delivery Locations"
                    description="Every delivery point across your sites."
                />
                <DeliveryLocationsView />
            </div>
        </PageContainer>
    );
}
