'use client';

import { useEffect, useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    ArrowRightCircle,
    CheckCircle2,
    DollarSign,
    Eye,
    FileSpreadsheet,
    Plus,
    ReceiptText,
    Send,
    Trash2,
} from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import {
    Drawer,
    DrawerBody,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from '@/components/ui/drawer';
import { FormField } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/ui/stat-card';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/toast';
import { customerSeed } from '@/features/customers/data/customers';
import { technicianSeed } from '@/features/technicians/data/technicians';
import { useMounted } from '@/hooks/use-mounted';
import { useCustomersStore } from '@/store/customers-store';
import { useTechniciansStore } from '@/store/technicians-store';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import {
    calcSubtotal,
    calcTotal,
    type LineItem,
    type QuoteRecord,
    type QuoteStatus,
    useCommercialStore,
} from '../store/commercial-store';

const STATUS_VARIANT: Record<QuoteStatus, BadgeVariant> = {
    Draft: 'neutral',
    Sent: 'primary',
    Approved: 'success',
    Declined: 'danger',
    Converted: 'neutral',
};

export function QuotesView() {
    const mounted = useMounted();
    const quotes = useCommercialStore((s) => s.quotes);
    const quotesHydrated = useCommercialStore((s) => s.quotesHydrated);
    const fetchQuotes = useCommercialStore((s) => s.fetchQuotes);
    const addQuote = useCommercialStore((s) => s.addQuote);
    const setQuoteStatus = useCommercialStore((s) => s.setQuoteStatus);
    const convertQuoteToInvoice = useCommercialStore((s) => s.convertQuoteToInvoice);

    useEffect(() => {
        if (!quotesHydrated) void fetchQuotes();
    }, [quotesHydrated, fetchQuotes]);

    const storeCustomers = useCustomersStore((s) => s.items);
    const customers = storeCustomers.length > 0 ? storeCustomers : customerSeed;
    const storeTechs = useTechniciansStore((s) => s.items);
    const technicians = storeTechs.length > 0 ? storeTechs : technicianSeed;
    const addWorkOrder = useWorkOrdersStore((s) => s.add);

    const [selected, setSelected] = useState<QuoteRecord | null>(null);
    const [openCreate, setOpenCreate] = useState(false);

    const [form, setForm] = useState({
        customer: customers[0]?.name ?? 'Pepsi',
        site: 'Main Facility',
        title: '',
        validUntil: '2026-12-30',
        taxRatePct: 10,
        notes: '',
    });
    const [lines, setLines] = useState<LineItem[]>([
        { id: 'new-1', description: 'Field Technician Labor', kind: 'Labor', qty: 4, unitPrice: 110 },
        { id: 'new-2', description: 'Replacement Part / Consumables', kind: 'Part', qty: 1, unitPrice: 250 },
    ]);

    const stats = useMemo(() => {
        const totalPipeline = quotes.reduce(
            (sum, q) => sum + calcTotal(q.items, q.taxRatePct),
            0,
        );
        const approved = quotes.filter(
            (q) => q.status === 'Approved' || q.status === 'Converted',
        ).length;
        const winRate =
            quotes.length > 0 ? Math.round((approved / quotes.length) * 100) : 0;
        const awaiting = quotes.filter((q) => q.status === 'Sent').length;
        return {
            count: quotes.length,
            totalPipeline,
            winRate,
            awaiting,
        };
    }, [quotes]);

    const handleConvertToWo = async (quote: QuoteRecord) => {
        const woNo = `WO-${Math.floor(1200 + Math.random() * 700)}`;
        try {
            await addWorkOrder({
                customer: quote.customer,
                serviceType: 'Repair',
                priority: 'High',
                status: 'Open',
                technician: technicians[0]?.name ?? 'Arjun Mehta',
                location: quote.site,
                due: quote.validUntil,
                estimatedHours: 4,
                description: `Converted from ${quote.quoteNo}: ${quote.title}`,
            });
        } catch {
            // Local fallback when API offline
        }
        setQuoteStatus(quote.id, 'Converted', woNo);
        toast.success('Work order created', { description: `${quote.quoteNo} converted to ${woNo}.` });
    };

    const columns: ColumnDef<QuoteRecord>[] = useMemo(
        () => [
            {
                accessorKey: 'quoteNo',
                header: 'Quote #',
                meta: { filterVariant: 'text', filterLabel: 'Quote #' },
                cell: ({ row }) => (
                    <div>
                        <p className="font-mono font-semibold text-(--text-primary)">
                            {row.original.quoteNo}
                        </p>
                        <p className="text-xs text-(--text-secondary)">
                            Valid until {row.original.validUntil}
                        </p>
                    </div>
                ),
            },
            {
                accessorKey: 'title',
                header: 'Proposal & Client',
                meta: { filterVariant: 'text', filterLabel: 'Title' },
                cell: ({ row }) => (
                    <div className="max-w-xs">
                        <p className="truncate font-medium text-(--text-primary)">
                            {row.original.title}
                        </p>
                        <p className="truncate text-xs text-(--text-secondary)">
                            {row.original.customer} · {row.original.site}
                        </p>
                    </div>
                ),
            },
            {
                id: 'amount',
                header: 'Total (incl. tax)',
                accessorFn: (r) => calcTotal(r.items, r.taxRatePct),
                cell: ({ row }) => (
                    <span className="font-semibold text-(--text-primary)">
                        ${calcTotal(row.original.items, row.original.taxRatePct).toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                        })}
                    </span>
                ),
            },
            {
                accessorKey: 'status',
                header: 'Status',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Status',
                    filterOptions: ['Draft', 'Sent', 'Approved', 'Declined', 'Converted'],
                },
                cell: ({ row }) => (
                    <div className="flex flex-col gap-0.5">
                        <Badge variant={STATUS_VARIANT[row.original.status]}>
                            {row.original.status}
                        </Badge>
                        {row.original.linkedWorkOrderNo && (
                            <span className="font-mono text-[11px] text-primary">
                                {row.original.linkedWorkOrderNo}
                            </span>
                        )}
                    </div>
                ),
            },
            {
                id: 'actions',
                header: '',
                cell: ({ row }) => (
                    <div className="flex items-center justify-end gap-1">
                        <Button
                            size="sm"
                            variant="ghost"
                            aria-label="Inspect quote"
                            onClick={() => setSelected(row.original)}
                        >
                            <Eye size={14} />
                        </Button>
                        {row.original.status === 'Approved' && (
                            <Button
                                size="sm"
                                variant="outline"
                                leftIcon={<ArrowRightCircle size={13} />}
                                onClick={() => void handleConvertToWo(row.original)}
                            >
                                Convert to WO
                            </Button>
                        )}
                    </div>
                ),
            },
        ],
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [technicians],
    );

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.title.trim() || lines.length === 0) return;
        addQuote({
            customer: form.customer,
            site: form.site.trim() || 'Primary Site',
            title: form.title.trim(),
            validUntil: form.validUntil,
            taxRatePct: Number(form.taxRatePct),
            items: lines,
            notes: form.notes.trim() || undefined,
        });
        toast.success('Quote created', { description: `Draft estimate saved for ${form.customer}.` });
        setForm((f) => ({ ...f, title: '', notes: '' }));
        setOpenCreate(false);
    };

    const liveSelected = selected
        ? quotes.find((q) => q.id === selected.id) ?? null
        : null;

    if (!mounted) {
        return (
            <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <Skeleton key={i} className="h-32 w-full rounded-2xl" />
                    ))}
                </div>
                <Skeleton className="h-96 w-full rounded-2xl" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div style={autoGridStyle(230)} className="grid gap-4">
                <StatCard
                    title="Active Quotes"
                    value={String(stats.count)}
                    change="+2 this week"
                    icon={ReceiptText}
                    tone="primary"
                    chartData={[1, 2, 2, 3, 2, 3, stats.count]}
                />
                <StatCard
                    title="Estimate Pipeline"
                    value={`$${stats.totalPipeline.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
                    change="+18% MoM"
                    icon={DollarSign}
                    tone="success"
                    chartData={[3200, 4100, 4800, 5200, 6100, 6500, stats.totalPipeline]}
                />
                <StatCard
                    title="Approval Rate"
                    value={`${stats.winRate}%`}
                    change="Strong conversion"
                    icon={CheckCircle2}
                    tone="info"
                    chartData={[50, 55, 60, 62, 65, 66, stats.winRate]}
                />
                <StatCard
                    title="Awaiting Client"
                    value={String(stats.awaiting)}
                    change="Pending e-sign"
                    icon={Send}
                    tone="warning"
                    chartData={[2, 2, 1, 2, 1, 1, stats.awaiting]}
                />
            </div>

            <DataTable
                columns={columns}
                data={quotes}
                searchPlaceholder="Search quote #, customer, proposal..."
                recordLabel="quotes"
                exportFileName="fieldops-quotes"
                actions={
                    <Drawer open={openCreate} onOpenChange={setOpenCreate}>
                        <DrawerTrigger asChild>
                            <Button size="sm" leftIcon={<Plus size={15} />}>
                                New Quote
                            </Button>
                        </DrawerTrigger>
                        <DrawerContent className="max-w-2xl sm:max-w-2xl">
                            <DrawerHeader>
                                <DrawerTitle>Build Field Estimate</DrawerTitle>
                                <DrawerDescription>
                                    Itemize labor, spare parts, and taxes for customer approval.
                                </DrawerDescription>
                            </DrawerHeader>
                            <form onSubmit={handleCreate} className="flex flex-1 flex-col overflow-hidden">
                                <DrawerBody className="space-y-4">
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <FormField label="Customer" required>
                                        <Select
                                            value={form.customer}
                                            onValueChange={(v) => setForm({ ...form, customer: v })}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {customers.map((c) => (
                                                    <SelectItem key={c.id} value={c.name}>
                                                        {c.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </FormField>
                                    <FormField label="Service Site" required>
                                        <Input
                                            required
                                            value={form.site}
                                            onChange={(e) => setForm({ ...form, site: e.target.value })}
                                        />
                                    </FormField>
                                </div>
                                <FormField label="Proposal Title" required>
                                    <Input
                                        required
                                        placeholder="e.g. Chiller Compressor Replacement & Commissioning"
                                        value={form.title}
                                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                                    />
                                </FormField>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <FormField label="Valid Until" required>
                                        <Input
                                            type="date"
                                            required
                                            value={form.validUntil}
                                            onChange={(e) =>
                                                setForm({ ...form, validUntil: e.target.value })
                                            }
                                        />
                                    </FormField>
                                    <FormField label="Tax Rate (%)" required>
                                        <Input
                                            type="number"
                                            min={0}
                                            max={40}
                                            value={form.taxRatePct}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    taxRatePct: Number(e.target.value),
                                                })
                                            }
                                        />
                                    </FormField>
                                </div>

                                <div className="space-y-2 rounded-xl border border-(--border-subtle) bg-(--surface-muted) p-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                                            Line Items
                                        </span>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            leftIcon={<Plus size={13} />}
                                            onClick={() =>
                                                setLines((prev) => [
                                                    ...prev,
                                                    {
                                                        id: `line-${Date.now()}`,
                                                        description: 'Additional Line Item',
                                                        kind: 'Part',
                                                        qty: 1,
                                                        unitPrice: 100,
                                                    },
                                                ])
                                            }
                                        >
                                            Add Line
                                        </Button>
                                    </div>
                                    {lines.map((line, idx) => (
                                        <div
                                            key={line.id}
                                            className="grid grid-cols-12 items-center gap-2"
                                        >
                                            <Input
                                                className="col-span-6"
                                                value={line.description}
                                                onChange={(e) =>
                                                    setLines((prev) =>
                                                        prev.map((l, i) =>
                                                            i === idx
                                                                ? { ...l, description: e.target.value }
                                                                : l,
                                                        ),
                                                    )
                                                }
                                            />
                                            <Input
                                                type="number"
                                                min={1}
                                                className="col-span-2"
                                                value={line.qty}
                                                onChange={(e) =>
                                                    setLines((prev) =>
                                                        prev.map((l, i) =>
                                                            i === idx
                                                                ? { ...l, qty: Number(e.target.value) }
                                                                : l,
                                                        ),
                                                    )
                                                }
                                            />
                                            <Input
                                                type="number"
                                                min={0}
                                                className="col-span-3"
                                                value={line.unitPrice}
                                                onChange={(e) =>
                                                    setLines((prev) =>
                                                        prev.map((l, i) =>
                                                            i === idx
                                                                ? {
                                                                      ...l,
                                                                      unitPrice: Number(e.target.value),
                                                                  }
                                                                : l,
                                                        ),
                                                    )
                                                }
                                            />
                                            <button
                                                type="button"
                                                aria-label="Remove line"
                                                onClick={() =>
                                                    setLines((prev) =>
                                                        prev.filter((_, i) => i !== idx),
                                                    )
                                                }
                                                className="col-span-1 flex justify-center text-(--text-secondary) hover:text-danger"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    ))}
                                    <div className="flex justify-end pt-2 text-sm font-semibold text-(--text-primary)">
                                        Estimated Total: $
                                        {calcTotal(lines, form.taxRatePct).toFixed(2)}
                                    </div>
                                </div>

                                <FormField label="Client Notes">
                                    <Textarea
                                        rows={2}
                                        placeholder="Terms, warranty inclusion, or site access notes..."
                                        value={form.notes}
                                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                                    />
                                </FormField>
                                </DrawerBody>
                                <DrawerFooter className="flex-row items-center justify-end gap-2">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => setOpenCreate(false)}
                                    >
                                        Cancel
                                    </Button>
                                    <Button type="submit">Save Draft Quote</Button>
                                </DrawerFooter>
                            </form>
                        </DrawerContent>
                    </Drawer>
                }
            />

            <Drawer
                open={Boolean(liveSelected)}
                onOpenChange={(open) => {
                    if (!open) setSelected(null);
                }}
            >
                <DrawerContent>
                    {liveSelected && (
                        <>
                            <DrawerHeader>
                                <DrawerTitle>{liveSelected.quoteNo}</DrawerTitle>
                                <DrawerDescription>
                                    {liveSelected.customer} · {liveSelected.title}
                                </DrawerDescription>
                            </DrawerHeader>
                            <DrawerBody className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <Badge variant={STATUS_VARIANT[liveSelected.status]}>
                                        {liveSelected.status}
                                    </Badge>
                                    <span className="text-xs text-(--text-secondary)">
                                        Valid until {liveSelected.validUntil}
                                    </span>
                                </div>

                                <div className="divide-y divide-(--border-subtle) rounded-xl border border-(--border-subtle)">
                                    {(liveSelected.items ?? []).map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex items-center justify-between px-4 py-3 text-sm"
                                        >
                                            <div>
                                                <p className="font-medium text-(--text-primary)">
                                                    {item.description}
                                                </p>
                                                <p className="text-xs text-(--text-secondary)">
                                                    {item.kind} · {item.qty} × ${item.unitPrice.toFixed(2)}
                                                </p>
                                            </div>
                                            <span className="font-semibold text-(--text-primary)">
                                                ${(item.qty * item.unitPrice).toFixed(2)}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <div className="rounded-xl border border-(--border-subtle) bg-(--surface-muted) p-4 space-y-1.5 text-sm">
                                    <div className="flex justify-between text-(--text-secondary)">
                                        <span>Subtotal</span>
                                        <span>${calcSubtotal(liveSelected.items).toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-(--text-secondary)">
                                        <span>Tax ({liveSelected.taxRatePct}%)</span>
                                        <span>
                                            $
                                            {(
                                                calcTotal(liveSelected.items, liveSelected.taxRatePct) -
                                                calcSubtotal(liveSelected.items)
                                            ).toFixed(2)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between border-t border-(--border-subtle) pt-2 text-base font-bold text-(--text-primary)">
                                        <span>Total Estimate</span>
                                        <span>
                                            ${calcTotal(liveSelected.items, liveSelected.taxRatePct).toFixed(2)}
                                        </span>
                                    </div>
                                </div>
                            </DrawerBody>
                            <DrawerFooter className="flex flex-wrap items-center justify-between gap-2">
                                {liveSelected.status === 'Draft' && (
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        leftIcon={<Send size={14} />}
                                        onClick={() => {
                                            setQuoteStatus(liveSelected.id, 'Sent');
                                            toast.success('Quote sent to client');
                                        }}
                                    >
                                        Send to Client
                                    </Button>
                                )}
                                {liveSelected.status === 'Sent' && (
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        leftIcon={<CheckCircle2 size={14} />}
                                        onClick={() => {
                                            setQuoteStatus(liveSelected.id, 'Approved');
                                            toast.success('Quote marked approved');
                                        }}
                                    >
                                        Mark Approved
                                    </Button>
                                )}
                                <div className="flex items-center gap-2 ml-auto">
                                    <Button
                                        size="sm"
                                        variant="secondary"
                                        leftIcon={<FileSpreadsheet size={14} />}
                                        onClick={() => {
                                            const inv = convertQuoteToInvoice(liveSelected.id);
                                            if (inv) {
                                                toast.success('Invoice generated', { description: `${inv.invoiceNo} created.` });
                                            }
                                        }}
                                    >
                                        Create Invoice
                                    </Button>
                                    {liveSelected.status !== 'Converted' && (
                                        <Button
                                            size="sm"
                                            leftIcon={<ArrowRightCircle size={14} />}
                                            onClick={() => void handleConvertToWo(liveSelected)}
                                        >
                                            Convert to WO
                                        </Button>
                                    )}
                                </div>
                            </DrawerFooter>
                        </>
                    )}
                </DrawerContent>
            </Drawer>
        </div>
    );
}
