import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { IntegrationsView } from '@/features/admin/components/integrations-view';

export default function IntegrationsPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Integrations & Webhooks"
                    description="Connect CRM, ERP, accounting software, IoT telematics devices, GPS fleet tracking, and REST webhook endpoints."
                />
                <div className="flex items-center gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm text-amber-700 dark:text-amber-300">
                    <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide">
                        In Progress
                    </span>
                    <span>
                        Coming soon — this page currently displays sample preview data while live connector sync is being finalized.
                    </span>
                </div>
                <IntegrationsView />
            </div>
        </PageContainer>
    );
}
