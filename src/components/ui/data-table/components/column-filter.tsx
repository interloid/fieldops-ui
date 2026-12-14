'use client';

import { useState, useEffect } from 'react';
import type { Column, FilterFn, RowData } from '@tanstack/react-table';
import { Check, Filter, X } from 'lucide-react';

import { Input } from '@/components/ui/input';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/cn';

/* ------------------------------------------------------------------ */
/* Filter value shapes                                                 */
/* ------------------------------------------------------------------ */

export type FilterVariant = 'enum' | 'text' | 'number' | 'date';

export type TextFilterValue = {
    op: 'contains' | 'notContains' | 'equals' | 'startsWith';
    value: string;
};

export type NumberFilterValue = {
    op: '=' | '>' | '<' | 'between';
    value: number | '';
    value2?: number | '';
};

export type DateFilterValue = {
    preset: 'today' | 'thisWeek' | 'thisMonth' | 'between';
    from?: string;
    to?: string;
};

declare module '@tanstack/react-table' {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    interface ColumnMeta<TData extends RowData, TValue> {
        filterVariant?: FilterVariant;
        /** Fixed enum options. If omitted, derived from the data facet. */
        filterOptions?: readonly string[];
        /** Human label shown in the filter popover heading. */
        filterLabel?: string;
        /** Hidden until enabled via the column picker (e.g. relation columns). */
        defaultHidden?: boolean;
        /** Label shown in the column show/hide picker. */
        columnLabel?: string;
        /** Marks a column that surfaces related-entity info (grouped in picker). */
        relation?: boolean;
    }
}

/* ------------------------------------------------------------------ */
/* Filter functions                                                    */
/* ------------------------------------------------------------------ */

const enumFilter: FilterFn<unknown> = (row, columnId, value: string[]) => {
    if (!value?.length) return true;
    return value.includes(String(row.getValue(columnId)));
};

const textFilter: FilterFn<unknown> = (
    row,
    columnId,
    value: TextFilterValue,
) => {
    if (!value?.value) return true;
    const cell = String(row.getValue(columnId) ?? '').toLowerCase();
    const q = value.value.toLowerCase();
    switch (value.op) {
        case 'equals':
            return cell === q;
        case 'startsWith':
            return cell.startsWith(q);
        case 'notContains':
            return !cell.includes(q);
        case 'contains':
        default:
            return cell.includes(q);
    }
};

const numberFilter: FilterFn<unknown> = (
    row,
    columnId,
    value: NumberFilterValue,
) => {
    if (value?.value === '' || value?.value == null) return true;
    const cell = Number(row.getValue(columnId));
    const a = Number(value.value);
    switch (value.op) {
        case '>':
            return cell > a;
        case '<':
            return cell < a;
        case 'between': {
            const b = Number(value.value2);
            if (value.value2 === '' || value.value2 == null) return cell >= a;
            return cell >= a && cell <= b;
        }
        case '=':
        default:
            return cell === a;
    }
};

const startOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate());

const dateFilter: FilterFn<unknown> = (
    row,
    columnId,
    value: DateFilterValue,
) => {
    if (!value?.preset) return true;
    const raw = row.getValue(columnId);
    if (!raw) return false;
    const cell = startOfDay(new Date(String(raw)));
    if (Number.isNaN(cell.getTime())) return false;
    const now = new Date();
    const today = startOfDay(now);

    switch (value.preset) {
        case 'today':
            return cell.getTime() === today.getTime();
        case 'thisWeek': {
            const day = (today.getDay() + 6) % 7; // Monday = 0
            const monday = new Date(today);
            monday.setDate(today.getDate() - day);
            const sunday = new Date(monday);
            sunday.setDate(monday.getDate() + 6);
            return cell >= monday && cell <= sunday;
        }
        case 'thisMonth':
            return (
                cell.getMonth() === today.getMonth() &&
                cell.getFullYear() === today.getFullYear()
            );
        case 'between': {
            const from = value.from ? startOfDay(new Date(value.from)) : null;
            const to = value.to ? startOfDay(new Date(value.to)) : null;
            if (from && cell < from) return false;
            if (to && cell > to) return false;
            return Boolean(from || to);
        }
        default:
            return true;
    }
};

export const filterFns = {
    enum: enumFilter,
    text: textFilter,
    number: numberFilter,
    date: dateFilter,
} as const;

export function filterFnForVariant<T>(variant: FilterVariant): FilterFn<T> {
    // The filter fns are row-type agnostic; this cast bridges them to the
    // caller's row type without weakening the fns' own signatures.
    return filterFns[variant] as unknown as FilterFn<T>;
}

/* ------------------------------------------------------------------ */
/* Header control                                                      */
/* ------------------------------------------------------------------ */

function isActive(variant: FilterVariant, v: unknown): boolean {
    if (v == null) return false;
    if (variant === 'enum') return Array.isArray(v) && v.length > 0;
    if (variant === 'text') return Boolean((v as TextFilterValue).value);
    if (variant === 'number') {
        const n = v as NumberFilterValue;
        return n.value !== '' && n.value != null;
    }
    if (variant === 'date') return Boolean((v as DateFilterValue).preset);
    return false;
}

export function ColumnFilter<T>({ column }: Readonly<{ column: Column<T, unknown> }>) {
    const variant = column.columnDef.meta?.filterVariant;
    const [open, setOpen] = useState(false);
    const value = column.getFilterValue();
    if (!variant) return null;
    const active = isActive(variant, value);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    aria-label="Filter column"
                    onClick={(e) => e.stopPropagation()}
                    className={cn(
                        'flex h-6 w-6 items-center justify-center rounded-md transition-all duration-150',
                        active
                            ? 'bg-(--primary-soft) text-primary ring-1 ring-primary opacity-100'
                            : 'text-(--text-muted) opacity-0 group-hover/th:opacity-100 hover:text-(--text-primary) hover:bg-[color-mix(in_srgb,var(--text-secondary)_12%,transparent)]',
                    )}
                >
                    <Filter size={12} className={active ? 'fill-primary' : ''} />
                </button>
            </PopoverTrigger>
            <PopoverContent
                align="start"
                onClick={(e) => e.stopPropagation()}
                className="w-64 space-y-3 rounded-xl border border-(--border) bg-surface p-3 shadow-lg"
            >
                <div className="flex items-center justify-between border-b border-(--border-subtle) pb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                        Filter {column.columnDef.meta?.filterLabel ?? ''}
                    </span>
                    {active && (
                        <button
                            type="button"
                            onClick={() => {
                                column.setFilterValue(undefined);
                                setOpen(false);
                            }}
                            className="inline-flex items-center gap-1 text-xs font-medium text-(--text-secondary) transition-colors hover:text-danger"
                        >
                            <X size={12} />
                            Clear
                        </button>
                    )}
                </div>

                {variant === 'enum' && <EnumControl column={column} />}
                {variant === 'text' && <TextControl column={column} />}
                {variant === 'number' && <NumberControl column={column} />}
                {variant === 'date' && <DateControl column={column} />}
            </PopoverContent>
        </Popover>
    );
}

/* --- enum: checkbox multi-select -------------------------------------- */

function EnumControl<T>({ column }: Readonly<{ column: Column<T, unknown> }>) {
    const selected = (column.getFilterValue() as string[]) ?? [];
    const fixed = column.columnDef.meta?.filterOptions;
    const options =
        fixed ??
        Array.from(column.getFacetedUniqueValues().keys())
            .filter((k) => k != null && k !== '')
            .map(String)
            .sort();

    const toggle = (opt: string, checked: boolean) => {
        const next = checked
            ? [...selected, opt]
            : selected.filter((s) => s !== opt);
        column.setFilterValue(next.length ? next : undefined);
    };

    return (
        <div className="max-h-56 space-y-0.5 overflow-y-auto pr-0.5">
            {options.length === 0 && (
                <p className="py-2 text-xs text-(--text-secondary)">
                    No values available.
                </p>
            )}
            {options.map((opt) => {
                const isChecked = selected.includes(opt);
                return (
                    <button
                        key={opt}
                        type="button"
                        onClick={() => toggle(opt, !isChecked)}
                        className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-xs font-medium text-(--text-primary) transition-colors hover:bg-(--surface-hover)"
                    >
                        <span
                            className={cn(
                                'flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors',
                                isChecked
                                    ? 'border-primary bg-primary text-white shadow-xs'
                                    : 'border-(--border) bg-surface',
                            )}
                        >
                            {isChecked && <Check size={11} strokeWidth={2.5} />}
                        </span>
                        <span className="truncate">{opt}</span>
                    </button>
                );
            })}
        </div>
    );
}

/* --- text: operator + value ------------------------------------------- */

const TEXT_OPS: { value: TextFilterValue['op']; label: string }[] = [
    { value: 'contains', label: 'Contains' },
    { value: 'notContains', label: 'Does not contain' },
    { value: 'equals', label: 'Equals' },
    { value: 'startsWith', label: 'Starts with' },
];

function TextControl<T>({ column }: Readonly<{ column: Column<T, unknown> }>) {
    const filterValue = column.getFilterValue() as TextFilterValue | undefined;
    const [op, setOp] = useState<TextFilterValue['op']>(filterValue?.op ?? 'contains');
    const [value, setValue] = useState(filterValue?.value ?? '');

    useEffect(() => {
        if (filterValue) {
            setOp(filterValue.op);
            setValue(filterValue.value);
        } else {
            setValue('');
        }
    }, [filterValue]);

    const handleOpChange = (newOp: TextFilterValue['op']) => {
        setOp(newOp);
        if (value.trim()) {
            column.setFilterValue({ op: newOp, value });
        }
    };

    const handleValueChange = (newValue: string) => {
        setValue(newValue);
        if (newValue.trim()) {
            column.setFilterValue({ op, value: newValue });
        } else {
            column.setFilterValue(undefined);
        }
    };

    return (
        <div className="space-y-2">
            <Select
                value={op}
                onValueChange={(newOp) =>
                    handleOpChange(newOp as TextFilterValue['op'])
                }
            >
                <SelectTrigger className="h-8.5 w-full text-xs">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {TEXT_OPS.map((o) => (
                        <SelectItem key={o.value} value={o.value} className="text-xs">
                            {o.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <Input
                autoFocus
                value={value}
                onChange={(e) => handleValueChange(e.target.value)}
                placeholder="Search value..."
                className="h-8.5 text-xs"
            />
        </div>
    );
}

/* --- number: operator + value(s) -------------------------------------- */

const NUMBER_OPS: { value: NumberFilterValue['op']; label: string }[] = [
    { value: '=', label: 'Equals' },
    { value: '>', label: 'Greater than' },
    { value: '<', label: 'Less than' },
    { value: 'between', label: 'Between' },
];

function NumberControl<T>({ column }: Readonly<{ column: Column<T, unknown> }>) {
    const filterValue = column.getFilterValue() as NumberFilterValue | undefined;
    const [op, setOp] = useState<NumberFilterValue['op']>(filterValue?.op ?? '=');
    const [value, setValue] = useState<number | ''>(filterValue?.value ?? '');
    const [value2, setValue2] = useState<number | ''>(filterValue?.value2 ?? '');

    useEffect(() => {
        if (filterValue) {
            setOp(filterValue.op);
            setValue(filterValue.value);
            setValue2(filterValue.value2 ?? '');
        } else {
            setValue('');
            setValue2('');
        }
    }, [filterValue]);

    const num = (s: string): number | '' => (s === '' ? '' : Number(s));

    const applyFilter = (
        nextOp: NumberFilterValue['op'],
        nextVal: number | '',
        nextVal2?: number | ''
    ) => {
        if (nextVal !== '' && nextVal != null && !Number.isNaN(nextVal)) {
            column.setFilterValue({
                op: nextOp,
                value: nextVal,
                ...(nextOp === 'between' ? { value2: nextVal2 } : {}),
            });
        } else {
            column.setFilterValue(undefined);
        }
    };

    const handleOpChange = (newOp: NumberFilterValue['op']) => {
        setOp(newOp);
        applyFilter(newOp, value, value2);
    };

    const handleValueChange = (newVal: number | '') => {
        setValue(newVal);
        applyFilter(op, newVal, value2);
    };

    const handleValue2Change = (newVal2: number | '') => {
        setValue2(newVal2);
        applyFilter(op, value, newVal2);
    };

    return (
        <div className="space-y-2">
            <Select
                value={op}
                onValueChange={(newOp) =>
                    handleOpChange(newOp as NumberFilterValue['op'])
                }
            >
                <SelectTrigger className="h-8.5 w-full text-xs">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {NUMBER_OPS.map((o) => (
                        <SelectItem key={o.value} value={o.value} className="text-xs">
                            {o.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <div className="flex items-center gap-2">
                <Input
                    type="number"
                    value={value}
                    onChange={(e) => handleValueChange(num(e.target.value))}
                    placeholder={op === 'between' ? 'Min' : 'Value'}
                    className="h-8.5 text-xs"
                />
                {op === 'between' && (
                    <Input
                        type="number"
                        value={value2}
                        onChange={(e) => handleValue2Change(num(e.target.value))}
                        placeholder="Max"
                        className="h-8.5 text-xs"
                    />
                )}
            </div>
        </div>
    );
}

/* --- date: presets + between ------------------------------------------ */

const DATE_PRESETS: { value: DateFilterValue['preset']; label: string }[] = [
    { value: 'today', label: 'Today' },
    { value: 'thisWeek', label: 'This week' },
    { value: 'thisMonth', label: 'This month' },
    { value: 'between', label: 'Custom range' },
];

function DateControl<T>({ column }: Readonly<{ column: Column<T, unknown> }>) {
    const current = column.getFilterValue() as DateFilterValue | undefined;
    const set = (preset: DateFilterValue['preset']) =>
        column.setFilterValue({ preset, from: current?.from, to: current?.to });
    return (
        <div className="space-y-2">
            <div className="grid grid-cols-2 gap-1.5">
                {DATE_PRESETS.map((p) => (
                    <button
                        key={p.value}
                        type="button"
                        onClick={() => set(p.value)}
                        className={cn(
                            'rounded-lg px-2 py-1.5 text-xs font-medium transition-all duration-150',
                            current?.preset === p.value
                                ? 'bg-primary text-white shadow-xs'
                                : 'bg-(--surface-muted) text-(--text-secondary) border border-(--border-subtle) hover:bg-(--surface-hover) hover:text-(--text-primary)',
                        )}
                    >
                        {p.label}
                    </button>
                ))}
            </div>
            {current?.preset === 'between' && (
                <div className="space-y-2 pt-1 border-t border-(--border-subtle)">
                    <label className="block text-xs font-medium text-(--text-secondary)">
                        From
                        <Input
                            type="date"
                            value={current.from ?? ''}
                            onChange={(e) =>
                                column.setFilterValue({
                                    ...current,
                                    from: e.target.value,
                                })
                            }
                            className="mt-1 h-8.5 text-xs"
                        />
                    </label>
                    <label className="block text-xs font-medium text-(--text-secondary)">
                        To
                        <Input
                            type="date"
                            value={current.to ?? ''}
                            onChange={(e) =>
                                column.setFilterValue({
                                    ...current,
                                    to: e.target.value,
                                })
                            }
                            className="mt-1 h-8.5 text-xs"
                        />
                    </label>
                </div>
            )}
        </div>
    );
}
