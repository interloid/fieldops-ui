'use client';

import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { LocationsView } from '@/features/locations/components/locations-view';

export default function LocationsPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Locations & Delivery"
                    description="Facilities, service sites, and delivery points across the network."
                />
                <LocationsView />
            </div>
        </PageContainer>
    );
}
