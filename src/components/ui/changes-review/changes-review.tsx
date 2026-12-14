import { ArrowRight } from 'lucide-react';

import type { FieldChange } from '@/lib/diff';

export function ChangesReview({ changes }: Readonly<{ changes: FieldChange[] }>) {
    return (
        <div className="space-y-3">
            <p className="text-sm text-(--text-secondary)">
                You’re about to update{' '}
                <span className="font-medium text-(--text-primary)">
                    {changes.length}{' '}
                    {changes.length === 1 ? 'field' : 'fields'}
                </span>
                . Review the changes before confirming.
            </p>

            <div className="divide-y divide-(--border) overflow-hidden rounded-lg border border-(--border)">
                {changes.map((change) => (
                    <div
                        key={change.key}
                        className="grid grid-cols-[120px_1fr] gap-3 px-4 py-3 text-sm"
                    >
                        <span className="font-medium text-(--text-primary)">
                            {change.label}
                        </span>
                        <div className="flex flex-wrap items-center gap-2 text-(--text-secondary)">
                            <span className="rounded-md bg-[color-mix(in_srgb,var(--danger)_12%,transparent)] px-2 py-0.5 text-danger line-through decoration-1">
                                {change.from}
                            </span>
                            <ArrowRight
                                size={13}
                                className="text-(--text-secondary)"
                            />
                            <span className="rounded-md bg-[color-mix(in_srgb,var(--success)_14%,transparent)] px-2 py-0.5 font-medium text-success">
                                {change.to}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
