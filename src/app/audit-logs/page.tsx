import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { AuditLogsView } from '@/features/admin/components/audit-logs-view';

export default function AuditLogsPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Audit Logs & Compliance"
                    description="Inspect system security events, data modification history, user sign-in logs, and compliance audit records."
                />
                <div className="flex items-center gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm text-amber-700 dark:text-amber-300">
                    <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide">
                        In Progress
                    </span>
                    <span>
                        Coming soon — this page currently displays sample preview data while backend audit streaming is being finalized.
                    </span>
                </div>
                <AuditLogsView />
            </div>
        </PageContainer>
    );
}
