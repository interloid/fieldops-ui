'use client';

import { X } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

import {
    activeFilterCount,
    emptyFilters,
    type ReportFilters,
} from '../data/report-config';
import type { ReportSource } from '../data/report-sources';
import { facetValues } from '../lib/run-report';
import type { ReportRow } from '../lib/use-report-rows';

type Props = Readonly<{
    source: ReportSource;
    rows: ReportRow[];
    filters: ReportFilters;
    onChange: (filters: ReportFilters) => void;
    /** Drops the internal heading and packs fields tighter for panel use. */
    compact?: boolean;
}>;

const ALL = '__all__';

export function ReportFilterBar({
    source,
    rows,
    filters,
    onChange,
    compact = false,
}: Props) {
    const count = activeFilterCount(filters);

    const setFacet = (key: string, value: string) => {
        const facets = { ...filters.facets };
        if (value === ALL) delete facets[key];
        else facets[key] = [value];
        onChange({ ...filters, facets });
    };

    return (
        <div className={compact ? 'space-y-3' : 'space-y-4'}>
            {(!compact || count > 0) && (
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        {!compact && (
                            <h4 className="text-sm font-semibold text-(--text-primary)">
                                Filters
                            </h4>
                        )}
                        {count > 0 && (
                            <Badge variant="primary">{count} active</Badge>
                        )}
                    </div>

                    {count > 0 && (
                        <Button
                            size="sm"
                            variant="ghost"
                            leftIcon={<X size={14} />}
                            onClick={() => onChange(emptyFilters())}
                        >
                            Clear
                        </Button>
                    )}
                </div>
            )}

            <div
                className={
                    compact
                        ? 'grid gap-3 sm:grid-cols-2'
                        : 'grid gap-4 sm:grid-cols-2 lg:grid-cols-4'
                }
            >
                <FormField label="Search">
                    <Input
                        value={filters.search}
                        placeholder={`Search ${source.label.toLowerCase()}…`}
                        onChange={(e) =>
                            onChange({ ...filters, search: e.target.value })
                        }
                    />
                </FormField>

                {source.dateField ? (
                    <>
                        <FormField label="From">
                            <Input
                                type="date"
                                value={filters.from}
                                onChange={(e) =>
                                    onChange({ ...filters, from: e.target.value })
                                }
                            />
                        </FormField>
                        <FormField label="To">
                            <Input
                                type="date"
                                value={filters.to}
                                onChange={(e) =>
                                    onChange({ ...filters, to: e.target.value })
                                }
                            />
                        </FormField>
                    </>
                ) : null}

                {source.facets.map((facet) => {
                    const values = facetValues(rows, facet.key);
                    const selected = filters.facets[facet.key]?.[0] ?? ALL;

                    return (
                        <FormField key={facet.key} label={facet.label}>
                            <Select
                                value={selected}
                                onValueChange={(v) => setFacet(facet.key, v)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="All" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value={ALL}>All</SelectItem>
                                    {values.map((v) => (
                                        <SelectItem key={v} value={v}>
                                            {v}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </FormField>
                    );
                })}
            </div>

            {source.dateField && (
                <p className="text-xs text-(--text-secondary)">
                    Date range applies to{' '}
                    <span className="font-medium">
                        {source.columns.find((c) => c.key === source.dateField)
                            ?.label ?? source.dateField}
                    </span>
                    .
                </p>
            )}
        </div>
    );
}
