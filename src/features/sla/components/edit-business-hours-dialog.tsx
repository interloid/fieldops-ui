'use client';

import { useState } from 'react';
import {
    Drawer,
    DrawerBody,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
} from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/cn';
import type { SlaBusinessHours } from '@/features/sla/types/sla-policy.types';

const DAYS_OF_WEEK = [
    { key: 'Mon', label: 'Mon' },
    { key: 'Tue', label: 'Tue' },
    { key: 'Wed', label: 'Wed' },
    { key: 'Thu', label: 'Thu' },
    { key: 'Fri', label: 'Fri' },
    { key: 'Sat', label: 'Sat' },
    { key: 'Sun', label: 'Sun' },
];

const TIMEZONES = [
    { value: 'Asia/Kolkata', label: 'Asia/Kolkata (IST +5:30)' },
    { value: 'America/New_York', label: 'America/New_York (EST -5:00)' },
    { value: 'America/Los_Angeles', label: 'America/Los_Angeles (PST -8:00)' },
    { value: 'Europe/London', label: 'Europe/London (GMT +0:00)' },
    { value: 'Europe/Berlin', label: 'Europe/Berlin (CET +1:00)' },
    { value: 'Asia/Singapore', label: 'Asia/Singapore (SGT +8:00)' },
    { value: 'Asia/Dubai', label: 'Asia/Dubai (GST +4:00)' },
];

type EditBusinessHoursDialogProps = Readonly<{
    open: boolean;
    onOpenChange: (open: boolean) => void;
    businessHours: SlaBusinessHours;
    onSave: (hours: SlaBusinessHours) => void;
}>;

export function EditBusinessHoursDialog({
    open,
    onOpenChange,
    businessHours,
    onSave,
}: EditBusinessHoursDialogProps) {
    const [selectedDays, setSelectedDays] = useState<string[]>(
        businessHours.workingDays,
    );
    const [startTime, setStartTime] = useState<string>(businessHours.startTime);
    const [endTime, setEndTime] = useState<string>(businessHours.endTime);
    const [timezone, setTimezone] = useState<string>(
        businessHours.timezone || 'Asia/Kolkata',
    );

    const toggleDay = (day: string) => {
        if (selectedDays.includes(day)) {
            if (selectedDays.length > 1) {
                setSelectedDays(selectedDays.filter((d) => d !== day));
            }
        } else {
            // keep canonical Mon-Sun order
            const order = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
            const next = [...selectedDays, day].sort(
                (a, b) => order.indexOf(a) - order.indexOf(b),
            );
            setSelectedDays(next);
        }
    };

    const handleSave = () => {
        onSave({
            workingDays: selectedDays,
            startTime,
            endTime,
            timezone,
        });
        onOpenChange(false);
    };

    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <DrawerContent className="max-w-md sm:max-w-md">
                <DrawerHeader>
                    <DrawerTitle className="text-lg font-semibold text-(--text-primary)">
                        Edit Business Hours
                    </DrawerTitle>
                    <DrawerDescription className="text-xs text-(--text-secondary) mt-1">
                        Configure working days, operational hours, and timezone for this SLA policy.
                    </DrawerDescription>
                </DrawerHeader>

                <DrawerBody className="space-y-5">
                    <div>
                        <Label className="text-sm font-medium text-(--text-primary) mb-2 block">
                            Working Days
                        </Label>
                        <div className="flex flex-wrap gap-2">
                            {DAYS_OF_WEEK.map(({ key, label }) => {
                                const isSelected = selectedDays.includes(key);
                                return (
                                    <button
                                        key={key}
                                        type="button"
                                        onClick={() => toggleDay(key)}
                                        className={cn(
                                            'px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer',
                                            isSelected
                                                ? 'bg-primary border-primary text-white shadow-xs'
                                                : 'bg-surface border-(--border) text-(--text-secondary) hover:border-(--text-secondary)',
                                        )}
                                    >
                                        {label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <Label className="text-sm font-medium text-(--text-primary) mb-1.5 block">
                                Start Time
                            </Label>
                            <Input
                                type="time"
                                value={startTime}
                                onChange={(e) => setStartTime(e.target.value)}
                                className="font-mono"
                            />
                        </div>
                        <div>
                            <Label className="text-sm font-medium text-(--text-primary) mb-1.5 block">
                                End Time
                            </Label>
                            <Input
                                type="time"
                                value={endTime}
                                onChange={(e) => setEndTime(e.target.value)}
                                className="font-mono"
                            />
                        </div>
                    </div>

                    <div>
                        <Label className="text-sm font-medium text-(--text-primary) mb-1.5 block">
                            Timezone
                        </Label>
                        <Select value={timezone} onValueChange={setTimezone}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select timezone" />
                            </SelectTrigger>
                            <SelectContent>
                                {TIMEZONES.map((tz) => (
                                    <SelectItem key={tz.value} value={tz.value}>
                                        {tz.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </DrawerBody>

                <DrawerFooter className="flex-row items-center justify-end gap-2.5">
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={() => onOpenChange(false)}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        variant="primary"
                        onClick={handleSave}
                    >
                        Save business hours
                    </Button>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
}
