import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { SkillsCertificationsView } from '@/features/skills-certifications/components/skills-certifications-view';

export default function SkillsCertificationsPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Skills & Certifications"
                    description="Manage technician accreditations, safety licenses, skill matrices, and qualification renewals."
                />
                <SkillsCertificationsView />
            </div>
        </PageContainer>
    );
}
