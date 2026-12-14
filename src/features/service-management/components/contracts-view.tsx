'use client';

import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    AlertTriangle,
    Boxes,
    DollarSign,
    Eye,
    FileText,
    Plus,
    RefreshCw,
    ShieldCheck,
    Trash2,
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
import { Switch } from '@/components/ui/switch';
import { toast } from '@/components/ui/toast';
import { customerSeed } from '@/features/customers/data/customers';
import { useMounted } from '@/hooks/use-mounted';
import { useCustomersStore } from '@/store/customers-store';

import {
    type ContractStatus,
    type ContractTier,
    type ServiceContract,
    useContractsStore,
} from '../store/contracts-store';

const STATUS_VARIANT: Record<ContractStatus, BadgeVariant> = {
    Active: 'success',
    'Expiring Soon': 'warning',
    Expired: 'danger',
    Draft: 'neutral',
};

const TIER_VARIANT: Record<ContractTier, BadgeVariant> = {
    'Platinum 24/7': 'primary',
    'Gold Business': 'warning',
    'Silver Standard': 'neutral',
};

export function ContractsView() {
    const mounted = useMounted();
    const contracts = useContractsStore((s) => s.items);
    const addContract = useContractsStore((s) => s.addContract);
    const renewContract = useContractsStore((s) => s.renewContract);
    const toggleAutoRenew = useContractsStore((s) => s.toggleAutoRenew);
    const removeContract = useContractsStore((s) => s.removeContract);

    const storeCustomers = useCustomersStore((s) => s.items);
    const customers = storeCustomers.length > 0 ? storeCustomers : customerSeed;

    const [selected, setSelected] = useState<ServiceContract | null>(null);
    const [openCreate, setOpenCreate] = useState(false);

    const [form, setForm] = useState({
        customer: customers[0]?.name ?? 'Pepsi',
        title: '',
        tier: 'Gold Business' as ContractTier,
        annualValue: 35000,
        billingCycle: 'Quarterly' as ServiceContract['billingCycle'],
        startDate: '2026-12-01',
        endDate: '2027-11-30',
        autoRenew: true,
        coveredAssets: 'Chiller Unit A, Compressor B',
        partsDiscountPct: 10,
        laborRatePerHr: 105,
        slaResponseTarget: '2 hrs (Critical) / 4 hrs (High)',
    });

    const stats = useMemo(() => {
        const active = contracts.filter((c) => c.status === 'Active').length;
        const expiring = contracts.filter((c) => c.status === 'Expiring Soon').length;
        const totalAcv = contracts.reduce((sum, c) => sum + c.annualValue, 0);
        const totalAssets = contracts.reduce(
            (sum, c) => sum + c.coveredAssets.length,
            0,
        );
        return { active, expiring, totalAcv, totalAssets };
    }, [contracts]);

    const columns: ColumnDef<ServiceContract>[] = useMemo(
        () => [
            {
                accessorKey: 'contractNo',
                header: 'Contract',
                meta: { filterVariant: 'text', filterLabel: 'Contract #' },
                cell: ({ row }) => (
                    <div>
                        <p className="font-mono font-semibold text-(--text-primary)">
                            {row.original.contractNo}
                        </p>
                        <p className="max-w-xs truncate text-xs text-(--text-secondary)">
                            {row.original.title}
                        </p>
                    </div>
                ),
            },
            {
                accessorKey: 'customer',
                header: 'Customer',
                meta: { filterVariant: 'text', filterLabel: 'Customer' },
                cell: ({ getValue }) => (
                    <span className="font-medium text-(--text-primary)">
                        {getValue<string>()}
                    </span>
                ),
            },
            {
                accessorKey: 'tier',
                header: 'SLA Tier',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Tier',
                    filterOptions: ['Platinum 24/7', 'Gold Business', 'Silver Standard'],
                },
                cell: ({ getValue }) => {
                    const tier = getValue<ContractTier>();
                    return <Badge variant={TIER_VARIANT[tier]}>{tier}</Badge>;
                },
            },
            {
                accessorKey: 'annualValue',
                header: 'Annual Value',
                cell: ({ row }) => (
                    <div>
                        <p className="font-semibold text-(--text-primary)">
                            ${row.original.annualValue.toLocaleString('en-US')}
                        </p>
                        <p className="text-xs text-(--text-secondary)">
                            {row.original.billingCycle}
                        </p>
                    </div>
                ),
            },
            {
                accessorKey: 'endDate',
                header: 'Renewal Date',
                cell: ({ row }) => (
                    <div>
                        <p className="text-sm text-(--text-primary)">
                            {row.original.endDate}
                        </p>
                        <p className="text-xs text-(--text-secondary)">
                            {row.original.autoRenew ? 'Auto-renew on' : 'Manual renewal'}
                        </p>
                    </div>
                ),
            },
            {
                accessorKey: 'status',
                header: 'Status',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Status',
                    filterOptions: ['Active', 'Expiring Soon', 'Expired', 'Draft'],
                },
                cell: ({ getValue }) => {
                    const s = getValue<ContractStatus>();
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
                cell: ({ row }) => (
                    <div className="flex items-center justify-end gap-1">
                        <Button
                            size="sm"
                            variant="ghost"
                            aria-label="Inspect contract"
                            onClick={() => setSelected(row.original)}
                        >
                            <Eye size={14} />
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            leftIcon={<RefreshCw size={13} />}
                            onClick={() => {
                                renewContract(row.original.id);
                                toast.success(
                                    'Contract renewed',
                                    { description: `${row.original.contractNo} extended by 1 year.` },
                                );
                            }}
                        >
                            Renew
                        </Button>
                    </div>
                ),
            },
        ],
        [renewContract],
    );

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.title.trim()) return;
        addContract({
            customer: form.customer,
            title: form.title.trim(),
            tier: form.tier,
            status: 'Active',
            annualValue: Number(form.annualValue),
            billingCycle: form.billingCycle,
            startDate: form.startDate,
            endDate: form.endDate,
            autoRenew: form.autoRenew,
            coveredAssets: form.coveredAssets
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
            partsDiscountPct: Number(form.partsDiscountPct),
            laborRatePerHr: Number(form.laborRatePerHr),
            slaResponseTarget: form.slaResponseTarget,
        });
        toast.success('Service contract created', { description: `${form.customer} — ${form.title}` });
        setForm((f) => ({ ...f, title: '' }));
        setOpenCreate(false);
    };

    const liveSelected = selected
        ? contracts.find((c) => c.id === selected.id) ?? null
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
                    title="Active Contracts"
                    value={String(stats.active)}
                    change="Master Agreements"
                    icon={FileText}
                    tone="primary"
                    chartData={[2, 2, 3, 3, 3, 3, stats.active]}
                />
                <StatCard
                    title="Annual Contract Value"
                    value={`$${stats.totalAcv.toLocaleString('en-US')}`}
                    change="+12.8% YoY"
                    icon={DollarSign}
                    tone="success"
                    chartData={[180000, 195000, 205000, 215000, 224000, 231000, stats.totalAcv]}
                />
                <StatCard
                    title="Expiring Within 60d"
                    value={String(stats.expiring)}
                    change={stats.expiring > 0 ? 'Renewal outreach' : 'All locked'}
                    icon={AlertTriangle}
                    tone={stats.expiring > 0 ? 'warning' : 'success'}
                    chartData={[3, 3, 2, 2, 2, 2, stats.expiring]}
                />
                <StatCard
                    title="Covered Assets"
                    value={String(stats.totalAssets)}
                    change="Under warranty/SLA"
                    icon={Boxes}
                    tone="info"
                    chartData={[4, 5, 6, 6, 7, 7, stats.totalAssets]}
                />
            </div>

            <DataTable
                columns={columns}
                data={contracts}
                searchPlaceholder="Search contract #, customer, agreement title..."
                recordLabel="service contracts"
                exportFileName="fieldops-service-contracts"
                actions={
                    <Drawer open={openCreate} onOpenChange={setOpenCreate}>
                        <DrawerTrigger asChild>
                            <Button size="sm" leftIcon={<Plus size={15} />}>
                                New Contract
                            </Button>
                        </DrawerTrigger>
                        <DrawerContent className="max-w-xl sm:max-w-xl">
                            <DrawerHeader>
                                <DrawerTitle>Create Service Contract</DrawerTitle>
                                <DrawerDescription>
                                    Define SLA entitlements, covered assets, and pre-negotiated billing rates.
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
                                    <FormField label="SLA Tier" required>
                                        <Select
                                            value={form.tier}
                                            onValueChange={(v) =>
                                                setForm({ ...form, tier: v as ContractTier })
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {(['Platinum 24/7', 'Gold Business', 'Silver Standard'] as const).map(
                                                    (tier) => (
                                                        <SelectItem key={tier} value={tier}>
                                                            {tier}
                                                        </SelectItem>
                                                    ),
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </FormField>
                                </div>
                                <FormField label="Agreement Title" required>
                                    <Input
                                        required
                                        placeholder="e.g. Regional Cold Storage Maintenance Agreement"
                                        value={form.title}
                                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                                    />
                                </FormField>
                                <div className="grid gap-3 sm:grid-cols-3">
                                    <FormField label="Annual Value ($)" required>
                                        <Input
                                            type="number"
                                            min={0}
                                            value={form.annualValue}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    annualValue: Number(e.target.value),
                                                })
                                            }
                                        />
                                    </FormField>
                                    <FormField label="Labor Rate ($/hr)" required>
                                        <Input
                                            type="number"
                                            min={0}
                                            value={form.laborRatePerHr}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    laborRatePerHr: Number(e.target.value),
                                                })
                                            }
                                        />
                                    </FormField>
                                    <FormField label="Parts Discount (%)" required>
                                        <Input
                                            type="number"
                                            min={0}
                                            max={100}
                                            value={form.partsDiscountPct}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    partsDiscountPct: Number(e.target.value),
                                                })
                                            }
                                        />
                                    </FormField>
                                </div>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <FormField label="Start Date" required>
                                        <Input
                                            type="date"
                                            required
                                            value={form.startDate}
                                            onChange={(e) =>
                                                setForm({ ...form, startDate: e.target.value })
                                            }
                                        />
                                    </FormField>
                                    <FormField label="End Date" required>
                                        <Input
                                            type="date"
                                            required
                                            value={form.endDate}
                                            onChange={(e) =>
                                                setForm({ ...form, endDate: e.target.value })
                                            }
                                        />
                                    </FormField>
                                </div>
                                <FormField label="Covered Assets" hint="Comma-separated asset names">
                                    <Input
                                        value={form.coveredAssets}
                                        onChange={(e) =>
                                            setForm({ ...form, coveredAssets: e.target.value })
                                        }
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
                                    <Button type="submit">Activate Contract</Button>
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
                                <DrawerTitle>{liveSelected.contractNo}</DrawerTitle>
                                <DrawerDescription>
                                    {liveSelected.customer} · {liveSelected.title}
                                </DrawerDescription>
                            </DrawerHeader>
                            <DrawerBody className="space-y-4">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge variant={STATUS_VARIANT[liveSelected.status]}>
                                        {liveSelected.status}
                                    </Badge>
                                    <Badge variant={TIER_VARIANT[liveSelected.tier]}>
                                        {liveSelected.tier}
                                    </Badge>
                                </div>

                                <div className="grid grid-cols-2 gap-3 text-sm">
                                    <div className="rounded-xl border border-(--border-subtle) p-3">
                                        <p className="text-xs text-(--text-secondary)">Annual Value</p>
                                        <p className="text-lg font-bold text-(--text-primary)">
                                            ${liveSelected.annualValue.toLocaleString('en-US')}
                                        </p>
                                        <p className="text-xs text-(--text-muted)">
                                            Billed {liveSelected.billingCycle}
                                        </p>
                                    </div>
                                    <div className="rounded-xl border border-(--border-subtle) p-3">
                                        <p className="text-xs text-(--text-secondary)">Term</p>
                                        <p className="font-medium text-(--text-primary)">
                                            {liveSelected.startDate} → {liveSelected.endDate}
                                        </p>
                                    </div>
                                    <div className="rounded-xl border border-(--border-subtle) p-3">
                                        <p className="text-xs text-(--text-secondary)">Negotiated Labor</p>
                                        <p className="font-semibold text-(--text-primary)">
                                            ${liveSelected.laborRatePerHr}/hr
                                        </p>
                                    </div>
                                    <div className="rounded-xl border border-(--border-subtle) p-3">
                                        <p className="text-xs text-(--text-secondary)">Parts Discount</p>
                                        <p className="font-semibold text-(--text-primary)">
                                            {liveSelected.partsDiscountPct}% off catalog
                                        </p>
                                    </div>
                                </div>

                                <div className="rounded-xl border border-(--border-subtle) p-4 space-y-2">
                                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                                        <ShieldCheck size={14} className="text-primary" />
                                        SLA Entitlement
                                    </div>
                                    <p className="text-sm font-medium text-(--text-primary)">
                                        {liveSelected.slaResponseTarget}
                                    </p>
                                </div>

                                <div className="rounded-xl border border-(--border-subtle) p-4 space-y-2">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                                        Covered Assets ({liveSelected.coveredAssets.length})
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {liveSelected.coveredAssets.map((a) => (
                                            <Badge key={a} variant="neutral">
                                                {a}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex items-center justify-between rounded-xl bg-(--surface-secondary) px-4 py-3">
                                    <div>
                                        <p className="text-sm font-medium text-(--text-primary)">
                                            Automatic Renewal
                                        </p>
                                        <p className="text-xs text-(--text-secondary)">
                                            Extend contract annually unless cancelled 30d prior.
                                        </p>
                                    </div>
                                    <Switch
                                        checked={liveSelected.autoRenew}
                                        onCheckedChange={() => toggleAutoRenew(liveSelected.id)}
                                    />
                                </div>
                            </DrawerBody>
                            <DrawerFooter className="flex items-center justify-between gap-2">
                                <ConfirmDialog
                                    title={`Delete contract ${liveSelected.contractNo}?`}
                                    description={`Remove ${liveSelected.customer}’s service agreement and SLA entitlements?`}
                                    onConfirm={() => {
                                        removeContract(liveSelected.id);
                                        setSelected(null);
                                        toast.success('Contract removed');
                                    }}
                                    trigger={
                                        <Button
                                            variant="danger"
                                            size="sm"
                                            leftIcon={<Trash2 size={14} />}
                                        >
                                            Delete
                                        </Button>
                                    }
                                />
                                <Button
                                    size="sm"
                                    leftIcon={<RefreshCw size={14} />}
                                    onClick={() => {
                                        renewContract(liveSelected.id);
                                        toast.success('Contract renewed (+1 year)');
                                    }}
                                >
                                    Renew +1 Year
                                </Button>
                            </DrawerFooter>
                        </>
                    )}
                </DrawerContent>
            </Drawer>
        </div>
    );
}
