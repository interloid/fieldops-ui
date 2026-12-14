import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { RolesPermissionsView } from '@/features/admin/components/roles-permissions-view';

export default function RolesPermissionsPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Roles & Permissions"
                    description="Manage fine-grained role-based access controls (RBAC), tenant permissions, field worker capabilities, and security policies."
                />
                <RolesPermissionsView />
            </div>
        </PageContainer>
    );
}
