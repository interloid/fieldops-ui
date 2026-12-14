import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { PaymentsView } from '@/features/commercial/components/payments-view';

export default function PaymentsPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Payments & Collections"
                    description="Process credit cards, ACH transfers, record on-site technician payments, and monitor collection statuses."
                />
                <div className="flex items-center gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm text-amber-700 dark:text-amber-300">
                    <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide">
                        In Progress
                    </span>
                    <span>
                        Coming soon — this commercial module is currently in progress and displays preview data.
                    </span>
                </div>
                <PaymentsView />
            </div>
        </PageContainer>
    );
}
