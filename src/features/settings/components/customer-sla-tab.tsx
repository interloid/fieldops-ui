'use client';

import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { WORK_ORDER_PRIORITIES } from '@/features/work-orders/data/work-orders';
import { useCustomersStore } from '@/store/customers-store';
import { useSettingsStore } from '@/store/settings-store';
import { useSlaStore } from '@/store/sla-store';

import { SectionShell } from './section-shell';

export function CustomerSlaTab() {
    const customers = useCustomersStore((s) => s.items);
    const policies = useSlaStore((s) => s.policies);
    const fetchPolicies = useSlaStore((s) => s.fetchPolicies);

    const customerSla = useSettingsStore((s) => s.customerSla);
    const setCustomerSla = useSettingsStore((s) => s.setCustomerSla);
    const removeCustomerSla = useSettingsStore((s) => s.removeCustomerSla);

    const [active, setActive] = useState<string>('');

    useEffect(() => {
        if (policies.length === 0) void fetchPolicies();
    }, [policies.length, fetchPolicies]);

    const globalFor = (priority: string) =>
        policies.find((p) => p.priority === priority);

    const overriddenCustomers = Object.keys(customerSla).sort();

    return (
        <div className="space-y-6">
            <SectionShell
                title="Customer SLA overrides"
                description="Give a customer tighter (or looser) response and resolution targets than the global policy. Blank fields inherit the global value — shown as the placeholder."
                wide
            >
                <div className="flex flex-wrap items-end gap-3">
                    <div className="min-w-56 flex-1">
                        <label className="mb-1.5 block text-sm font-medium text-(--text-primary)">
                            Customer
                        </label>
                        <Select value={active} onValueChange={setActive}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a customer…" />
                            </SelectTrigger>
                            <SelectContent>
                                {customers.map((c) => (
                                    <SelectItem key={c.id} value={c.name}>
                                        {c.name}
                                        {customerSla[c.name]
                                            ? '  • custom'
                                            : ''}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {active ? (
                    <div className="space-y-3">
                        <div className="grid grid-cols-[1fr_10rem_10rem] items-center gap-4 text-xs font-semibold uppercase tracking-wide text-(--text-secondary)">
                            <span>Priority</span>
                            <span className="text-right">Response (min)</span>
                            <span className="text-right">Resolution (min)</span>
                        </div>
                        {WORK_ORDER_PRIORITIES.map((priority) => {
                            const global = globalFor(priority);
                            const override =
                                customerSla[active]?.[priority] ?? {};
                            return (
                                <div
                                    key={priority}
                                    className="grid grid-cols-[1fr_10rem_10rem] items-center gap-4"
                                >
                                    <span className="text-sm font-medium text-(--text-primary)">
                                        {priority}
                                    </span>
                                    <Input
                                        type="number"
                                        min={1}
                                        className="text-right"
                                        placeholder={
                                            global
                                                ? String(global.responseMinutes)
                                                : '—'
                                        }
                                        value={override.responseMinutes ?? ''}
                                        onChange={(e) =>
                                            setCustomerSla(
                                                active,
                                                priority,
                                                'responseMinutes',
                                                e.target.value === ''
                                                    ? undefined
                                                    : Number(e.target.value),
                                            )
                                        }
                                    />
                                    <Input
                                        type="number"
                                        min={1}
                                        className="text-right"
                                        placeholder={
                                            global
                                                ? String(
                                                      global.resolutionMinutes,
                                                  )
                                                : '—'
                                        }
                                        value={override.resolutionMinutes ?? ''}
                                        onChange={(e) =>
                                            setCustomerSla(
                                                active,
                                                priority,
                                                'resolutionMinutes',
                                                e.target.value === ''
                                                    ? undefined
                                                    : Number(e.target.value),
                                            )
                                        }
                                    />
                                </div>
                            );
                        })}
                        <p className="text-xs text-(--text-secondary)">
                            Changes save automatically and apply to that
                            customer&apos;s live SLA timers.
                        </p>
                    </div>
                ) : (
                    <p className="rounded-xl border border-dashed border-(--border) px-4 py-6 text-center text-sm text-(--text-secondary)">
                        Pick a customer to set custom SLA targets.
                    </p>
                )}
            </SectionShell>

            <SectionShell
                title="Customers with custom SLA"
                description="Every customer that overrides the global policy."
                wide
            >
                {overriddenCustomers.length === 0 ? (
                    <p className="text-sm text-(--text-secondary)">
                        No customer overrides yet.
                    </p>
                ) : (
                    <ul className="divide-y divide-(--border-subtle)">
                        {overriddenCustomers.map((name) => {
                            const count = Object.keys(customerSla[name]).length;
                            return (
                                <li
                                    key={name}
                                    className="flex items-center justify-between gap-3 py-3"
                                >
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium text-(--text-primary)">
                                            {name}
                                        </span>
                                        <Badge variant="primary">
                                            {count} priorit
                                            {count === 1 ? 'y' : 'ies'}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => setActive(name)}
                                        >
                                            Edit
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            leftIcon={<Trash2 size={14} />}
                                            onClick={() => {
                                                removeCustomerSla(name);
                                                if (active === name) setActive('');
                                            }}
                                            className="text-danger hover:bg-[color-mix(in_srgb,var(--danger)_10%,transparent)]"
                                        >
                                            Remove
                                        </Button>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </SectionShell>
        </div>
    );
}
