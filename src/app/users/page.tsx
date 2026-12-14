import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { OrgUsersView } from '@/features/users/components/org-users-view';

export default function UsersPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Users"
                    description="Manage user accounts, roles, access permissions, and organization assignments."
                />
                <OrgUsersView />
            </div>
        </PageContainer>
    );
}
