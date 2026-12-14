import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { QuotesView } from '@/features/commercial/components/quotes-view';

export default function QuotesPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Quotes & Estimates"
                    description="Generate field work estimates, part pricing proposals, customer approvals, and convert accepted quotes to work orders."
                />
                <div className="flex items-center gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm text-amber-700 dark:text-amber-300">
                    <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide">
                        In Progress
                    </span>
                    <span>
                        Coming soon — this commercial module is currently in progress and displays preview data.
                    </span>
                </div>
                <QuotesView />
            </div>
        </PageContainer>
    );
}
