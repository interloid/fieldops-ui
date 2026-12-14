import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { NotificationsList } from '@/features/notifications/components/notifications-list';

export default function NotificationsPage() {
    return (
        <PageContainer>
            <div className="mx-auto max-w-4xl space-y-6">
                <PageHeader
                    title="Notifications"
                    description="Stay on top of SLA warnings, inventory alerts, billing updates, and field activity."
                />
                <NotificationsList />
            </div>
        </PageContainer>
    );
}
