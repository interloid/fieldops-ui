'use client';

import { useState } from 'react';
import { CalendarPlus, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/cn';
import { useSettingsStore } from '@/store/settings-store';

import { SectionShell } from './section-shell';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function BusinessHoursTab() {
    const bh = useSettingsStore((s) => s.businessHours);
    const update = useSettingsStore((s) => s.updateBusinessHours);
    const addHoliday = useSettingsStore((s) => s.addHoliday);
    const removeHoliday = useSettingsStore((s) => s.removeHoliday);

    const [date, setDate] = useState('');
    const [label, setLabel] = useState('');

    const toggleDay = (day: number) => {
        const days = bh.days.includes(day)
            ? bh.days.filter((d) => d !== day)
            : [...bh.days, day].sort((a, b) => a - b);
        update({ days });
    };

    const submitHoliday = () => {
        if (!date) return;
        addHoliday(date, label.trim() || 'Holiday');
        setDate('');
        setLabel('');
    };

    return (
        <div className="space-y-6">
            <SectionShell
                title="Business hours"
                description="Working hours used by SLA timers. Enable the toggle to pause SLA countdowns outside these hours and on holidays."
            >
                <div className="grid gap-4 sm:grid-cols-2">
                    <FormField label="Timezone">
                        <Input
                            value={bh.timezone}
                            onChange={(e) =>
                                update({ timezone: e.target.value })
                            }
                        />
                    </FormField>
                    <div />
                    <FormField label="Start">
                        <Input
                            type="time"
                            value={bh.start}
                            onChange={(e) => update({ start: e.target.value })}
                        />
                    </FormField>
                    <FormField label="End">
                        <Input
                            type="time"
                            value={bh.end}
                            onChange={(e) => update({ end: e.target.value })}
                        />
                    </FormField>
                </div>

                <div>
                    <p className="mb-2 text-sm font-medium text-(--text-primary)">
                        Working days
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {DAYS.map((d, i) => {
                            const on = bh.days.includes(i);
                            return (
                                <button
                                    key={d}
                                    type="button"
                                    onClick={() => toggleDay(i)}
                                    className={cn(
                                        'rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors',
                                        on
                                            ? 'border-primary bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary'
                                            : 'border-(--border-subtle) text-(--text-secondary) hover:text-(--text-primary)',
                                    )}
                                >
                                    {d}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-xl bg-(--surface-secondary) px-4 py-3">
                    <div>
                        <p className="text-sm font-medium text-(--text-primary)">
                            Pause SLA outside business hours
                        </p>
                        <p className="text-xs text-(--text-secondary)">
                            Countdown timers freeze after hours, on weekends, and
                            on holidays.
                        </p>
                    </div>
                    <Switch
                        checked={bh.pauseOutsideHours}
                        onCheckedChange={(v) => update({ pauseOutsideHours: v })}
                    />
                </div>
            </SectionShell>

            <SectionShell
                title="Holidays"
                description="Non-working days excluded from SLA time when the pause toggle is on."
            >
                <div className="flex flex-wrap items-end gap-3">
                    <FormField label="Date" className="w-44">
                        <Input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                        />
                    </FormField>
                    <FormField label="Label" className="min-w-48 flex-1">
                        <Input
                            placeholder="e.g. Independence Day"
                            value={label}
                            onChange={(e) => setLabel(e.target.value)}
                        />
                    </FormField>
                    <Button
                        leftIcon={<CalendarPlus size={15} />}
                        onClick={submitHoliday}
                        disabled={!date}
                    >
                        Add
                    </Button>
                </div>

                {bh.holidays.length === 0 ? (
                    <p className="text-sm text-(--text-secondary)">
                        No holidays added.
                    </p>
                ) : (
                    <ul className="divide-y divide-(--border-subtle)">
                        {bh.holidays.map((h) => (
                            <li
                                key={h.id}
                                className="flex items-center justify-between gap-3 py-2.5"
                            >
                                <div>
                                    <span className="font-medium text-(--text-primary)">
                                        {h.label}
                                    </span>
                                    <span className="ml-2 text-sm text-(--text-secondary)">
                                        {h.date}
                                    </span>
                                </div>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    leftIcon={<Trash2 size={14} />}
                                    onClick={() => removeHoliday(h.id)}
                                    className="text-danger hover:bg-[color-mix(in_srgb,var(--danger)_10%,transparent)]"
                                >
                                    Remove
                                </Button>
                            </li>
                        ))}
                    </ul>
                )}
            </SectionShell>
        </div>
    );
}
