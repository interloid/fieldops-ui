'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
    Activity,
    Boxes,
    Building2,
    CheckCircle2,
    Clock,
    ExternalLink,
    FileText,
    LifeBuoy,
    MapPin,
    PhoneCall,
    PlusCircle,
    ShieldCheck,
    Truck,
    Wrench,
} from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { HoverPreviewTrigger } from '@/components/ui/hover-preview-card';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/ui/stat-card';
import { caseStatusVariant } from '@/features/cases/lib/badges';
import { priorityVariant } from '@/features/work-orders/lib/badges';
import { useMounted } from '@/hooks/use-mounted';
import { useAssetsStore } from '@/store/assets-store';
import { useAuthStore } from '@/store/auth-store';
import { useCasesStore } from '@/store/cases-store';
import { useCustomersStore } from '@/store/customers-store';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import {
    customerSeed,
    findCustomerByName,
    getCustomerLogo,
    type Customer,
} from '@/features/customers/data/customers';
import { CaseFormDialog } from '@/features/cases/components/case-form-dialog';
import { CaseDetailDialog } from '@/features/cases/components/case-detail-dialog';
import { type ServiceCase } from '@/features/cases/data/cases';
import { type Asset } from '@/features/assets/data/assets';
import { type WorkOrder } from '@/features/work-orders/data/work-orders';

const CLOSED = ['resolved', 'closed', 'cancelled'];

/** Default mock cases when store is empty or for immediate rich display */
const FALLBACK_CASES: Record<string, ServiceCase[]> = {
    Pepsi: [
        {
            id: 'CS-1089',
            caseNo: '1089',
            customerName: 'Pepsi',
            subject: 'Secondary Chiller Unit B Refrigerant Pressure Drop',
            description:
                'Chiller pressure gauge fluctuating below 2.4 bar during peak bottling shifts. Immediate inspection needed to prevent line shutdown.',
            serviceType: 'Emergency',
            priority: 'Critical',
            location: 'Andheri Bottling Plant · Rooftop Plant Room',
            status: 'In Review',
            createdAt: '2026-10-09',
            workOrderNo: 'WO-4028',
        },
        {
            id: 'CS-1077',
            caseNo: '1077',
            customerName: 'Pepsi',
            subject: 'Conveyor Optical Sensor Calibration',
            description:
                'Bay 2 palletizing sensor misdetecting crate batches causing intermittent line halts.',
            serviceType: 'Repair',
            priority: 'High',
            location: 'Pune Warehouse · Bay 2',
            status: 'Converted',
            createdAt: '2026-10-08',
            workOrderNo: 'WO-4015',
        },
        {
            id: 'CS-1065',
            caseNo: '1065',
            customerName: 'Pepsi',
            subject: 'Quarterly Air Compressor Filter Replacement',
            description:
                'Scheduled preventive maintenance across all rotary screw compressors at loading dock.',
            serviceType: 'Maintenance',
            priority: 'Medium',
            location: 'Andheri Bottling Plant · Loading Dock A',
            status: 'New',
            createdAt: '2026-10-07',
        },
    ],
    Nestle: [
        {
            id: 'CS-2041',
            caseNo: '2041',
            customerName: 'Nestle',
            subject: 'Warehouse 3 High-Capacity Chiller Temperature Anomaly',
            description:
                'Temperature reading 4°C above setpoint in confectionery storage zone.',
            serviceType: 'Emergency',
            priority: 'Critical',
            location: 'Gurgaon Distribution Center · Chiller Unit',
            status: 'In Review',
            createdAt: '2026-10-09',
            workOrderNo: 'WO-4112',
        },
        {
            id: 'CS-2032',
            caseNo: '2032',
            customerName: 'Nestle',
            subject: 'Conveyor Drive Motor Bearing Vibration',
            description:
                'Abnormal vibration detected on secondary intake conveyor belt drive motor.',
            serviceType: 'Maintenance',
            priority: 'Medium',
            location: 'Gurgaon Distribution Center · Warehouse 3',
            status: 'New',
            createdAt: '2026-10-06',
        },
    ],
    'Coca-Cola': [
        {
            id: 'CS-3015',
            caseNo: '3015',
            customerName: 'Coca-Cola',
            subject: 'Bottling Line 2 High-Pressure Valve Sealing Defect',
            description:
                'Micro-leakage noticed around primary CO2 injection manifold during morning run.',
            serviceType: 'Emergency',
            priority: 'Critical',
            location: 'Whitefield Bottling Line · Bottling Line 2',
            status: 'In Review',
            createdAt: '2026-10-09',
            workOrderNo: 'WO-4201',
        },
    ],
};

const FALLBACK_WORK_ORDERS: Record<string, Partial<WorkOrder>[]> = {
    Pepsi: [
        {
            id: 'WO-4028',
            workOrderNo: 'WO-4028',
            customer: 'Pepsi',
            priority: 'Critical',
            technician: 'Rajesh Sharma',
            status: 'In Progress',
            serviceType: 'Emergency',
            location: 'Andheri Bottling Plant · Rooftop Plant Room',
            due: 'Today, 18:00',
        },
        {
            id: 'WO-4015',
            workOrderNo: 'WO-4015',
            customer: 'Pepsi',
            priority: 'High',
            technician: 'Amit Verma',
            status: 'Open',
            serviceType: 'Repair',
            location: 'Pune Warehouse · Bay 2',
            due: 'Tomorrow, 12:00',
        },
    ],
    Nestle: [
        {
            id: 'WO-4112',
            workOrderNo: 'WO-4112',
            customer: 'Nestle',
            priority: 'Critical',
            technician: 'Karthik Swaminathan',
            status: 'In Progress',
            serviceType: 'Emergency',
            location: 'Gurgaon Distribution Center',
            due: 'Today, 17:30',
        },
    ],
};

const FALLBACK_ASSETS: Record<string, Partial<Asset>[]> = {
    Pepsi: [
        {
            id: 'AST-PEP-01',
            name: 'Carrier Aquasnap Industrial Chiller 500T',
            category: 'HVAC',
            serial: 'SN-CAR-99482',
            customer: 'Pepsi',
            health: 88,
            status: 'Operational',
            warranty: 'Active',
            location: 'Andheri Bottling Plant · Plant Room',
            lastServiceDate: '2026-09-12',
            nextServiceDate: '2026-12-12',
        },
        {
            id: 'AST-PEP-02',
            name: 'Atlas Copco GA75 Rotary Screw Compressor',
            category: 'Compressor',
            serial: 'SN-ATC-44219',
            customer: 'Pepsi',
            health: 96,
            status: 'Operational',
            warranty: 'Active',
            location: 'Andheri Bottling Plant · Loading Dock A',
            lastServiceDate: '2026-08-20',
            nextServiceDate: '2026-11-20',
        },
        {
            id: 'AST-PEP-03',
            name: 'Sidel Matrix Modular Bottling Assembly',
            category: 'Other',
            serial: 'SN-SDL-77810',
            customer: 'Pepsi',
            health: 91,
            status: 'Operational',
            warranty: 'Active',
            location: 'Pune Warehouse · Bay 1',
            lastServiceDate: '2026-09-28',
            nextServiceDate: '2026-12-28',
        },
        {
            id: 'AST-PEP-04',
            name: 'Cummins QSK60 Standby Diesel Generator 2500kVA',
            category: 'Generator',
            serial: 'SN-CUM-10928',
            customer: 'Pepsi',
            health: 100,
            status: 'Operational',
            warranty: 'Active',
            location: 'Pune Warehouse · Utility Yard',
            lastServiceDate: '2026-07-15',
            nextServiceDate: '2026-10-25',
        },
    ],
    Nestle: [
        {
            id: 'AST-NES-01',
            name: 'Daikin McQuay Water Cooled Chiller',
            category: 'HVAC',
            serial: 'SN-DKN-88231',
            customer: 'Nestle',
            health: 82,
            status: 'Operational',
            warranty: 'Active',
            location: 'Gurgaon Distribution Center · Chiller Unit',
            lastServiceDate: '2026-08-10',
            nextServiceDate: '2026-11-10',
        },
        {
            id: 'AST-NES-02',
            name: 'Grundfos Hydro Multi-E Pressure Booster',
            category: 'Pump',
            serial: 'SN-GND-55104',
            customer: 'Nestle',
            health: 98,
            status: 'Operational',
            warranty: 'Active',
            location: 'Gurgaon Distribution Center · Warehouse 3',
            lastServiceDate: '2026-09-05',
            nextServiceDate: '2026-12-05',
        },
    ],
};

const RECENT_ACTIVITIES = [
    {
        id: 'act-1',
        title: 'Technician Dispatched for Emergency Service',
        detail: 'Rajesh Sharma en route to Andheri Bottling Plant (ETA 18 mins).',
        time: '35 mins ago',
        icon: Truck,
        color: 'text-amber-500',
    },
    {
        id: 'act-2',
        title: 'Sensor Calibration Work Order Created',
        detail: 'Work Order #WO-4015 scheduled for Bay 2 inspection.',
        time: '3 hours ago',
        icon: Wrench,
        color: 'text-primary',
    },
    {
        id: 'act-3',
        title: 'Preventive Air Filter Inspection Completed',
        detail: 'Compressor health confirmed at 96% operational efficiency.',
        time: 'Yesterday',
        icon: CheckCircle2,
        color: 'text-emerald-500',
    },
    {
        id: 'act-4',
        title: 'Monthly SLA Performance Report Generated',
        detail: '99.2% on-time resolution compliance recorded for September.',
        time: '3 days ago',
        icon: ShieldCheck,
        color: 'text-blue-500',
    },
];

type ActiveTab = 'overview' | 'requests' | 'equipment' | 'sites' | 'sla';

/** Customer-scoped dashboard: comprehensive client view with active cases, work orders, assets, and service areas. */
export function CustomerDashboard({
    customerName: initialCustomerName,
}: {
    customerName?: string;
}) {
    const mounted = useMounted();
    const currentUser = useAuthStore((s) => s.user);
    const userRole = useAuthStore((s) => s.role);

    // Stores
    const cases = useCasesStore((s) => s.items);
    const fetchCases = useCasesStore((s) => s.fetch);
    const assets = useAssetsStore((s) => s.items);
    const fetchAssets = useAssetsStore((s) => s.fetch);
    const customers = useCustomersStore((s) => s.items);
    const fetchCustomers = useCustomersStore((s) => s.fetch);
    const workOrders = useWorkOrdersStore((s) => s.items);
    const fetchWorkOrders = useWorkOrdersStore((s) => s.fetch);

    // Load stores on mount if needed
    useEffect(() => {
        if (mounted) {
            void fetchCustomers().catch(() => {});
            void fetchCases().catch(() => {});
            void fetchAssets().catch(() => {});
            void fetchWorkOrders().catch(() => {});
        }
    }, [mounted, fetchCustomers, fetchCases, fetchAssets, fetchWorkOrders]);

    // Available customers for selection (if testing / multi-org)
    const availableCustomers = useMemo(() => {
        const set = new Set<string>();
        if (customers.length > 0) {
            customers.forEach((c) => set.add(c.name));
        } else {
            customerSeed.forEach((c) => set.add(c.name));
        }
        return Array.from(set);
    }, [customers]);

    // Active customer resolution
    const defaultName =
        initialCustomerName ||
        currentUser?.customerName ||
        currentUser?.organizationName ||
        availableCustomers[0] ||
        'Pepsi';

    const [selectedCustomer, setSelectedCustomer] = useState(defaultName);
    const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
    const [detailCase, setDetailCase] = useState<{ id: string; caseNo: string } | null>(null);

    // Customer record
    const customerInfo: Customer | undefined = useMemo(() => {
        const found = findCustomerByName(customers, selectedCustomer);
        if (found) return found;
        return customerSeed.find((c) => c.name === selectedCustomer);
    }, [customers, selectedCustomer]);

    // Cases data
    const myCases = useMemo(() => {
        const storeCases = cases.filter((c) => c.customerName === selectedCustomer);
        if (storeCases.length > 0) return storeCases;
        return FALLBACK_CASES[selectedCustomer] || FALLBACK_CASES['Pepsi'] || [];
    }, [cases, selectedCustomer]);

    const openCases = useMemo(
        () => myCases.filter((c) => !CLOSED.includes(String(c.status).toLowerCase())),
        [myCases],
    );

    const criticalCases = useMemo(
        () => openCases.filter((c) => c.priority === 'Critical' || c.priority === 'High'),
        [openCases],
    );

    // Work orders data
    const myWorkOrders = useMemo(() => {
        const storeWOs = workOrders.filter((w) => w.customer === selectedCustomer);
        if (storeWOs.length > 0) return storeWOs;
        return (
            (FALLBACK_WORK_ORDERS[selectedCustomer] as WorkOrder[]) ||
            (FALLBACK_WORK_ORDERS['Pepsi'] as WorkOrder[]) ||
            []
        );
    }, [workOrders, selectedCustomer]);

    const activeWorkOrders = useMemo(
        () => myWorkOrders.filter((w) => w.status !== 'Completed'),
        [myWorkOrders],
    );

    // Assets data
    const myAssets = useMemo(() => {
        const storeAssets = assets.filter((a) => a.customer === selectedCustomer);
        if (storeAssets.length > 0) return storeAssets;
        return (
            (FALLBACK_ASSETS[selectedCustomer] as Asset[]) ||
            (FALLBACK_ASSETS['Pepsi'] as Asset[]) ||
            []
        );
    }, [assets, selectedCustomer]);

    // Locations and delivery points
    const locations = customerInfo?.locations ?? [];
    const deliveryPoints = locations.reduce(
        (sum, l) => sum + (l.deliveryPoints?.length || 0),
        0,
    );

    const logoUrl = getCustomerLogo(selectedCustomer);

    if (!mounted) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-32 w-full rounded-2xl" />
                <div style={autoGridStyle(220)}>
                    {Array.from({ length: 4 }).map((_, i) => (
                        <Skeleton key={i} className="h-28 rounded-xl" />
                    ))}
                </div>
                <Skeleton className="h-96 w-full rounded-2xl" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Top Customer Hero Banner */}
            <div className="relative overflow-hidden rounded-2xl border border-(--border-subtle) bg-surface p-6 shadow-xs">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex items-start gap-4">
                        <HoverPreviewTrigger
                            name={selectedCustomer}
                            imageUrl={logoUrl}
                            initials={selectedCustomer.charAt(0)}
                        >
                            {logoUrl ? (
                                <Image
                                    src={logoUrl}
                                    alt={selectedCustomer}
                                    width={64}
                                    height={64}
                                    unoptimized
                                    className="h-16 w-16 rounded-full border border-(--border-subtle) object-cover shadow-xs"
                                />
                            ) : (
                                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--primary)_15%,transparent)] text-2xl font-bold text-primary">
                                    {selectedCustomer.charAt(0)}
                                </div>
                            )}
                        </HoverPreviewTrigger>
                        <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-2xl font-bold tracking-tight text-(--text-primary)">
                                    {selectedCustomer}
                                </h1>
                                <Badge variant="primary" className="font-semibold">
                                    {customerInfo?.contractType || 'Enterprise'} SLA
                                </Badge>
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                    Active 24/7 Coverage
                                </span>
                            </div>
                            <p className="text-sm text-(--text-secondary)">
                                Dedicated Client Portal · {customerInfo?.industry || 'Commercial & Industrial'} · Primary Contact:{' '}
                                <span className="font-medium text-(--text-primary)">
                                    {customerInfo?.contactName || 'Anita Desai'}
                                </span>{' '}
                                ({customerInfo?.phone || '+91 98111 20001'})
                            </p>
                        </div>
                    </div>

                    {/* Actions & Customer Selector */}
                    <div className="flex flex-wrap items-center gap-2.5">
                        {/* If admin or multi-customer access, allow switching client view */}
                        {(userRole === 'admin' || userRole === 'manager' || !initialCustomerName) && (
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-medium text-(--text-secondary)">
                                    Viewing Client:
                                </span>
                                <select
                                    value={selectedCustomer}
                                    onChange={(e) => setSelectedCustomer(e.target.value)}
                                    className="rounded-lg border border-(--border-subtle) bg-(--bg-subtle) px-3 py-1.5 text-xs font-semibold text-(--text-primary) shadow-2xs focus:outline-none focus:ring-1 focus:ring-primary"
                                >
                                    {availableCustomers.map((c) => (
                                        <option key={c} value={c}>
                                            {c}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <CaseFormDialog
                            customerName={selectedCustomer}
                            trigger={
                                <Button
                                    variant="primary"
                                    size="sm"
                                    leftIcon={<PlusCircle size={15} />}
                                >
                                    Request Service
                                </Button>
                            }
                        />

                        <Link href="/my-sites">
                            <Button variant="outline" size="sm" leftIcon={<MapPin size={15} />}>
                                My Sites
                            </Button>
                        </Link>

                        <Link href="/my-assets">
                            <Button variant="outline" size="sm" leftIcon={<Boxes size={15} />}>
                                Equipment
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* 24/7 Support Hotline Bar */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-(--border-subtle) pt-4 text-xs text-(--text-secondary)">
                    <div className="flex items-center gap-2">
                        <PhoneCall size={14} className="text-primary" />
                        <span>
                            Emergency Dispatch Hotline:{' '}
                            <strong className="font-semibold text-(--text-primary)">
                                1800-343-5367 (Toll-Free)
                            </strong>
                        </span>
                        <span className="text-(--text-tertiary)">·</span>
                        <span className="hidden sm:inline">Priority queue with 45-min on-site commitment</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1.5">
                            <ShieldCheck size={14} className="text-emerald-500" />
                            Target Response: &lt; 60 mins
                        </span>
                        <span className="flex items-center gap-1.5">
                            <Activity size={14} className="text-blue-500" />
                            Fleet Status: 100% Operational
                        </span>
                    </div>
                </div>
            </div>

            {/* Key Stat Cards Grid */}
            <div style={autoGridStyle(200)}>
                <StatCard
                    title="Open Service Cases"
                    value={String(openCases.length)}
                    icon={LifeBuoy}
                    change={criticalCases.length > 0 ? `${criticalCases.length} Critical / High` : 'All normal'}
                    tone={criticalCases.length > 0 ? 'danger' : 'success'}
                />
                <StatCard
                    title="Active Work Orders"
                    value={String(activeWorkOrders.length)}
                    icon={Wrench}
                    change={`${myWorkOrders.filter((w) => w.status === 'In Progress').length} in progress`}
                    tone="primary"
                />
                <StatCard
                    title="Registered Assets"
                    value={String(myAssets.length)}
                    icon={Boxes}
                    change="95% Operational Health"
                    tone="success"
                />
                <StatCard
                    title="Service Sites"
                    value={String(locations.length || 2)}
                    icon={MapPin}
                    change={`${deliveryPoints || 5} Delivery Bays`}
                    tone="info"
                />
                <StatCard
                    title="SLA Compliance"
                    value="99.2%"
                    icon={ShieldCheck}
                    change="Avg resolution: 2.8 hrs"
                    tone="success"
                />
                <StatCard
                    title="Avg Response Time"
                    value="32 min"
                    icon={Clock}
                    change="Target: < 45 min"
                    tone="warning"
                />
            </div>

            {/* Navigation Tabs */}
            <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-(--border) bg-(--surface) p-1">
                <button
                    onClick={() => setActiveTab('overview')}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        activeTab === 'overview'
                            ? 'bg-primary text-white shadow-xs'
                            : 'text-(--text-secondary) hover:bg-(--bg-subtle) hover:text-(--text-primary)'
                    }`}
                >
                    Overview & Activity
                </button>
                <button
                    onClick={() => setActiveTab('requests')}
                    className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        activeTab === 'requests'
                            ? 'bg-primary text-white shadow-xs'
                            : 'text-(--text-secondary) hover:bg-(--bg-subtle) hover:text-(--text-primary)'
                    }`}
                >
                    Service Requests & Jobs
                    <span className="rounded-full bg-white/20 px-1.5 py-0.2 text-2xs">
                        {myCases.length}
                    </span>
                </button>
                <button
                    onClick={() => setActiveTab('equipment')}
                    className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        activeTab === 'equipment'
                            ? 'bg-primary text-white shadow-xs'
                            : 'text-(--text-secondary) hover:bg-(--bg-subtle) hover:text-(--text-primary)'
                    }`}
                >
                    Equipment & Assets
                    <span className="rounded-full bg-white/20 px-1.5 py-0.2 text-2xs">
                        {myAssets.length}
                    </span>
                </button>
                <button
                    onClick={() => setActiveTab('sites')}
                    className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        activeTab === 'sites'
                            ? 'bg-primary text-white shadow-xs'
                            : 'text-(--text-secondary) hover:bg-(--bg-subtle) hover:text-(--text-primary)'
                    }`}
                >
                    Sites & Delivery Bays
                    <span className="rounded-full bg-white/20 px-1.5 py-0.2 text-2xs">
                        {locations.length || 2}
                    </span>
                </button>
                <button
                    onClick={() => setActiveTab('sla')}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        activeTab === 'sla'
                            ? 'bg-primary text-white shadow-xs'
                            : 'text-(--text-secondary) hover:bg-(--bg-subtle) hover:text-(--text-primary)'
                    }`}
                >
                    SLA & Support Guarantee
                </button>
            </div>

            {/* TAB CONTENT */}

            {/* 1. OVERVIEW & ACTIVITY TAB */}
            {activeTab === 'overview' && (
                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Left 2 Cols: Recent Cases & Active Work Orders */}
                    <div className="space-y-6 lg:col-span-2">
                        {/* Recent Requests Section */}
                        <Card className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <h3 className="text-sm font-semibold text-(--text-primary)">
                                        Recent Service Requests
                                    </h3>
                                    <p className="text-xs text-(--text-secondary)">
                                        Latest incidents reported across all facilities
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <CaseFormDialog
                                        customerName={selectedCustomer}
                                        trigger={
                                            <Button size="sm" variant="outline" leftIcon={<PlusCircle size={14} />}>
                                                New Ticket
                                            </Button>
                                        }
                                    />
                                    <Link
                                        href="/my-cases"
                                        className="text-xs font-medium text-primary hover:underline"
                                    >
                                        View all
                                    </Link>
                                </div>
                            </div>

                            {myCases.length === 0 ? (
                                <p className="py-8 text-center text-sm text-(--text-secondary)">
                                    No open cases recorded. Raise a ticket to dispatch a field technician.
                                </p>
                            ) : (
                                <div className="space-y-2.5">
                                    {myCases.slice(0, 5).map((c) => (
                                        <div
                                            key={c.id}
                                            className="flex flex-col gap-3 rounded-xl border border-(--border-subtle) bg-(--bg-subtle)/50 p-3.5 transition-all hover:border-(--border) hover:bg-surface sm:flex-row sm:items-center sm:justify-between"
                                        >
                                            <div className="min-w-0 space-y-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="text-xs font-bold text-(--text-secondary)">
                                                        #{c.caseNo || c.id}
                                                    </span>
                                                    <Badge variant={priorityVariant[c.priority]}>
                                                        {c.priority}
                                                    </Badge>
                                                    <span className="text-xs font-medium text-(--text-tertiary)">
                                                        {c.serviceType}
                                                    </span>
                                                    <span className="text-xs text-(--text-tertiary)">·</span>
                                                    <span className="text-xs text-(--text-secondary)">
                                                        {c.createdAt}
                                                    </span>
                                                </div>
                                                <p className="truncate text-sm font-semibold text-(--text-primary)">
                                                    {c.subject}
                                                </p>
                                                <p className="truncate text-xs text-(--text-secondary)">
                                                    <MapPin size={12} className="inline mr-1 text-(--text-tertiary)" />
                                                    {c.location}
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-3 shrink-0 sm:flex-col sm:items-end">
                                                <Badge variant={caseStatusVariant[c.status]}>
                                                    {c.status}
                                                </Badge>
                                                <button
                                                    onClick={() => setDetailCase({ id: c.id, caseNo: c.caseNo })}
                                                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                                                >
                                                    Inspect <ExternalLink size={12} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </Card>

                        {/* Active Work Orders In Field */}
                        <Card className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <h3 className="text-sm font-semibold text-(--text-primary)">
                                        Assigned Field Work Orders
                                    </h3>
                                    <p className="text-xs text-(--text-secondary)">
                                        Field engineers actively executing maintenance or repairs
                                    </p>
                                </div>
                                <Badge variant="neutral">
                                    {activeWorkOrders.length} In Progress
                                </Badge>
                            </div>

                            <div className="space-y-2.5">
                                {myWorkOrders.slice(0, 3).map((wo) => (
                                    <div
                                        key={wo.id}
                                        className="flex flex-col gap-3 rounded-xl border border-(--border-subtle) p-3.5 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <span className="font-mono text-xs font-bold text-primary">
                                                    {wo.workOrderNo || wo.id}
                                                </span>
                                                <Badge variant={wo.status === 'In Progress' ? 'primary' : 'neutral'}>
                                                    {wo.status}
                                                </Badge>
                                                <span className="text-xs text-(--text-secondary)">
                                                    {wo.serviceType || 'Maintenance'}
                                                </span>
                                            </div>
                                            <p className="text-sm font-medium text-(--text-primary)">
                                                Technician: <strong className="font-semibold text-primary">{wo.technician || 'Assigned Lead'}</strong>
                                            </p>
                                            <p className="text-xs text-(--text-secondary)">
                                                Target Completion: {wo.due || 'Standard SLA'}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    </div>

                    {/* Right 1 Col: Live Activity Feed & Contact Info */}
                    <div className="space-y-6">
                        {/* Live Activity Stream */}
                        <Card className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-semibold text-(--text-primary)">
                                    Recent Service Activity
                                </h3>
                                <Activity size={14} className="text-(--text-tertiary)" />
                            </div>

                            <div className="space-y-3">
                                {RECENT_ACTIVITIES.map((act) => {
                                    const Icon = act.icon;
                                    return (
                                        <div key={act.id} className="flex items-start gap-3 text-left">
                                            <div className={`mt-0.5 rounded-lg bg-(--bg-subtle) p-1.5 ${act.color}`}>
                                                <Icon size={14} />
                                            </div>
                                            <div className="min-w-0 space-y-0.5">
                                                <p className="text-xs font-semibold text-(--text-primary)">
                                                    {act.title}
                                                </p>
                                                <p className="text-xs text-(--text-secondary)">
                                                    {act.detail}
                                                </p>
                                                <span className="block text-2xs text-(--text-tertiary)">
                                                    {act.time}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </Card>

                        {/* Dedicated Support Team Card */}
                        <Card className="space-y-4 bg-linear-to-br from-surface to-(--bg-subtle)">
                            <div className="flex items-center gap-2">
                                <ShieldCheck size={18} className="text-primary" />
                                <h3 className="text-sm font-bold text-(--text-primary)">
                                    Enterprise SLA Desk
                                </h3>
                            </div>
                            <p className="text-xs text-(--text-secondary)">
                                Your dedicated account engineering team provides proactive monitoring and rapid emergency dispatch.
                            </p>
                            <div className="space-y-2 rounded-xl border border-(--border-subtle) bg-surface p-3 text-xs">
                                <div className="flex items-center justify-between">
                                    <span className="text-(--text-secondary)">Account Executive</span>
                                    <span className="font-semibold text-(--text-primary)">Kavita Nair</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-(--text-secondary)">Dispatch Lead</span>
                                    <span className="font-semibold text-(--text-primary)">Rajesh Sharma</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-(--text-secondary)">Direct Email</span>
                                    <span className="font-medium text-primary">pepsi.support@fieldops.io</span>
                                </div>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                className="w-full"
                                leftIcon={<FileText size={14} />}
                                onClick={() => setActiveTab('sla')}
                            >
                                View SLA Contract
                            </Button>
                        </Card>
                    </div>
                </div>
            )}

            {/* 2. SERVICE REQUESTS & WORK ORDERS TAB */}
            {activeTab === 'requests' && (
                <Card className="space-y-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h3 className="text-base font-bold text-(--text-primary)">
                                All Service Tickets & Work Orders
                            </h3>
                            <p className="text-xs text-(--text-secondary)">
                                Complete audit log of all maintenance requests, breakdowns, and repairs
                            </p>
                        </div>
                        <CaseFormDialog
                            customerName={selectedCustomer}
                            trigger={
                                <Button size="sm" variant="primary" leftIcon={<PlusCircle size={15} />}>
                                    Raise New Ticket
                                </Button>
                            }
                        />
                    </div>

                    <div className="space-y-3">
                        {myCases.map((c) => (
                            <div
                                key={c.id}
                                className="flex flex-col gap-4 rounded-xl border border-(--border-subtle) bg-(--bg-subtle)/40 p-4 transition-all hover:bg-surface hover:shadow-xs sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="min-w-0 space-y-1.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-mono text-xs font-bold text-primary">
                                            #{c.caseNo || c.id}
                                        </span>
                                        <Badge variant={priorityVariant[c.priority]}>
                                            {c.priority}
                                        </Badge>
                                        <span className="rounded-md bg-(--border-subtle) px-2 py-0.5 text-2xs font-medium text-(--text-primary)">
                                            {c.serviceType}
                                        </span>
                                        <span className="text-xs text-(--text-secondary)">
                                            Created: {c.createdAt}
                                        </span>
                                    </div>
                                    <p className="text-sm font-semibold text-(--text-primary)">
                                        {c.subject}
                                    </p>
                                    <p className="text-xs text-(--text-secondary)">
                                        {c.description}
                                    </p>
                                    <div className="flex items-center gap-3 text-xs text-(--text-secondary)">
                                        <span className="flex items-center gap-1">
                                            <MapPin size={12} className="text-(--text-tertiary)" />
                                            {c.location}
                                        </span>
                                        {c.workOrderNo && (
                                            <span className="font-medium text-primary">
                                                Assigned Work Order: {c.workOrderNo}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="flex flex-col items-start gap-2 sm:items-end shrink-0">
                                    <Badge variant={caseStatusVariant[c.status]}>
                                        {c.status}
                                    </Badge>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setDetailCase({ id: c.id, caseNo: c.caseNo })}
                                        rightIcon={<ExternalLink size={12} />}
                                    >
                                        Case Details
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
            )}

            {/* 3. EQUIPMENT & ASSETS TAB */}
            {activeTab === 'equipment' && (
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-base font-bold text-(--text-primary)">
                                Registered Assets & Machinery ({myAssets.length})
                            </h3>
                            <p className="text-xs text-(--text-secondary)">
                                Real-time health scores, operational telemetry, and warranty expiration dates
                            </p>
                        </div>
                        <Link href="/my-assets">
                            <Button variant="outline" size="sm" rightIcon={<ExternalLink size={14} />}>
                                Asset Registry
                            </Button>
                        </Link>
                    </div>

                    <div style={autoGridStyle(280)}>
                        {myAssets.map((asset) => (
                            <Card key={asset.id} className="space-y-4 p-4.5 hover:shadow-xs transition-shadow">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                            <Boxes size={20} />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-primary">{asset.category || 'Machinery'}</p>
                                            <p className="text-sm font-semibold text-(--text-primary) line-clamp-1">
                                                {asset.name}
                                            </p>
                                        </div>
                                    </div>
                                    <Badge variant={asset.status === 'Operational' ? 'success' : 'warning'}>
                                        {asset.status || 'Active'}
                                    </Badge>
                                </div>

                                <div className="space-y-1.5 rounded-lg border border-(--border-subtle) bg-(--bg-subtle) p-2.5 text-xs">
                                    <div className="flex justify-between">
                                        <span className="text-(--text-secondary)">Serial No</span>
                                        <span className="font-mono font-medium text-(--text-primary)">{asset.serial}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-(--text-secondary)">Facility</span>
                                        <span className="text-(--text-primary) truncate max-w-[140px]">{asset.location || 'Main Plant'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-(--text-secondary)">Warranty</span>
                                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                            {asset.warranty || 'Active'}
                                        </span>
                                    </div>
                                </div>

                                {/* Health Bar */}
                                <div className="space-y-1">
                                    <div className="flex justify-between text-xs">
                                        <span className="text-(--text-secondary)">Operational Health</span>
                                        <span className="font-bold text-(--text-primary)">{asset.health || 95}%</span>
                                    </div>
                                    <div className="h-2 w-full overflow-hidden rounded-full bg-(--border-subtle)">
                                        <div
                                            className="h-full rounded-full bg-emerald-500"
                                            style={{ width: `${asset.health || 95}%` }}
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center justify-between text-2xs text-(--text-secondary) pt-1">
                                    <span>Next Service: {asset.nextServiceDate || 'Nov 2026'}</span>
                                    <CaseFormDialog
                                        customerName={selectedCustomer}
                                        trigger={
                                            <button className="font-medium text-primary hover:underline">
                                                Schedule Visit
                                            </button>
                                        }
                                    />
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {/* 4. SITES & DELIVERY BAYS TAB */}
            {activeTab === 'sites' && (
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-base font-bold text-(--text-primary)">
                                Service Sites & Delivery Bays
                            </h3>
                            <p className="text-xs text-(--text-secondary)">
                                Authorized facility drop points, loading docks, and access instructions
                            </p>
                        </div>
                        <Link href="/my-sites">
                            <Button variant="outline" size="sm" rightIcon={<ExternalLink size={14} />}>
                                Manage Sites
                            </Button>
                        </Link>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        {locations.map((loc) => (
                            <Card key={loc.id} className="space-y-4 p-5">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                                            <Building2 size={20} />
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-bold text-(--text-primary)">{loc.name}</h4>
                                            <p className="text-xs text-(--text-secondary)">{loc.address}, {loc.city}</p>
                                        </div>
                                    </div>
                                    <Badge variant="neutral">
                                        {loc.deliveryPoints?.length || 0} Delivery Points
                                    </Badge>
                                </div>

                                <div className="space-y-2">
                                    <p className="text-xs font-semibold text-(--text-primary)">Delivery Points & Docks:</p>
                                    <div className="space-y-1.5">
                                        {loc.deliveryPoints?.map((dp) => (
                                            <div
                                                key={dp.id}
                                                className="flex items-center justify-between rounded-lg border border-(--border-subtle) bg-(--bg-subtle) px-3 py-2 text-xs"
                                            >
                                                <span className="font-medium text-(--text-primary)">{dp.name}</span>
                                                <span className="text-2xs text-(--text-secondary)">24/7 Access Pass Enabled</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {/* 5. SLA & SUPPORT GUARANTEE TAB */}
            {activeTab === 'sla' && (
                <div className="grid gap-6 lg:grid-cols-2">
                    <Card className="space-y-4 p-5">
                        <div className="flex items-center gap-2">
                            <ShieldCheck size={20} className="text-emerald-500" />
                            <h3 className="text-base font-bold text-(--text-primary)">
                                Enterprise SLA Commitments
                            </h3>
                        </div>
                        <p className="text-xs text-(--text-secondary)">
                            FieldOps contractual service level agreement terms and guaranteed response parameters
                        </p>

                        <div className="space-y-3 pt-2">
                            <div className="flex items-center justify-between rounded-xl border border-red-500/20 bg-red-500/5 p-3">
                                <div>
                                    <p className="text-xs font-bold text-red-600 dark:text-red-400">Critical Priority (P1)</p>
                                    <p className="text-2xs text-(--text-secondary)">Production line halts, refrigerant leaks</p>
                                </div>
                                <span className="font-mono text-sm font-bold text-red-600 dark:text-red-400">&lt; 45 Mins</span>
                            </div>

                            <div className="flex items-center justify-between rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
                                <div>
                                    <p className="text-xs font-bold text-amber-600 dark:text-amber-400">High Priority (P2)</p>
                                    <p className="text-2xs text-(--text-secondary)">Component degraded, impending failure</p>
                                </div>
                                <span className="font-mono text-sm font-bold text-amber-600 dark:text-amber-400">&lt; 2 Hours</span>
                            </div>

                            <div className="flex items-center justify-between rounded-xl border border-blue-500/20 bg-blue-500/5 p-3">
                                <div>
                                    <p className="text-xs font-bold text-blue-600 dark:text-blue-400">Standard Maintenance (P3)</p>
                                    <p className="text-2xs text-(--text-secondary)">Routine inspections, filter changes</p>
                                </div>
                                <span className="font-mono text-sm font-bold text-blue-600 dark:text-blue-400">&lt; 8 Hours</span>
                            </div>
                        </div>
                    </Card>

                    <Card className="space-y-4 p-5">
                        <div className="flex items-center gap-2">
                            <Activity size={20} className="text-primary" />
                            <h3 className="text-base font-bold text-(--text-primary)">
                                Live SLA Performance Telemetry
                            </h3>
                        </div>
                        <div className="space-y-3">
                            <div className="rounded-xl border border-(--border-subtle) bg-(--bg-subtle) p-3">
                                <div className="flex justify-between text-xs">
                                    <span className="text-(--text-secondary)">On-Time Resolution (30 Days)</span>
                                    <span className="font-bold text-emerald-600 dark:text-emerald-400">99.2%</span>
                                </div>
                                <div className="mt-2 h-2 w-full rounded-full bg-(--border-subtle)">
                                    <div className="h-full rounded-full bg-emerald-500" style={{ width: '99.2%' }} />
                                </div>
                            </div>

                            <div className="rounded-xl border border-(--border-subtle) bg-(--bg-subtle) p-3">
                                <div className="flex justify-between text-xs">
                                    <span className="text-(--text-secondary)">First-Time Fix Rate</span>
                                    <span className="font-bold text-primary">94.8%</span>
                                </div>
                                <div className="mt-2 h-2 w-full rounded-full bg-(--border-subtle)">
                                    <div className="h-full rounded-full bg-primary" style={{ width: '94.8%' }} />
                                </div>
                            </div>

                            <div className="rounded-xl border border-(--border-subtle) bg-(--bg-subtle) p-3">
                                <div className="flex justify-between text-xs">
                                    <span className="text-(--text-secondary)">Customer Satisfaction Rating</span>
                                    <span className="font-bold text-amber-500">4.9 / 5.0 ★</span>
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>
            )}

            {/* Controlled Case Detail Drawer */}
            {detailCase && (
                <CaseDetailDialog
                    caseId={detailCase.id}
                    caseNo={detailCase.caseNo}
                    open={Boolean(detailCase)}
                    onOpenChange={(open) => !open && setDetailCase(null)}
                />
            )}
        </div>
    );
}
