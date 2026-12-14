'use client';

import { useState } from 'react';
import { Plus, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useOperatorsStore } from '@/store/operators-store';

import {
    CATEGORY_LABELS,
    SERVICE_CATEGORIES,
    type Operator,
    type ServiceCategory,
} from '../data/operators';

/** Add/remove coverage areas (category + region/postal) for an operator. */
export function CoverageEditor({ operator }: Readonly<{ operator: Operator }>) {
    const addArea = useOperatorsStore((s) => s.addArea);
    const removeArea = useOperatorsStore((s) => s.removeArea);
    // Read the live operator from the store so the list updates after add/remove.
    const live = useOperatorsStore((s) =>
        s.items.find((o) => o.id === operator.id),
    );
    const areas = live?.serviceAreas ?? operator.serviceAreas;

    const [category, setCategory] = useState<ServiceCategory>(
        SERVICE_CATEGORIES[0],
    );
    const [region, setRegion] = useState('');
    const [postalPrefix, setPostalPrefix] = useState('');
    const [busy, setBusy] = useState(false);

    const add = async () => {
        setBusy(true);
        try {
            await addArea(operator.id, {
                category,
                region: region || undefined,
                postalPrefix: postalPrefix || undefined,
            });
            setRegion('');
            setPostalPrefix('');
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="mt-2 space-y-3 border-t border-(--border-subtle) pt-4">
            <h4 className="text-sm font-semibold text-(--text-primary)">
                Coverage areas
            </h4>

            {areas.length === 0 && (
                <p className="text-sm text-(--text-secondary)">
                    No coverage yet. Add the categories & regions this operator
                    serves — routing uses these to match cases.
                </p>
            )}

            <ul className="space-y-1.5">
                {areas.map((a) => (
                    <li
                        key={a.id}
                        className="flex items-center justify-between rounded-lg bg-[color-mix(in_srgb,var(--text-secondary)_6%,transparent)] px-3 py-2 text-sm"
                    >
                        <span className="text-(--text-primary)">
                            <span className="font-medium">
                                {CATEGORY_LABELS[
                                    a.category as ServiceCategory
                                ] ?? a.category}
                            </span>
                            {' · '}
                            {[a.region, a.postalPrefix && `PIN ${a.postalPrefix}*`]
                                .filter(Boolean)
                                .join(' · ') || 'Anywhere'}
                        </span>
                        <button
                            type="button"
                            onClick={() => removeArea(operator.id, a.id)}
                            className="text-(--text-secondary) hover:text-danger"
                            aria-label="Remove coverage"
                        >
                            <X size={15} />
                        </button>
                    </li>
                ))}
            </ul>

            <div className="grid grid-cols-[1fr_1fr_auto_auto] items-end gap-2">
                <label className="text-xs text-(--text-secondary)">
                    Category
                    <select
                        value={category}
                        onChange={(e) =>
                            setCategory(e.target.value as ServiceCategory)
                        }
                        className="mt-1 h-10 w-full rounded-lg border border-(--field-border) bg-(--field) px-2 text-sm text-(--text-primary) shadow-[0_1px_2px_rgba(16,24,40,0.06),0_4px_12px_-4px_rgba(16,24,40,0.12)] focus:border-primary focus:outline-none"
                    >
                        {SERVICE_CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                                {CATEGORY_LABELS[c]}
                            </option>
                        ))}
                    </select>
                </label>
                <label className="text-xs text-(--text-secondary)">
                    Region
                    <Input
                        className="mt-1"
                        value={region}
                        onChange={(e) => setRegion(e.target.value)}
                        placeholder="West Zone"
                    />
                </label>
                <label className="text-xs text-(--text-secondary)">
                    PIN prefix
                    <Input
                        className="mt-1 w-24"
                        value={postalPrefix}
                        onChange={(e) => setPostalPrefix(e.target.value)}
                        placeholder="400"
                    />
                </label>
                <Button
                    type="button"
                    size="sm"
                    onClick={add}
                    loading={busy}
                >
                    <Plus size={15} /> Add
                </Button>
            </div>
        </div>
    );
}
