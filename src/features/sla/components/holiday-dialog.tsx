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
import type { SlaHoliday } from '@/features/sla/types/sla-policy.types';

type HolidayDialogProps = Readonly<{
    open: boolean;
    onOpenChange: (open: boolean) => void;
    holiday?: SlaHoliday | null;
    onSave: (holiday: { name: string; date: string; repeat: 'Once' | 'Every year' }) => void;
}>;

function formatDateForInput(dateStr: string): string {
    const parsed = Date.parse(dateStr);
    if (!isNaN(parsed)) {
        return new Date(parsed).toISOString().split('T')[0];
    }
    return dateStr;
}

function formatDateForDisplay(isoDate: string): string {
    if (!isoDate) return '';
    const d = new Date(isoDate);
    if (isNaN(d.getTime())) return isoDate;
    return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

function HolidayForm({
    holiday,
    onCancel,
    onSave,
}: Readonly<{
    holiday?: SlaHoliday | null;
    onCancel: () => void;
    onSave: (holiday: { name: string; date: string; repeat: 'Once' | 'Every year' }) => void;
}>) {
    const [name, setName] = useState(holiday?.name ?? '');
    const [date, setDate] = useState(
        holiday ? formatDateForInput(holiday.date) : new Date().toISOString().split('T')[0],
    );
    const [repeat, setRepeat] = useState<'Once' | 'Every year'>(holiday?.repeat ?? 'Once');
    const [error, setError] = useState('');

    const handleSave = () => {
        if (!name.trim()) {
            setError('Please enter a holiday name');
            return;
        }
        if (!date) {
            setError('Please pick a holiday date');
            return;
        }

        const displayDate = formatDateForDisplay(date);
        onSave({
            name: name.trim().toLowerCase(),
            date: displayDate,
            repeat,
        });
    };

    return (
        <div className="flex flex-1 flex-col overflow-hidden">
            <DrawerBody className="space-y-4">
                {error && (
                    <div className="p-2.5 rounded-lg bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400 text-xs font-medium">
                        {error}
                    </div>
                )}

                <div>
                    <Label className="text-sm font-medium text-(--text-primary) mb-1.5 block">
                        Holiday name *
                    </Label>
                    <Input
                        placeholder="e.g. diwali, Christmas, Labor Day"
                        value={name}
                        onChange={(e) => {
                            setName(e.target.value);
                            if (error) setError('');
                        }}
                    />
                </div>

                <div>
                    <Label className="text-sm font-medium text-(--text-primary) mb-1.5 block">
                        Date *
                    </Label>
                    <Input
                        type="date"
                        value={date}
                        onChange={(e) => {
                            setDate(e.target.value);
                            if (error) setError('');
                        }}
                    />
                </div>

                <div>
                    <Label className="text-sm font-medium text-(--text-primary) mb-1.5 block">
                        Repeat
                    </Label>
                    <Select
                        value={repeat}
                        onValueChange={(val) => setRepeat(val as 'Once' | 'Every year')}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select repeat schedule" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Once">Once</SelectItem>
                            <SelectItem value="Every year">Every year</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </DrawerBody>

            <DrawerFooter className="flex-row items-center justify-end gap-2.5">
                <Button
                    type="button"
                    variant="secondary"
                    onClick={onCancel}
                >
                    Cancel
                </Button>
                <Button
                    type="button"
                    variant="primary"
                    onClick={handleSave}
                >
                    {holiday ? 'Save holiday' : 'Add holiday'}
                </Button>
            </DrawerFooter>
        </div>
    );
}

export function HolidayDialog({
    open,
    onOpenChange,
    holiday,
    onSave,
}: HolidayDialogProps) {
    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <DrawerContent className="max-w-md sm:max-w-md">
                <DrawerHeader>
                    <DrawerTitle className="text-lg font-semibold text-(--text-primary)">
                        {holiday ? 'Edit Holiday' : 'Add Holiday'}
                    </DrawerTitle>
                    <DrawerDescription className="text-xs text-(--text-secondary) mt-1">
                        Holidays are excluded from business hour calculations for SLA deadlines.
                    </DrawerDescription>
                </DrawerHeader>

                {open && (
                    <HolidayForm
                        key={holiday?.id ?? 'new-holiday'}
                        holiday={holiday}
                        onCancel={() => onOpenChange(false)}
                        onSave={(hData) => {
                            onSave(hData);
                            onOpenChange(false);
                        }}
                    />
                )}
            </DrawerContent>
        </Drawer>
    );
}
