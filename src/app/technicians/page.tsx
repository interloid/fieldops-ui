import { PageContainer } from '@/components/layout/page-container';
import { TechnicianKpis } from '@/features/technicians/components/technician-kpis';
import { TechnicianSkills } from '@/features/technicians/components/technician-skills';
import { TechniciansView } from '@/features/technicians/components/technicians-view';

export default function TechniciansPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <TechnicianKpis />
                <TechniciansView />
            </div>
        </PageContainer>
    );
}
