import { ShieldCheck } from 'lucide-react';
import { Card } from '@/components/ui/card';
import type { VerificationFilter } from './verifications-filter-bar';

type VerificationsEmptyStateProps = Readonly<{
    filter: VerificationFilter;
}>;

export function VerificationsEmptyState({
    filter,
}: VerificationsEmptyStateProps) {
    const title =
        filter === 'pending'
            ? 'No organizations pending verification'
            : 'Nothing here';

    return (
        <Card>
            <div className="flex flex-col items-center gap-2 py-12 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-primary">
                    <ShieldCheck size={22} />
                </span>
                <p className="text-sm font-medium text-(--text-primary)">
                    {title}
                </p>
                <p className="text-sm text-(--text-secondary)">
                    New customer and operator sign-ups appear here for review.
                </p>
            </div>
        </Card>
    );
}
