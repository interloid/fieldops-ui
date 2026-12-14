'use client';

import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    AlertTriangle,
    CalendarCheck,
    CheckCircle2,
    ClipboardList,
    Eye,
    PauseCircle,
    PlayCircle,
    Plus,
    Trash2,
    Wrench,
} from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/toast';
import { assetSeed } from '@/features/assets/data/assets';
import { customerSeed } from '@/features/customers/data/customers';
import { technicianSeed } from '@/features/technicians/data/technicians';
import { useMounted } from '@/hooks/use-mounted';
import { useAssetsStore } from '@/store/assets-store';
import { useCustomersStore } from '@/store/customers-store';
import { useTechniciansStore } from '@/store/technicians-store';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import {
    type MaintenancePlan,
    type PmFrequency,
    type PmPlanStatus,
    useMaintenancePlansStore,
} from '../store/preventive-maintenance-store';

const STATUS_VARIANT: Record<PmPlanStatus, BadgeVariant> = {
    Scheduled: 'primary',
    'Due Soon': 'warning',
    Overdue: 'danger',
    Paused: 'neutral',
};

export function PreventiveMaintenanceView() {
    const mounted = useMounted();
    const plans = useMaintenancePlansStore((s) => s.plans);
    const addPlan = useMaintenancePlansStore((s) => s.addPlan);
    const toggleChecklistItem = useMaintenancePlansStore((s) => s.toggleChecklistItem);
    const completeAndAdvance = useMaintenancePlansStore((s) => s.completeAndAdvance);
    const togglePause = useMaintenancePlansStore((s) => s.togglePause);
    const removePlan = useMaintenancePlansStore((s) => s.removePlan);

    const storeCustomers = useCustomersStore((s) => s.items);
    const customers = storeCustomers.length > 0 ? storeCustomers : customerSeed;
    const storeAssets = useAssetsStore((s) => s.items);
    const assets = storeAssets.length > 0 ? storeAssets : assetSeed;
    const storeTechs = useTechniciansStore((s) => s.items);
    const technicians = storeTechs.length > 0 ? storeTechs : technicianSeed;
    const addWorkOrder = useWorkOrdersStore((s) => s.add);

    const [selected, setSelected] = useState<MaintenancePlan | null>(null);
    const [openCreate, setOpenCreate] = useState(false);

    const [form, setForm] = useState({
        title: '',
        customer: customers[0]?.name ?? 'Pepsi',
        assetName: assets[0]?.name ?? 'Carrier Chiller 30XA',
        site: 'Main Facility',
        frequency: 'Quarterly' as PmFrequency,
        assignedTechnician: technicians[0]?.name ?? 'Arjun Mehta',
        estimatedHours: 2.5,
        nextDueDate: '2026-12-15',
        checklistText: 'Inspect filters & seals\nCheck operating pressures\nVerify electrical load',
    });

    const stats = useMemo(() => {
        const active = plans.filter((p) => p.status !== 'Paused').length;
        const dueSoon = plans.filter((p) => p.status === 'Due Soon').length;
        const overdue = plans.filter((p) => p.status === 'Overdue').length;
        const compliance =
            plans.length > 0
                ? Math.round(((plans.length - overdue) / plans.length) * 100)
                : 100;
        return { active, dueSoon, overdue, compliance };
    }, [plans]);

    const generateWorkOrder = async (plan: MaintenancePlan) => {
        try {
            await addWorkOrder({
                customer: plan.customer,
                serviceType: 'Maintenance',
                priority: plan.status === 'Overdue' ? 'High' : 'Medium',
                status: 'Open',
                technician: plan.assignedTechnician,
                location: plan.site,
                due: plan.nextDueDate,
                estimatedHours: plan.estimatedHours,
                description: `[${plan.planCode}] Preventive maintenance: ${plan.title} on ${plan.assetName}`,
            });
        } catch {
            // Local fallback when API offline
        }
        toast.success(
            'Work order pre-generated',
            { description: `Scheduled ${plan.assignedTechnician} for ${plan.assetName}.` },
        );
    };

    const columns: ColumnDef<MaintenancePlan>[] = useMemo(
        () => [
            {
                accessorKey: 'title',
                header: 'Maintenance Plan',
                meta: { filterVariant: 'text', filterLabel: 'Plan' },
                cell: ({ row }) => (
                    <div>
                        <p className="font-medium text-(--text-primary)">
                            {row.original.title}
                        </p>
                        <p className="text-xs text-(--text-secondary)">
                            {row.original.planCode} · {row.original.customer} — {row.original.assetName}
                        </p>
                    </div>
                ),
            },
            {
                accessorKey: 'frequency',
                header: 'Cadence',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Frequency',
                    filterOptions: ['Monthly', 'Quarterly', 'Semi-Annual', 'Annual'],
                },
                cell: ({ getValue }) => (
                    <Badge variant="neutral">{getValue<string>()}</Badge>
                ),
            },
            {
                accessorKey: 'assignedTechnician',
                header: 'Technician',
                cell: ({ row }) => (
                    <div>
                        <p className="text-sm text-(--text-primary)">
                            {row.original.assignedTechnician}
                        </p>
                        <p className="text-xs text-(--text-secondary)">
                            Est. {row.original.estimatedHours} hrs
                        </p>
                    </div>
                ),
            },
            {
                accessorKey: 'nextDueDate',
                header: 'Next Due',
                cell: ({ getValue }) => (
                    <span className="font-medium text-(--text-primary)">
                        {getValue<string>()}
                    </span>
                ),
            },
            {
                accessorKey: 'status',
                header: 'Status',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Status',
                    filterOptions: ['Scheduled', 'Due Soon', 'Overdue', 'Paused'],
                },
                cell: ({ getValue }) => {
                    const s = getValue<PmPlanStatus>();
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
                            aria-label="Inspect checklist"
                            onClick={() => setSelected(row.original)}
                        >
                            <Eye size={14} />
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            leftIcon={<ClipboardList size={13} />}
                            onClick={() => void generateWorkOrder(row.original)}
                        >
                            Generate WO
                        </Button>
                    </div>
                ),
            },
        ],
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [],
    );

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.title.trim()) return;
        addPlan({
            title: form.title.trim(),
            customer: form.customer,
            assetName: form.assetName,
            site: form.site.trim() || 'Main Site',
            frequency: form.frequency,
            assignedTechnician: form.assignedTechnician,
            estimatedHours: Number(form.estimatedHours),
            nextDueDate: form.nextDueDate,
            checklistTasks: form.checklistText
                .split('\n')
                .map((l) => l.trim())
                .filter(Boolean),
        });
        toast.success('PM plan created', { description: `${form.title} scheduled (${form.frequency}).` });
        setForm((f) => ({ ...f, title: '' }));
        setOpenCreate(false);
    };

    const liveSelected = selected
        ? plans.find((p) => p.id === selected.id) ?? null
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
                    title="Active PM Plans"
                    value={String(stats.active)}
                    change="Automated rules"
                    icon={CalendarCheck}
                    tone="primary"
                    chartData={[2, 3, 3, 4, 4, 4, stats.active]}
                />
                <StatCard
                    title="Due This Window"
                    value={String(stats.dueSoon)}
                    change="Next 14 days"
                    icon={Wrench}
                    tone="warning"
                    chartData={[1, 2, 1, 2, 2, 2, stats.dueSoon]}
                />
                <StatCard
                    title="Overdue Inspections"
                    value={String(stats.overdue)}
                    change={stats.overdue > 0 ? 'Action needed' : '0 overdue'}
                    icon={AlertTriangle}
                    tone={stats.overdue > 0 ? 'danger' : 'success'}
                    chartData={[2, 2, 1, 1, 1, 1, stats.overdue]}
                />
                <StatCard
                    title="Uptime Compliance"
                    value={`${stats.compliance}%`}
                    change="+4% vs last mo"
                    icon={CheckCircle2}
                    tone="success"
                    chartData={[72, 74, 75, 76, 75, 75, stats.compliance]}
                />
            </div>

            <Tabs defaultValue="schedules">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <TabsList>
                        <TabsTrigger value="schedules">
                            PM Schedules ({plans.length})
                        </TabsTrigger>
                        <TabsTrigger value="upcoming">Calendar Timeline</TabsTrigger>
                    </TabsList>

                    <Drawer open={openCreate} onOpenChange={setOpenCreate}>
                        <DrawerTrigger asChild>
                            <Button size="sm" leftIcon={<Plus size={15} />}>
                                New PM Plan
                            </Button>
                        </DrawerTrigger>
                        <DrawerContent className="max-w-xl sm:max-w-xl">
                            <DrawerHeader>
                                <DrawerTitle>Create Preventive Maintenance Plan</DrawerTitle>
                                <DrawerDescription>
                                    Configure recurring asset inspection intervals and checklist steps.
                                </DrawerDescription>
                            </DrawerHeader>
                            <form onSubmit={handleCreate} className="flex flex-1 flex-col overflow-hidden">
                                <DrawerBody className="space-y-4">
                                <FormField label="Plan Title" required>
                                    <Input
                                        required
                                        placeholder="e.g. Generator Load Bank & Coolant Check"
                                        value={form.title}
                                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                                    />
                                </FormField>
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
                                    <FormField label="Asset" required>
                                        <Select
                                            value={form.assetName}
                                            onValueChange={(v) => setForm({ ...form, assetName: v })}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {assets.map((a) => (
                                                    <SelectItem key={a.id} value={a.name}>
                                                        {a.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </FormField>
                                    <FormField label="Frequency" required>
                                        <Select
                                            value={form.frequency}
                                            onValueChange={(v) =>
                                                setForm({ ...form, frequency: v as PmFrequency })
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {(['Monthly', 'Quarterly', 'Semi-Annual', 'Annual'] as const).map(
                                                    (fr) => (
                                                        <SelectItem key={fr} value={fr}>
                                                            {fr}
                                                        </SelectItem>
                                                    ),
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </FormField>
                                    <FormField label="Assigned Technician" required>
                                        <Select
                                            value={form.assignedTechnician}
                                            onValueChange={(v) =>
                                                setForm({ ...form, assignedTechnician: v })
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {technicians.map((t) => (
                                                    <SelectItem key={t.id} value={t.name}>
                                                        {t.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </FormField>
                                    <FormField label="Next Due Date" required>
                                        <Input
                                            type="date"
                                            required
                                            value={form.nextDueDate}
                                            onChange={(e) =>
                                                setForm({ ...form, nextDueDate: e.target.value })
                                            }
                                        />
                                    </FormField>
                                    <FormField label="Estimated Hours" required>
                                        <Input
                                            type="number"
                                            min={0.5}
                                            step={0.5}
                                            value={form.estimatedHours}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    estimatedHours: Number(e.target.value),
                                                })
                                            }
                                        />
                                    </FormField>
                                </div>
                                <FormField label="Site" required>
                                    <Input
                                        value={form.site}
                                        onChange={(e) => setForm({ ...form, site: e.target.value })}
                                    />
                                </FormField>
                                <FormField label="Inspection Checklist" hint="One item per line">
                                    <Textarea
                                        rows={3}
                                        value={form.checklistText}
                                        onChange={(e) =>
                                            setForm({ ...form, checklistText: e.target.value })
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
                                    <Button type="submit">Create Plan</Button>
                                </DrawerFooter>
                            </form>
                        </DrawerContent>
                    </Drawer>
                </div>

                <TabsContent value="schedules" className="mt-4">
                    <DataTable
                        columns={columns}
                        data={plans}
                        searchPlaceholder="Search PM plans, assets, customers, technicians..."
                        recordLabel="maintenance plans"
                        exportFileName="fieldops-preventive-maintenance"
                    />
                </TabsContent>

                <TabsContent value="upcoming" className="mt-4">
                    <div className="space-y-3">
                        {[...plans]
                            .sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate))
                            .map((plan) => {
                                const doneCount = plan.checklist.filter((c) => c.completed).length;
                                return (
                                    <Card key={plan.id} hover className="flex flex-wrap items-center justify-between gap-4 p-4">
                                        <div className="flex items-center gap-4">
                                            <div className="flex h-12 w-14 flex-col items-center justify-center rounded-xl bg-primary/10 text-primary">
                                                <span className="text-[10px] font-bold uppercase">
                                                    {plan.nextDueDate.slice(5, 7)}/{plan.nextDueDate.slice(8, 10)}
                                                </span>
                                                <span className="text-[10px] opacity-80">
                                                    {plan.nextDueDate.slice(0, 4)}
                                                </span>
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <h4 className="font-semibold text-(--text-primary)">
                                                        {plan.title}
                                                    </h4>
                                                    <Badge dot variant={STATUS_VARIANT[plan.status]}>
                                                        {plan.status}
                                                    </Badge>
                                                </div>
                                                <p className="text-xs text-(--text-secondary)">
                                                    {plan.customer} · {plan.assetName} · {plan.assignedTechnician} ({doneCount}/{plan.checklist.length} checklist items ready)
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => setSelected(plan)}
                                            >
                                                Open Checklist
                                            </Button>
                                            <Button
                                                size="sm"
                                                onClick={() => void generateWorkOrder(plan)}
                                            >
                                                Dispatch WO
                                            </Button>
                                        </div>
                                    </Card>
                                );
                            })}
                    </div>
                </TabsContent>
            </Tabs>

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
                                <DrawerTitle>{liveSelected.title}</DrawerTitle>
                                <DrawerDescription>
                                    {liveSelected.planCode} · {liveSelected.customer} ({liveSelected.assetName})
                                </DrawerDescription>
                            </DrawerHeader>
                            <DrawerBody className="space-y-4">
                                <div className="grid grid-cols-2 gap-3 text-sm">
                                    <div className="rounded-xl border border-(--border-subtle) p-3">
                                        <p className="text-xs text-(--text-secondary)">Next Due</p>
                                        <p className="font-semibold text-(--text-primary)">
                                            {liveSelected.nextDueDate} ({liveSelected.frequency})
                                        </p>
                                    </div>
                                    <div className="rounded-xl border border-(--border-subtle) p-3">
                                        <p className="text-xs text-(--text-secondary)">Lead Tech</p>
                                        <p className="font-semibold text-(--text-primary)">
                                            {liveSelected.assignedTechnician}
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                                        Inspection Checklist
                                    </p>
                                    <div className="divide-y divide-(--border-subtle) rounded-xl border border-(--border-subtle)">
                                        {liveSelected.checklist.map((item) => (
                                            <label
                                                key={item.id}
                                                className="flex cursor-pointer items-center gap-3 px-4 py-3 text-sm hover:bg-(--surface-hover)/50"
                                            >
                                                <Checkbox
                                                    checked={item.completed}
                                                    onCheckedChange={() =>
                                                        toggleChecklistItem(liveSelected.id, item.id)
                                                    }
                                                />
                                                <span
                                                    className={
                                                        item.completed
                                                            ? 'line-through text-(--text-muted)'
                                                            : 'text-(--text-primary)'
                                                    }
                                                >
                                                    {item.task}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </DrawerBody>
                            <DrawerFooter className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <ConfirmDialog
                                        title={`Delete PM plan "${liveSelected.planCode}"?`}
                                        description="Recurring preventive maintenance reminders and inspection checklists for this plan will be permanently removed."
                                        onConfirm={() => {
                                            removePlan(liveSelected.id);
                                            setSelected(null);
                                            toast.success('PM plan deleted');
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
                                        variant="outline"
                                        size="sm"
                                        leftIcon={
                                            liveSelected.status === 'Paused' ? (
                                                <PlayCircle size={14} />
                                            ) : (
                                                <PauseCircle size={14} />
                                            )
                                        }
                                        onClick={() => {
                                            togglePause(liveSelected.id);
                                            toast.info(
                                                liveSelected.status === 'Paused'
                                                    ? 'Plan resumed'
                                                    : 'Plan paused',
                                            );
                                        }}
                                    >
                                        {liveSelected.status === 'Paused' ? 'Resume' : 'Pause'}
                                    </Button>
                                </div>
                                <Button
                                    size="sm"
                                    leftIcon={<CheckCircle2 size={14} />}
                                    onClick={() => {
                                        completeAndAdvance(liveSelected.id);
                                        toast.success(
                                            'Inspection signed off',
                                            { description: 'Next maintenance cycle scheduled.' },
                                        );
                                    }}
                                >
                                    Sign Off & Advance Cycle
                                </Button>
                            </DrawerFooter>
                        </>
                    )}
                </DrawerContent>
            </Drawer>
        </div>
    );
}
