'use client';

import { Plus, Trash2, TriangleAlert } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSettingsStore } from '@/store/settings-store';

import { SectionShell } from './section-shell';

export function EscalationTab() {
    const escalations = useSettingsStore((s) => s.escalations);
    const add = useSettingsStore((s) => s.addEscalation);
    const update = useSettingsStore((s) => s.updateEscalation);
    const remove = useSettingsStore((s) => s.removeEscalation);

    const sorted = [...escalations].sort((a, b) => a.percent - b.percent);

    return (
        <SectionShell
            title="SLA escalation rules"
            description="Notify the right people as a work order burns through its resolution SLA. Each tier fires once at the given percentage consumed."
            wide
        >
            <div className="space-y-3">
                <div className="grid grid-cols-[7rem_1fr_1fr_auto] items-center gap-3 text-xs font-semibold uppercase tracking-wide text-(--text-secondary)">
                    <span>At % used</span>
                    <span>Notify (role / team)</span>
                    <span>Email (optional)</span>
                    <span className="sr-only">Actions</span>
                </div>

                {sorted.length === 0 && (
                    <p className="rounded-xl border border-dashed border-(--border) px-4 py-6 text-center text-sm text-(--text-secondary)">
                        No escalation tiers. Add one to alert your team before a
                        breach.
                    </p>
                )}

                {sorted.map((tier) => {
                    const over = tier.percent >= 100;
                    return (
                        <div
                            key={tier.id}
                            className="grid grid-cols-[7rem_1fr_1fr_auto] items-center gap-3"
                        >
                            <div className="relative">
                                <Input
                                    type="number"
                                    min={1}
                                    max={200}
                                    value={tier.percent}
                                    onChange={(e) =>
                                        update(tier.id, {
                                            percent: Number(e.target.value),
                                        })
                                    }
                                    className="pr-6 text-right"
                                />
                                <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-sm text-(--text-secondary)">
                                    %
                                </span>
                            </div>
                            <Input
                                placeholder="e.g. Dispatch lead"
                                value={tier.notify}
                                onChange={(e) =>
                                    update(tier.id, { notify: e.target.value })
                                }
                            />
                            <Input
                                type="email"
                                placeholder="ops@company.com"
                                value={tier.email ?? ''}
                                onChange={(e) =>
                                    update(tier.id, {
                                        email: e.target.value || undefined,
                                    })
                                }
                            />
                            <div className="flex items-center gap-1">
                                {over && (
                                    <span
                                        title="Fires at/after breach"
                                        className="text-danger"
                                    >
                                        <TriangleAlert size={15} />
                                    </span>
                                )}
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    onClick={() => remove(tier.id)}
                                    className="text-danger hover:bg-[color-mix(in_srgb,var(--danger)_10%,transparent)]"
                                    aria-label="Remove tier"
                                >
                                    <Trash2 size={15} />
                                </Button>
                            </div>
                        </div>
                    );
                })}

                <Button
                    variant="secondary"
                    leftIcon={<Plus size={15} />}
                    onClick={add}
                >
                    Add escalation tier
                </Button>
            </div>
        </SectionShell>
    );
}
