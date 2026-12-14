import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { PreventiveMaintenanceView } from '@/features/service-management/components/preventive-maintenance-view';

export default function PreventiveMaintenancePage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Preventive Maintenance"
                    description="Automate recurring equipment service plans, inspection schedules, compliance checklists, and asset uptime routines."
                />
                <PreventiveMaintenanceView />
            </div>
        </PageContainer>
    );
}
