'use client';

import { useMemo, useState } from 'react';
import type { Table, ColumnFiltersState } from '@tanstack/react-table';
import { Plus, Trash2, Check, Filter } from 'lucide-react';

import {
    Drawer,
    DrawerBody,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
} from '@/components/ui/drawer';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTableViewsStore, type SavedView } from '@/store/table-views-store';
import { toast } from '@/components/ui/toast';
import { cn } from '@/lib/cn';
import type {
    FilterVariant,
    TextFilterValue,
    NumberFilterValue,
    DateFilterValue,
} from './column-filter';

interface CreateViewDialogProps<T extends object> {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    table: Table<T>;
    viewsKey: string;
    currentFilters?: ColumnFiltersState;
    onApply: (filters: ColumnFiltersState) => void;
}

interface FilterableColumn {
    id: string;
    label: string;
    variant: FilterVariant;
    options: string[];
}

interface DraftFilterRule {
    id: string;
    columnId: string;
    variant: FilterVariant;
    options: string[];
    enumValue?: string[];
    textOp?: TextFilterValue['op'];
    textValue?: string;
    numberOp?: NumberFilterValue['op'];
    numberValue?: number | '';
    numberValue2?: number | '';
    datePreset?: DateFilterValue['preset'];
    dateFrom?: string;
    dateTo?: string;
}

function deriveInitialRules(
    currentFilters: ColumnFiltersState,
    columns: FilterableColumn[],
): DraftFilterRule[] {
    if (!currentFilters || currentFilters.length === 0) return [];

    const initialRules: DraftFilterRule[] = [];
    for (const cf of currentFilters) {
        const colInfo = columns.find((c) => c.id === cf.id);
        if (!colInfo) continue;

        const ruleId = `rule-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        if (colInfo.variant === 'enum') {
            const enumVal = Array.isArray(cf.value)
                ? (cf.value as string[])
                : typeof cf.value === 'string'
                  ? [cf.value]
                  : [];
            initialRules.push({
                id: ruleId,
                columnId: colInfo.id,
                variant: 'enum',
                options: colInfo.options,
                enumValue: enumVal,
            });
        } else if (colInfo.variant === 'text') {
            const textVal = cf.value as TextFilterValue | string | undefined;
            const op =
                typeof textVal === 'object' && textVal?.op
                    ? textVal.op
                    : 'contains';
            const value =
                typeof textVal === 'object' && textVal?.value
                    ? textVal.value
                    : typeof textVal === 'string'
                      ? textVal
                      : '';
            initialRules.push({
                id: ruleId,
                columnId: colInfo.id,
                variant: 'text',
                options: [],
                textOp: op,
                textValue: value,
            });
        } else if (colInfo.variant === 'number') {
            const numVal = cf.value as NumberFilterValue | undefined;
            initialRules.push({
                id: ruleId,
                columnId: colInfo.id,
                variant: 'number',
                options: [],
                numberOp: numVal?.op ?? '=',
                numberValue: numVal?.value ?? '',
                numberValue2: numVal?.value2 ?? '',
            });
        } else if (colInfo.variant === 'date') {
            const dateVal = cf.value as DateFilterValue | undefined;
            initialRules.push({
                id: ruleId,
                columnId: colInfo.id,
                variant: 'date',
                options: [],
                datePreset: dateVal?.preset ?? 'today',
                dateFrom: dateVal?.from ?? '',
                dateTo: dateVal?.to ?? '',
            });
        }
    }
    return initialRules;
}

function CreateViewForm<T extends object>({
    onOpenChange,
    table,
    viewsKey,
    currentFilters = [],
    onApply,
}: Readonly<Omit<CreateViewDialogProps<T>, 'open'>>) {
    const addView = useTableViewsStore((s) => s.add);

    // Discover all filterable leaf columns
    const filterableColumns = useMemo<FilterableColumn[]>(() => {
        return table
            .getAllLeafColumns()
            .filter((col) => {
                if (
                    col.id === 'select' ||
                    col.id === '__select' ||
                    col.id === 'actions' ||
                    col.id === 'action'
                ) {
                    return false;
                }
                if (col.id.toLowerCase().includes('action')) {
                    return false;
                }
                return true;
            })
            .map((col) => {
                const meta = col.columnDef.meta;
                const header = col.columnDef.header;
                let label = meta?.filterLabel ?? meta?.columnLabel;
                if (!label) {
                    if (typeof header === 'string' && header.trim()) {
                        label = header;
                    } else {
                        label = col.id
                            .replace(/_/g, ' ')
                            .replace(/([a-z])([A-Z])/g, '$1 $2')
                            .replace(/\b([a-z])/g, (c) => c.toUpperCase());
                    }
                }
                const variant: FilterVariant = meta?.filterVariant ?? 'text';
                let options: string[] = [];
                if (variant === 'enum') {
                    if (meta?.filterOptions && meta.filterOptions.length > 0) {
                        options = [...meta.filterOptions];
                    } else {
                        try {
                            const facetMap = col.getFacetedUniqueValues();
                            if (facetMap) {
                                options = Array.from(facetMap.keys())
                                    .map((k) => String(k ?? ''))
                                    .filter((k) => k.trim() !== '');
                            }
                        } catch {}
                    }
                }
                return {
                    id: col.id,
                    label,
                    variant,
                    options,
                };
            });
    }, [table]);

    const [name, setName] = useState('');
    const [nameError, setNameError] = useState('');
    const [rules, setRules] = useState<DraftFilterRule[]>(() =>
        deriveInitialRules(currentFilters, filterableColumns),
    );
    const [saving, setSaving] = useState(false);

    const handleAddRule = () => {
        if (filterableColumns.length === 0) return;
        const unused = filterableColumns.find(
            (c) => !rules.some((r) => r.columnId === c.id),
        );
        const target = unused ?? filterableColumns[0];

        const newRule: DraftFilterRule = {
            id: `rule-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            columnId: target.id,
            variant: target.variant,
            options: target.options,
            enumValue: [],
            textOp: 'contains',
            textValue: '',
            numberOp: '=',
            numberValue: '',
            datePreset: 'today',
        };
        setRules((prev) => [...prev, newRule]);
    };

    const handleRemoveRule = (ruleId: string) => {
        setRules((prev) => prev.filter((r) => r.id !== ruleId));
    };

    const handleColumnChange = (ruleId: string, newColId: string) => {
        const colInfo = filterableColumns.find((c) => c.id === newColId);
        if (!colInfo) return;

        setRules((prev) =>
            prev.map((r) => {
                if (r.id !== ruleId) return r;
                return {
                    ...r,
                    columnId: colInfo.id,
                    variant: colInfo.variant,
                    options: colInfo.options,
                    enumValue: [],
                    textOp: 'contains',
                    textValue: '',
                    numberOp: '=',
                    numberValue: '',
                    numberValue2: '',
                    datePreset: 'today',
                    dateFrom: '',
                    dateTo: '',
                };
            }),
        );
    };

    const toggleEnumOption = (ruleId: string, option: string) => {
        setRules((prev) =>
            prev.map((r) => {
                if (r.id !== ruleId) return r;
                const current = r.enumValue ?? [];
                const next = current.includes(option)
                    ? current.filter((x) => x !== option)
                    : [...current, option];
                return { ...r, enumValue: next };
            }),
        );
    };

    const updateTextOp = (ruleId: string, op: TextFilterValue['op']) => {
        setRules((prev) =>
            prev.map((r) => (r.id === ruleId ? { ...r, textOp: op } : r)),
        );
    };

    const updateTextValue = (ruleId: string, value: string) => {
        setRules((prev) =>
            prev.map((r) => (r.id === ruleId ? { ...r, textValue: value } : r)),
        );
    };

    const updateNumberOp = (ruleId: string, op: NumberFilterValue['op']) => {
        setRules((prev) =>
            prev.map((r) => (r.id === ruleId ? { ...r, numberOp: op } : r)),
        );
    };

    const updateNumberValue = (ruleId: string, value: string) => {
        const num = value === '' ? '' : Number(value);
        setRules((prev) =>
            prev.map((r) => (r.id === ruleId ? { ...r, numberValue: num } : r)),
        );
    };

    const updateNumberValue2 = (ruleId: string, value: string) => {
        const num = value === '' ? '' : Number(value);
        setRules((prev) =>
            prev.map((r) => (r.id === ruleId ? { ...r, numberValue2: num } : r)),
        );
    };

    const updateDatePreset = (ruleId: string, preset: DateFilterValue['preset']) => {
        setRules((prev) =>
            prev.map((r) => (r.id === ruleId ? { ...r, datePreset: preset } : r)),
        );
    };

    const updateDateFrom = (ruleId: string, from: string) => {
        setRules((prev) =>
            prev.map((r) => (r.id === ruleId ? { ...r, dateFrom: from } : r)),
        );
    };

    const updateDateTo = (ruleId: string, to: string) => {
        setRules((prev) =>
            prev.map((r) => (r.id === ruleId ? { ...r, dateTo: to } : r)),
        );
    };

    const handleSave = async () => {
        const trimmed = name.trim();
        if (!trimmed) {
            setNameError('Please enter a view name');
            return;
        }

        setSaving(true);
        try {
            const filters: ColumnFiltersState = [];
            for (const r of rules) {
                if (r.variant === 'enum') {
                    if (r.enumValue && r.enumValue.length > 0) {
                        filters.push({ id: r.columnId, value: r.enumValue });
                    }
                } else if (r.variant === 'text') {
                    if (r.textValue && r.textValue.trim() !== '') {
                        filters.push({
                            id: r.columnId,
                            value: {
                                op: r.textOp ?? 'contains',
                                value: r.textValue.trim(),
                            },
                        });
                    }
                } else if (r.variant === 'number') {
                    if (r.numberValue !== '' && r.numberValue != null) {
                        filters.push({
                            id: r.columnId,
                            value: {
                                op: r.numberOp ?? '=',
                                value: Number(r.numberValue),
                                ...(r.numberOp === 'between'
                                    ? { value2: Number(r.numberValue2) }
                                    : {}),
                            },
                        });
                    }
                } else if (r.variant === 'date') {
                    if (r.datePreset) {
                        filters.push({
                            id: r.columnId,
                            value: {
                                preset: r.datePreset,
                                ...(r.datePreset === 'between'
                                    ? { from: r.dateFrom, to: r.dateTo }
                                    : {}),
                            },
                        });
                    }
                }
            }

            const slug = trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-');
            const id = `${viewsKey}-${slug}-${Date.now()}`;
            const newView: SavedView = {
                id,
                label: trimmed,
                value: filters,
                custom: true,
            };

            await addView(viewsKey, newView);
            onApply(filters);
            toast.success(`View "${trimmed}" created`, {
                description:
                    filters.length > 0
                        ? `Applied ${filters.length} filter${filters.length > 1 ? 's' : ''}`
                        : 'Applied unfiltered view',
            });
            onOpenChange(false);
        } catch {
            toast.error('Failed to save view');
        } finally {
            setSaving(false);
        }
    };

    return (
        <DrawerContent className="max-w-2xl sm:max-w-2xl">
            <DrawerHeader>
                <DrawerTitle className="flex items-center gap-2 text-base font-semibold">
                    <Filter size={18} className="text-primary" />
                    <span>Create New View</span>
                </DrawerTitle>
                <DrawerDescription className="text-xs text-(--text-secondary)">
                    Name your custom view and configure filter rules to apply.
                </DrawerDescription>
            </DrawerHeader>

            <DrawerBody>
                {/* Shaded form container matching form sections */}
                <div className="form-fields space-y-6 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_5%,var(--surface))] p-5">
                    {/* View Name */}
                    <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                            View Name <span className="text-danger">*</span>
                        </label>
                        <Input
                            value={name}
                            onChange={(e) => {
                                setName(e.target.value);
                                if (nameError) setNameError('');
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') void handleSave();
                            }}
                            placeholder="e.g. High Priority Open Work Orders"
                            className="w-full text-sm"
                            autoFocus
                        />
                        {nameError && (
                            <p className="mt-1 text-xs text-danger">{nameError}</p>
                        )}
                    </div>

                    {/* Filter Rules */}
                    <div className="space-y-3.5">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                                    Filters to Apply
                                </span>
                                {rules.length > 0 && (
                                    <span className="rounded-full bg-primary/10 text-primary px-2 py-0.5 text-[11px] font-semibold">
                                        {rules.length}
                                    </span>
                                )}
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleAddRule}
                                leftIcon={<Plus size={14} />}
                            >
                                Add Filter
                            </Button>
                        </div>

                        {rules.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-(--border) p-6 text-center bg-surface space-y-3">
                                <p className="text-xs text-(--text-muted)">
                                    No filters added yet. This view will show all records unless filters are added.
                                </p>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={handleAddRule}
                                    leftIcon={<Plus size={14} />}
                                >
                                    Add Filter Rule
                                </Button>
                            </div>
                        ) : (
                            <div className="space-y-3.5">
                                {rules.map((rule) => (
                                    <div
                                        key={rule.id}
                                        className="rounded-xl border border-(--border-subtle) bg-surface p-4 shadow-xs space-y-3.5"
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <div className="flex items-center gap-2.5 flex-1 min-w-0">
                                                <div className="flex-1 min-w-44">
                                                    <Select
                                                        value={rule.columnId}
                                                        onValueChange={(val) =>
                                                            handleColumnChange(
                                                                rule.id,
                                                                val,
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger className="h-9.5 w-full">
                                                            <SelectValue placeholder="Select column" />
                                                        </SelectTrigger>
                                                        <SelectContent className="z-60 max-h-60">
                                                            {filterableColumns.map(
                                                                (col) => (
                                                                    <SelectItem
                                                                        key={col.id}
                                                                        value={col.id}
                                                                    >
                                                                        {col.label}
                                                                    </SelectItem>
                                                                ),
                                                            )}
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <span className="text-[10px] uppercase font-semibold text-(--text-muted) bg-(--surface-subtle) px-2.5 py-1 rounded-md border border-(--border-subtle) shrink-0">
                                                    {rule.variant}
                                                </span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleRemoveRule(rule.id)
                                                }
                                                title="Remove filter"
                                                className="rounded-lg p-1.5 text-(--text-muted) hover:text-danger hover:bg-danger/10 transition-colors cursor-pointer shrink-0"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>

                                        {/* Enum options */}
                                        {rule.variant === 'enum' && (
                                            <div className="space-y-2">
                                                <div className="text-xs text-(--text-secondary) font-medium">
                                                    Match any of the following:
                                                </div>
                                                {rule.options.length > 0 ? (
                                                    <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto p-1">
                                                        {rule.options.map((opt) => {
                                                            const isSelected =
                                                                rule.enumValue?.includes(opt);
                                                            return (
                                                                <button
                                                                    key={opt}
                                                                    type="button"
                                                                    onClick={() =>
                                                                        toggleEnumOption(
                                                                            rule.id,
                                                                            opt,
                                                                        )
                                                                    }
                                                                    className={cn(
                                                                        'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm transition-colors cursor-pointer border',
                                                                        isSelected
                                                                            ? 'border-primary bg-primary text-white font-medium shadow-xs'
                                                                            : 'border-(--border) bg-(--surface-subtle) text-(--text-secondary) hover:bg-surface hover:text-(--text-primary)',
                                                                    )}
                                                                >
                                                                    {isSelected && (
                                                                        <Check
                                                                            size={14}
                                                                            strokeWidth={2.5}
                                                                        />
                                                                    )}
                                                                    <span>{opt}</span>
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                ) : (
                                                    <input
                                                        type="text"
                                                        value={rule.enumValue?.join(', ') ?? ''}
                                                        onChange={(e) =>
                                                            setRules((prev) =>
                                                                prev.map((r) =>
                                                                    r.id === rule.id
                                                                        ? {
                                                                              ...r,
                                                                              enumValue: e.target.value
                                                                                  .split(',')
                                                                                  .map((s) => s.trim())
                                                                                  .filter(Boolean),
                                                                          }
                                                                        : r,
                                                                ),
                                                            )
                                                        }
                                                        placeholder="Comma separated values (e.g. Open, In Progress)"
                                                        className="h-9.5 w-full rounded-lg border border-(--border) bg-surface px-3 text-sm text-(--text-primary) outline-none focus:border-primary focus:ring-2 focus:ring-[color-mix(in_srgb,var(--primary)_30%,transparent)] shadow-xs"
                                                    />
                                                )}
                                            </div>
                                        )}

                                        {/* Text filters */}
                                        {rule.variant === 'text' && (
                                            <div className="flex items-center gap-2.5">
                                                <div className="w-44 shrink-0">
                                                    <Select
                                                        value={rule.textOp ?? 'contains'}
                                                        onValueChange={(val) =>
                                                            updateTextOp(
                                                                rule.id,
                                                                val as TextFilterValue['op'],
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger className="h-9.5 w-full">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent className="z-60">
                                                            <SelectItem value="contains">contains</SelectItem>
                                                            <SelectItem value="equals">equals</SelectItem>
                                                            <SelectItem value="startsWith">starts with</SelectItem>
                                                            <SelectItem value="notContains">does not contain</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <input
                                                    type="text"
                                                    value={rule.textValue ?? ''}
                                                    onChange={(e) =>
                                                        updateTextValue(
                                                            rule.id,
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Filter text..."
                                                    className="h-9.5 flex-1 rounded-lg border border-(--border) bg-surface px-3 text-sm text-(--text-primary) outline-none focus:border-primary focus:ring-2 focus:ring-[color-mix(in_srgb,var(--primary)_30%,transparent)] shadow-xs"
                                                />
                                            </div>
                                        )}

                                        {/* Number filters */}
                                        {rule.variant === 'number' && (
                                            <div className="flex items-center gap-2.5">
                                                <div className="w-32 shrink-0">
                                                    <Select
                                                        value={rule.numberOp ?? '='}
                                                        onValueChange={(val) =>
                                                            updateNumberOp(
                                                                rule.id,
                                                                val as NumberFilterValue['op'],
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger className="h-9.5 w-full">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent className="z-60">
                                                            <SelectItem value="=">=</SelectItem>
                                                            <SelectItem value=">">&gt;</SelectItem>
                                                            <SelectItem value="<">&lt;</SelectItem>
                                                            <SelectItem value="between">between</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <input
                                                    type="number"
                                                    value={rule.numberValue ?? ''}
                                                    onChange={(e) =>
                                                        updateNumberValue(
                                                            rule.id,
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Value"
                                                    className="h-9.5 w-32 rounded-lg border border-(--border) bg-surface px-3 text-sm text-(--text-primary) outline-none focus:border-primary focus:ring-2 focus:ring-[color-mix(in_srgb,var(--primary)_30%,transparent)] shadow-xs"
                                                />
                                                {rule.numberOp === 'between' && (
                                                    <>
                                                        <span className="text-xs text-(--text-muted)">
                                                            and
                                                        </span>
                                                        <input
                                                            type="number"
                                                            value={rule.numberValue2 ?? ''}
                                                            onChange={(e) =>
                                                                updateNumberValue2(
                                                                    rule.id,
                                                                    e.target.value,
                                                                )
                                                            }
                                                            placeholder="Max"
                                                            className="h-9.5 w-32 rounded-lg border border-(--border) bg-surface px-3 text-sm text-(--text-primary) outline-none focus:border-primary focus:ring-2 focus:ring-[color-mix(in_srgb,var(--primary)_30%,transparent)] shadow-xs"
                                                        />
                                                    </>
                                                )}
                                            </div>
                                        )}

                                        {/* Date filters */}
                                        {rule.variant === 'date' && (
                                            <div className="flex flex-wrap items-center gap-2.5">
                                                <div className="w-44 shrink-0">
                                                    <Select
                                                        value={rule.datePreset ?? 'today'}
                                                        onValueChange={(val) =>
                                                            updateDatePreset(
                                                                rule.id,
                                                                val as DateFilterValue['preset'],
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger className="h-9.5 w-full">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent className="z-60">
                                                            <SelectItem value="today">Today</SelectItem>
                                                            <SelectItem value="thisWeek">This Week</SelectItem>
                                                            <SelectItem value="thisMonth">This Month</SelectItem>
                                                            <SelectItem value="between">Custom Range</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                {rule.datePreset === 'between' && (
                                                    <div className="flex items-center gap-2">
                                                        <input
                                                            type="date"
                                                            value={rule.dateFrom ?? ''}
                                                            onChange={(e) =>
                                                                updateDateFrom(
                                                                    rule.id,
                                                                    e.target.value,
                                                                )
                                                            }
                                                            className="h-9.5 rounded-lg border border-(--border) bg-surface px-3 text-sm text-(--text-primary) outline-none focus:border-primary focus:ring-2 focus:ring-[color-mix(in_srgb,var(--primary)_30%,transparent)] shadow-xs"
                                                        />
                                                        <span className="text-xs text-(--text-muted)">
                                                            to
                                                        </span>
                                                        <input
                                                            type="date"
                                                            value={rule.dateTo ?? ''}
                                                            onChange={(e) =>
                                                                updateDateTo(
                                                                    rule.id,
                                                                    e.target.value,
                                                                )
                                                            }
                                                            className="h-9.5 rounded-lg border border-(--border) bg-surface px-3 text-sm text-(--text-primary) outline-none focus:border-primary focus:ring-2 focus:ring-[color-mix(in_srgb,var(--primary)_30%,transparent)] shadow-xs"
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </DrawerBody>

            <DrawerFooter className="flex-row items-center justify-end gap-2.5">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onOpenChange(false)}
                >
                    Cancel
                </Button>
                <Button
                    type="button"
                    size="sm"
                    onClick={handleSave}
                    disabled={saving}
                >
                    {saving ? 'Creating...' : 'Create View'}
                </Button>
            </DrawerFooter>
        </DrawerContent>
    );
}

export function CreateViewDialog<T extends object>({
    open,
    onOpenChange,
    ...props
}: Readonly<CreateViewDialogProps<T>>) {
    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            {open && (
                <CreateViewForm onOpenChange={onOpenChange} {...props} />
            )}
        </Drawer>
    );
}
