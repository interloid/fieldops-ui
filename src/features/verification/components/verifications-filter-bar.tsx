'use client';

import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/cn';
import type { ReviewableOrg } from '@/services/org-verification.service';

export type VerificationFilter = 'pending' | 'verified' | 'rejected' | 'all';
export const VERIFICATION_FILTERS: readonly VerificationFilter[] = [
    'pending',
    'verified',
    'rejected',
    'all',
] as const;

type VerificationsFilterBarProps = Readonly<{
    filter: VerificationFilter;
    tenants: ReviewableOrg[];
    loading: boolean;
    onFilterChange: (filter: VerificationFilter) => void;
}>;

export function VerificationsFilterBar({
    filter,
    tenants,
    loading,
    onFilterChange,
}: VerificationsFilterBarProps) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
                {VERIFICATION_FILTERS.map((f) => {
                    const count =
                        f === 'all'
                            ? tenants.length
                            : tenants.filter((o) => o.verificationStatus === f).length;
                    const active = filter === f;

                    return (
                        <button
                            key={f}
                            type="button"
                            onClick={() => onFilterChange(f)}
                            className={cn(
                                'rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors',
                                active
                                    ? 'bg-primary text-white'
                                    : 'border border-(--border) text-(--text-secondary) hover:text-(--text-primary)',
                            )}
                        >
                            {f} ({count})
                        </button>
                    );
                })}
            </div>
            {loading && tenants.length > 0 && (
                <Spinner size={16} label="Refreshing…" />
            )}
        </div>
    );
}
