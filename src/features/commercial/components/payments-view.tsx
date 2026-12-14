'use client';

import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    CheckCircle2,
    Clock,
    CreditCard,
    DollarSign,
    Landmark,
    Plus,
} from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
import { useMounted } from '@/hooks/use-mounted';

import {
    calcTotal,
    type PaymentMethod,
    type PaymentRecord,
    type PaymentStatus,
    useCommercialStore,
} from '../store/commercial-store';

const STATUS_VARIANT: Record<PaymentStatus, BadgeVariant> = {
    Completed: 'success',
    Pending: 'warning',
    Refunded: 'neutral',
};

export function PaymentsView() {
    const mounted = useMounted();
    const payments = useCommercialStore((s) => s.payments);
    const invoices = useCommercialStore((s) => s.invoices);
    const recordPayment = useCommercialStore((s) => s.recordPayment);

    const openInvoices = useMemo(
        () =>
            invoices.filter(
                (i) => calcTotal(i.items, i.taxRatePct) - i.amountPaid > 0.01,
            ),
        [invoices],
    );

    const [openCreate, setOpenCreate] = useState(false);
    const [selectedInvNo, setSelectedInvNo] = useState(
        openInvoices[0]?.invoiceNo ?? invoices[0]?.invoiceNo ?? '',
    );
    const [amount, setAmount] = useState(500);
    const [method, setMethod] = useState<PaymentMethod>('Credit Card');
    const [reference, setReference] = useState('');

    const stats = useMemo(() => {
        const totalCollected = payments
            .filter((p) => p.status === 'Completed')
            .reduce((sum, p) => sum + p.amount, 0);
        const achCount = payments.filter((p) => p.method === 'ACH Transfer').length;
        const outstanding = openInvoices.reduce(
            (sum, i) => sum + (calcTotal(i.items, i.taxRatePct) - i.amountPaid),
            0,
        );
        const overdue = invoices
            .filter((i) => i.status === 'Overdue')
            .reduce((sum, i) => sum + (calcTotal(i.items, i.taxRatePct) - i.amountPaid), 0);
        return {
            totalCollected,
            txCount: payments.length,
            achCount,
            outstanding,
            overdue,
        };
    }, [payments, invoices, openInvoices]);

    const columns: ColumnDef<PaymentRecord>[] = useMemo(
        () => [
            {
                accessorKey: 'paymentNo',
                header: 'Payment #',
                meta: { filterVariant: 'text', filterLabel: 'Payment #' },
                cell: ({ row }) => (
                    <div>
                        <p className="font-mono font-semibold text-(--text-primary)">
                            {row.original.paymentNo}
                        </p>
                        <p className="text-xs text-(--text-secondary)">
                            {row.original.paidAt}
                        </p>
                    </div>
                ),
            },
            {
                accessorKey: 'customer',
                header: 'Customer & Invoice',
                meta: { filterVariant: 'text', filterLabel: 'Customer' },
                cell: ({ row }) => (
                    <div>
                        <p className="font-medium text-(--text-primary)">
                            {row.original.customer}
                        </p>
                        <p className="font-mono text-xs text-primary">
                            {row.original.invoiceNo}
                        </p>
                    </div>
                ),
            },
            {
                accessorKey: 'method',
                header: 'Method',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Method',
                    filterOptions: ['Credit Card', 'ACH Transfer', 'Wire', 'On-Site POS', 'Check'],
                },
                cell: ({ row }) => (
                    <div>
                        <Badge variant="neutral">{row.original.method}</Badge>
                        <p className="mt-0.5 font-mono text-[11px] text-(--text-secondary)">
                            {row.original.reference}
                        </p>
                    </div>
                ),
            },
            {
                accessorKey: 'amount',
                header: 'Amount',
                cell: ({ getValue }) => (
                    <span className="font-semibold text-(--text-primary)">
                        ${getValue<number>().toFixed(2)}
                    </span>
                ),
            },
            {
                accessorKey: 'status',
                header: 'Status',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Status',
                    filterOptions: ['Completed', 'Pending', 'Refunded'],
                },
                cell: ({ getValue }) => {
                    const s = getValue<PaymentStatus>();
                    return (
                        <Badge dot variant={STATUS_VARIANT[s]}>
                            {s}
                        </Badge>
                    );
                },
            },
        ],
        [],
    );

    const handleRecord = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedInvNo || amount <= 0) return;
        recordPayment({
            invoiceNo: selectedInvNo,
            amount: Number(amount),
            method,
            reference,
        });
        toast.success(
            'Collection recorded',
            { description: `$${Number(amount).toFixed(2)} posted to ${selectedInvNo}.` },
        );
        setReference('');
        setOpenCreate(false);
    };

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
                    title="Total Collected"
                    value={`$${stats.totalCollected.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
                    change={`${stats.txCount} transactions`}
                    icon={CheckCircle2}
                    tone="success"
                    chartData={[1200, 1800, 2100, 2600, 3000, 3200, stats.totalCollected]}
                />
                <StatCard
                    title="Open Receivables"
                    value={`$${stats.outstanding.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
                    change={`${openInvoices.length} open invoices`}
                    icon={DollarSign}
                    tone="warning"
                    chartData={[2400, 2200, 2100, 2000, 2050, 2100, stats.outstanding]}
                />
                <StatCard
                    title="Past Due (>30d)"
                    value={`$${stats.overdue.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
                    change={stats.overdue > 0 ? 'Aging bucket' : 'All current'}
                    icon={Clock}
                    tone={stats.overdue > 0 ? 'danger' : 'success'}
                    chartData={[800, 900, 950, 1000, 1020, 1051, stats.overdue]}
                />
                <StatCard
                    title="ACH / Direct Bank"
                    value={String(stats.achCount)}
                    change="Zero card fees"
                    icon={Landmark}
                    tone="info"
                    chartData={[0, 1, 1, 1, 1, 1, stats.achCount]}
                />
            </div>

            <Card className="p-5">
                <div className="mb-3 flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-semibold text-(--text-primary)">
                            Accounts Receivable Aging Snapshot
                        </h3>
                        <p className="text-xs text-(--text-secondary)">
                            Live breakdown across open customer invoices.
                        </p>
                    </div>
                    <CreditCard size={18} className="text-primary" />
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-(--border-subtle) bg-(--surface-muted) p-3.5">
                        <p className="text-xs text-(--text-secondary)">Current (0–30 days)</p>
                        <p className="mt-1 text-xl font-bold text-(--text-primary)">
                            ${Math.max(0, stats.outstanding - stats.overdue).toFixed(2)}
                        </p>
                    </div>
                    <div className="rounded-xl border border-(--border-subtle) bg-(--surface-muted) p-3.5">
                        <p className="text-xs text-(--text-secondary)">Overdue (31+ days)</p>
                        <p className="mt-1 text-xl font-bold text-danger">
                            ${stats.overdue.toFixed(2)}
                        </p>
                    </div>
                    <div className="rounded-xl border border-(--border-subtle) bg-(--surface-muted) p-3.5">
                        <p className="text-xs text-(--text-secondary)">Collection Efficiency</p>
                        <p className="mt-1 text-xl font-bold text-emerald-600 dark:text-emerald-400">
                            {stats.totalCollected + stats.outstanding > 0
                                ? Math.round(
                                      (stats.totalCollected /
                                          (stats.totalCollected + stats.outstanding)) *
                                          100,
                                  )
                                : 100}
                            %
                        </p>
                    </div>
                </div>
            </Card>

            <DataTable
                columns={columns}
                data={payments}
                searchPlaceholder="Search payment #, invoice #, reference, customer..."
                recordLabel="payments"
                exportFileName="fieldops-payments"
                actions={
                    <Drawer open={openCreate} onOpenChange={setOpenCreate}>
                        <DrawerTrigger asChild>
                            <Button
                                size="sm"
                                leftIcon={<Plus size={15} />}
                                disabled={openInvoices.length === 0}
                            >
                                Record Payment
                            </Button>
                        </DrawerTrigger>
                        <DrawerContent className="max-w-md sm:max-w-md">
                            <DrawerHeader>
                                <DrawerTitle>Record Payment / Collection</DrawerTitle>
                                <DrawerDescription>
                                    Reconcile card, ACH, wire, or on-site technician payments against an invoice.
                                </DrawerDescription>
                            </DrawerHeader>
                            <form onSubmit={handleRecord} className="flex flex-1 flex-col overflow-hidden">
                                <DrawerBody className="space-y-4">
                                <FormField label="Target Invoice" required>
                                    <Select
                                        value={selectedInvNo}
                                        onValueChange={(v) => {
                                            setSelectedInvNo(v);
                                            const inv = openInvoices.find(
                                                (i) => i.invoiceNo === v,
                                            );
                                            if (inv) {
                                                const bal =
                                                    calcTotal(inv.items, inv.taxRatePct) -
                                                    inv.amountPaid;
                                                setAmount(Number(bal.toFixed(2)));
                                            }
                                        }}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {openInvoices.map((inv) => {
                                                const bal =
                                                    calcTotal(inv.items, inv.taxRatePct) -
                                                    inv.amountPaid;
                                                return (
                                                    <SelectItem
                                                        key={inv.id}
                                                        value={inv.invoiceNo}
                                                    >
                                                        {inv.invoiceNo} — {inv.customer} (Due $
                                                        {bal.toFixed(2)})
                                                    </SelectItem>
                                                );
                                            })}
                                        </SelectContent>
                                    </Select>
                                </FormField>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <FormField label="Amount ($)" required>
                                        <Input
                                            type="number"
                                            step="0.01"
                                            min={0.01}
                                            required
                                            value={amount}
                                            onChange={(e) => setAmount(Number(e.target.value))}
                                        />
                                    </FormField>
                                    <FormField label="Method" required>
                                        <Select
                                            value={method}
                                            onValueChange={(v) => setMethod(v as PaymentMethod)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {(['Credit Card', 'ACH Transfer', 'Wire', 'On-Site POS', 'Check'] as const).map(
                                                    (m) => (
                                                        <SelectItem key={m} value={m}>
                                                            {m}
                                                        </SelectItem>
                                                    ),
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </FormField>
                                </div>
                                <FormField label="Transaction Reference">
                                    <Input
                                        placeholder="e.g. CH-99812 or Wire Ref"
                                        value={reference}
                                        onChange={(e) => setReference(e.target.value)}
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
                                    <Button type="submit">Post Collection</Button>
                                </DrawerFooter>
                            </form>
                        </DrawerContent>
                    </Drawer>
                }
            />
        </div>
    );
}
