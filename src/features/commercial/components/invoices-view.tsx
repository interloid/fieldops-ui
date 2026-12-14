'use client';

import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    AlertTriangle,
    CheckCircle2,
    CreditCard,
    DollarSign,
    Download,
    Eye,
    FileText,
    Plus,
    Send,
} from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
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
import { toast } from '@/components/ui/toast';
import { customerSeed } from '@/features/customers/data/customers';
import { useMounted } from '@/hooks/use-mounted';
import { exportToCsv } from '@/lib/export-csv';
import { useCustomersStore } from '@/store/customers-store';

import {
    calcSubtotal,
    calcTotal,
    type InvoiceRecord,
    type InvoiceStatus,
    type PaymentMethod,
    useCommercialStore,
} from '../store/commercial-store';

const STATUS_VARIANT: Record<InvoiceStatus, BadgeVariant> = {
    Draft: 'neutral',
    Issued: 'primary',
    'Partially Paid': 'warning',
    Paid: 'success',
    Overdue: 'danger',
};

export function InvoicesView() {
    const mounted = useMounted();
    const invoices = useCommercialStore((s) => s.invoices);
    const addInvoice = useCommercialStore((s) => s.addInvoice);
    const recordPayment = useCommercialStore((s) => s.recordPayment);

    const storeCustomers = useCustomersStore((s) => s.items);
    const customers = storeCustomers.length > 0 ? storeCustomers : customerSeed;

    const [selected, setSelected] = useState<InvoiceRecord | null>(null);
    const [openCreate, setOpenCreate] = useState(false);
    const [payDialogInv, setPayDialogInv] = useState<InvoiceRecord | null>(null);
    const [payAmount, setPayAmount] = useState(0);
    const [payMethod, setPayMethod] = useState<PaymentMethod>('ACH Transfer');
    const [payRef, setPayRef] = useState('');

    const [form, setForm] = useState({
        customer: customers[0]?.name ?? 'Pepsi',
        workOrderNo: 'WO-1052',
        dueDate: '2026-12-28',
        taxRatePct: 10,
        lineDesc: 'On-site Corrective Maintenance (Labor & Parts)',
        lineQty: 4,
        linePrice: 125,
    });

    const stats = useMemo(() => {
        let totalBilled = 0;
        let collected = 0;
        let overdueAmt = 0;
        for (const inv of invoices) {
            const total = calcTotal(inv.items, inv.taxRatePct);
            totalBilled += total;
            collected += inv.amountPaid;
            if (inv.status === 'Overdue') overdueAmt += Math.max(0, total - inv.amountPaid);
        }
        return {
            totalBilled,
            collected,
            outstanding: Math.max(0, totalBilled - collected),
            overdueAmt,
        };
    }, [invoices]);

    const columns: ColumnDef<InvoiceRecord>[] = useMemo(
        () => [
            {
                accessorKey: 'invoiceNo',
                header: 'Invoice #',
                meta: { filterVariant: 'text', filterLabel: 'Invoice #' },
                cell: ({ row }) => (
                    <div>
                        <p className="font-mono font-semibold text-(--text-primary)">
                            {row.original.invoiceNo}
                        </p>
                        <p className="text-xs text-(--text-secondary)">
                            {row.original.workOrderNo ?? 'Direct Billing'}
                        </p>
                    </div>
                ),
            },
            {
                accessorKey: 'customer',
                header: 'Customer',
                meta: { filterVariant: 'text', filterLabel: 'Customer' },
                cell: ({ row }) => (
                    <div>
                        <p className="font-medium text-(--text-primary)">
                            {row.original.customer}
                        </p>
                        <p className="text-xs text-(--text-secondary)">
                            Due {row.original.dueDate}
                        </p>
                    </div>
                ),
            },
            {
                id: 'total',
                header: 'Total',
                accessorFn: (r) => calcTotal(r.items, r.taxRatePct),
                cell: ({ row }) => (
                    <span className="font-semibold text-(--text-primary)">
                        ${calcTotal(row.original.items, row.original.taxRatePct).toFixed(2)}
                    </span>
                ),
            },
            {
                id: 'balance',
                header: 'Balance Due',
                accessorFn: (r) =>
                    Math.max(0, calcTotal(r.items, r.taxRatePct) - r.amountPaid),
                cell: ({ row }) => {
                    const bal = Math.max(
                        0,
                        calcTotal(row.original.items, row.original.taxRatePct) -
                            row.original.amountPaid,
                    );
                    return (
                        <span
                            className={
                                bal > 0
                                    ? 'font-medium text-(--text-primary)'
                                    : 'text-emerald-600 dark:text-emerald-400'
                            }
                        >
                            ${bal.toFixed(2)}
                        </span>
                    );
                },
            },
            {
                accessorKey: 'status',
                header: 'Status',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Status',
                    filterOptions: ['Draft', 'Issued', 'Partially Paid', 'Paid', 'Overdue'],
                },
                cell: ({ getValue }) => {
                    const s = getValue<InvoiceStatus>();
                    return (
                        <Badge dot variant={STATUS_VARIANT[s]}>
                            {s}
                        </Badge>
                    );
                },
            },
            {
                id: 'actions',
                header: '',
                cell: ({ row }) => {
                    const total = calcTotal(row.original.items, row.original.taxRatePct);
                    const bal = Math.max(0, total - row.original.amountPaid);
                    return (
                        <div className="flex items-center justify-end gap-1">
                            <Button
                                size="sm"
                                variant="ghost"
                                aria-label="View invoice"
                                onClick={() => setSelected(row.original)}
                            >
                                <Eye size={14} />
                            </Button>
                            {bal > 0.01 && (
                                <Button
                                    size="sm"
                                    variant="outline"
                                    leftIcon={<CreditCard size={13} />}
                                    onClick={() => {
                                        setPayDialogInv(row.original);
                                        setPayAmount(Number(bal.toFixed(2)));
                                        setPayRef('');
                                    }}
                                >
                                    Pay
                                </Button>
                            )}
                        </div>
                    );
                },
            },
        ],
        [],
    );

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        addInvoice({
            customer: form.customer,
            workOrderNo: form.workOrderNo.trim() || undefined,
            issueDate: new Date().toISOString().slice(0, 10),
            dueDate: form.dueDate,
            taxRatePct: Number(form.taxRatePct),
            items: [
                {
                    id: `il-${Date.now()}`,
                    description: form.lineDesc.trim() || 'Field Service Billing',
                    kind: 'Labor',
                    qty: Number(form.lineQty),
                    unitPrice: Number(form.linePrice),
                },
            ],
        });
        toast.success('Invoice issued', { description: `New invoice generated for ${form.customer}.` });
        setOpenCreate(false);
    };

    const handleRecordPayment = (e: React.FormEvent) => {
        e.preventDefault();
        if (!payDialogInv || payAmount <= 0) return;
        recordPayment({
            invoiceNo: payDialogInv.invoiceNo,
            amount: Number(payAmount),
            method: payMethod,
            reference: payRef,
        });
        toast.success(
            'Payment recorded',
            { description: `$${Number(payAmount).toFixed(2)} applied to ${payDialogInv.invoiceNo}.` },
        );
        setPayDialogInv(null);
    };

    const liveSelected = selected
        ? invoices.find((i) => i.id === selected.id) ?? null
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
                    title="Total Billed"
                    value={`$${stats.totalBilled.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
                    change={`${invoices.length} invoices`}
                    icon={FileText}
                    tone="primary"
                    chartData={[2400, 3100, 3800, 4200, 4900, 5400, stats.totalBilled]}
                />
                <StatCard
                    title="Collected"
                    value={`$${stats.collected.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
                    change="Settled"
                    icon={CheckCircle2}
                    tone="success"
                    chartData={[1200, 1800, 2200, 2900, 3100, 3500, stats.collected]}
                />
                <StatCard
                    title="Outstanding AR"
                    value={`$${stats.outstanding.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
                    change="Open receivables"
                    icon={DollarSign}
                    tone="warning"
                    chartData={[2200, 2100, 2400, 2000, 2100, 2000, stats.outstanding]}
                />
                <StatCard
                    title="Overdue Balance"
                    value={`$${stats.overdueAmt.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
                    change={stats.overdueAmt > 0 ? 'Follow-up needed' : '0 overdue'}
                    icon={AlertTriangle}
                    tone={stats.overdueAmt > 0 ? 'danger' : 'success'}
                    chartData={[900, 950, 1000, 980, 1050, 1051, stats.overdueAmt]}
                />
            </div>

            <DataTable
                columns={columns}
                data={invoices}
                searchPlaceholder="Search invoice #, work order, customer..."
                recordLabel="invoices"
                exportFileName="fieldops-invoices"
                actions={
                    <Drawer open={openCreate} onOpenChange={setOpenCreate}>
                        <DrawerTrigger asChild>
                            <Button size="sm" leftIcon={<Plus size={15} />}>
                                Create Invoice
                            </Button>
                        </DrawerTrigger>
                        <DrawerContent>
                            <DrawerHeader>
                                <DrawerTitle>Issue Customer Invoice</DrawerTitle>
                                <DrawerDescription>
                                    Bill completed field work, labor hours, and consumed parts.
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
                                    <FormField label="Work Order #">
                                        <Input
                                            value={form.workOrderNo}
                                            onChange={(e) =>
                                                setForm({ ...form, workOrderNo: e.target.value })
                                            }
                                        />
                                    </FormField>
                                    <FormField label="Due Date" required>
                                        <Input
                                            type="date"
                                            required
                                            value={form.dueDate}
                                            onChange={(e) =>
                                                setForm({ ...form, dueDate: e.target.value })
                                            }
                                        />
                                    </FormField>
                                    <FormField label="Tax (%)" required>
                                        <Input
                                            type="number"
                                            min={0}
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
                                <FormField label="Line Item Description" required>
                                    <Input
                                        required
                                        value={form.lineDesc}
                                        onChange={(e) => setForm({ ...form, lineDesc: e.target.value })}
                                    />
                                </FormField>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <FormField label="Hours / Qty" required>
                                        <Input
                                            type="number"
                                            min={1}
                                            value={form.lineQty}
                                            onChange={(e) =>
                                                setForm({ ...form, lineQty: Number(e.target.value) })
                                            }
                                        />
                                    </FormField>
                                    <FormField label="Rate / Unit ($)" required>
                                        <Input
                                            type="number"
                                            min={0}
                                            value={form.linePrice}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    linePrice: Number(e.target.value),
                                                })
                                            }
                                        />
                                    </FormField>
                                </div>
                                </DrawerBody>
                                <DrawerFooter className="flex-row items-center justify-end gap-2">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => setOpenCreate(false)}
                                    >
                                        Cancel
                                    </Button>
                                    <Button type="submit">Issue Invoice</Button>
                                </DrawerFooter>
                            </form>
                        </DrawerContent>
                    </Drawer>
                }
            />

            <Drawer
                open={Boolean(payDialogInv)}
                onOpenChange={(open) => {
                    if (!open) setPayDialogInv(null);
                }}
            >
                <DrawerContent className="max-w-md sm:max-w-md">
                    {payDialogInv && (
                        <>
                            <DrawerHeader>
                                <DrawerTitle>Record Payment — {payDialogInv.invoiceNo}</DrawerTitle>
                                <DrawerDescription>
                                    Apply a customer payment toward {payDialogInv.customer}’s open balance.
                                </DrawerDescription>
                            </DrawerHeader>
                            <form onSubmit={handleRecordPayment} className="flex flex-1 flex-col overflow-hidden">
                                <DrawerBody className="space-y-4">
                                    <FormField label="Amount ($)" required>
                                        <Input
                                            type="number"
                                            step="0.01"
                                            min={0.01}
                                            required
                                            value={payAmount}
                                            onChange={(e) => setPayAmount(Number(e.target.value))}
                                        />
                                    </FormField>
                                    <FormField label="Payment Method" required>
                                        <Select
                                            value={payMethod}
                                            onValueChange={(v) => setPayMethod(v as PaymentMethod)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {(['ACH Transfer', 'Credit Card', 'Wire', 'On-Site POS', 'Check'] as const).map(
                                                    (m) => (
                                                        <SelectItem key={m} value={m}>
                                                            {m}
                                                        </SelectItem>
                                                    ),
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </FormField>
                                    <FormField label="Reference / Transaction ID">
                                        <Input
                                            placeholder="e.g. ACH-883102"
                                            value={payRef}
                                            onChange={(e) => setPayRef(e.target.value)}
                                        />
                                    </FormField>
                                </DrawerBody>
                                <DrawerFooter className="flex-row items-center justify-end gap-2">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => setPayDialogInv(null)}
                                    >
                                        Cancel
                                    </Button>
                                    <Button type="submit">Post Payment</Button>
                                </DrawerFooter>
                            </form>
                        </>
                    )}
                </DrawerContent>
            </Drawer>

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
                                <DrawerTitle>{liveSelected.invoiceNo}</DrawerTitle>
                                <DrawerDescription>
                                    {liveSelected.customer} · Issued {liveSelected.issueDate} · Due{' '}
                                    {liveSelected.dueDate}
                                </DrawerDescription>
                            </DrawerHeader>
                            <DrawerBody className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <Badge variant={STATUS_VARIANT[liveSelected.status]}>
                                        {liveSelected.status}
                                    </Badge>
                                    {liveSelected.workOrderNo && (
                                        <span className="font-mono text-xs text-primary">
                                            Work Order: {liveSelected.workOrderNo}
                                        </span>
                                    )}
                                </div>

                                <div className="divide-y divide-(--border-subtle) rounded-xl border border-(--border-subtle)">
                                    {liveSelected.items.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex items-center justify-between px-4 py-3 text-sm"
                                        >
                                            <div>
                                                <p className="font-medium text-(--text-primary)">
                                                    {item.description}
                                                </p>
                                                <p className="text-xs text-(--text-secondary)">
                                                    {item.qty} × ${item.unitPrice.toFixed(2)}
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
                                    <div className="flex justify-between text-(--text-secondary)">
                                        <span>Paid to Date</span>
                                        <span>-${liveSelected.amountPaid.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between border-t border-(--border-subtle) pt-2 text-base font-bold text-(--text-primary)">
                                        <span>Balance Due</span>
                                        <span>
                                            $
                                            {Math.max(
                                                0,
                                                calcTotal(liveSelected.items, liveSelected.taxRatePct) -
                                                    liveSelected.amountPaid,
                                            ).toFixed(2)}
                                        </span>
                                    </div>
                                </div>
                            </DrawerBody>
                            <DrawerFooter className="flex flex-wrap items-center justify-between gap-2">
                                <ConfirmDialog
                                    title={`Export ${liveSelected.invoiceNo} to CSV?`}
                                    description="Download itemized labor, parts, and tax lines for this invoice?"
                                    confirmLabel="Export CSV"
                                    confirmVariant="primary"
                                    onConfirm={() => {
                                        exportToCsv(
                                            `${liveSelected.invoiceNo}.csv`,
                                            liveSelected.items,
                                        );
                                        toast.success('Invoice exported');
                                    }}
                                    trigger={
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            leftIcon={<Download size={14} />}
                                        >
                                            Export CSV
                                        </Button>
                                    }
                                />
                                <div className="flex items-center gap-2">
                                    <Button
                                        size="sm"
                                        variant="secondary"
                                        leftIcon={<Send size={14} />}
                                        onClick={() =>
                                            toast.success(
                                                'Reminder dispatched',
                                                { description: `Sent ${liveSelected.invoiceNo} copy to ${liveSelected.customer}.` },
                                            )
                                        }
                                    >
                                        Send Reminder
                                    </Button>
                                    {calcTotal(liveSelected.items, liveSelected.taxRatePct) -
                                        liveSelected.amountPaid >
                                        0.01 && (
                                        <Button
                                            size="sm"
                                            leftIcon={<CreditCard size={14} />}
                                            onClick={() => {
                                                const bal =
                                                    calcTotal(
                                                        liveSelected.items,
                                                        liveSelected.taxRatePct,
                                                    ) - liveSelected.amountPaid;
                                                setPayDialogInv(liveSelected);
                                                setPayAmount(Number(bal.toFixed(2)));
                                                setPayRef('');
                                            }}
                                        >
                                            Record Payment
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
