'use client';

import { useId, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, Inbox, Loader } from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/ui/stat-card';
import { FadeItem, Stagger } from '@/components/ui/motion';
import { useMounted } from '@/hooks/use-mounted';
import { useAuthStore } from '@/store/auth-store';
import { useTechniciansStore } from '@/store/technicians-store';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import { toast } from '@/components/ui/toast';
import type { TechnicianStatus } from '@/features/technicians/data/technicians';

import type { WorkOrder } from '@/features/work-orders/data/work-orders';

import { JobCard } from './job-card';

const TABS = ['All', 'Pending', 'In Progress', 'Completed'] as const;
type Tab = (typeof TABS)[number];

const AVAILABILITY_OPTIONS: {
    status: TechnicianStatus;
    label: string;
    dotClass: string;
}[] = [
    { status: 'Available', label: 'Available', dotClass: 'bg-success' },
    { status: 'On Job', label: 'On Job', dotClass: 'bg-warning' },
    { status: 'Off Duty', label: 'Off Duty', dotClass: 'bg-(--text-secondary)' },
];

function matchesTab(job: WorkOrder, tab: Tab): boolean {
    if (tab === 'All') return true;
    if (tab === 'In Progress') return job.status === 'In Progress';
    if (tab === 'Completed') return job.status === 'Completed';
    // Pending = assigned but not yet completed / in progress
    return job.status !== 'Completed' && job.status !== 'In Progress';
}

export function MyJobsView() {
    const mounted = useMounted();
    const tabPillId = useId();
    const items = useWorkOrdersStore((s) => s.items);
    const technicians = useTechniciansStore((s) => s.items);
    const updateTechStatus = useTechniciansStore((s) => s.updateStatus);
    const user = useAuthStore((s) => s.user);
    const [tab, setTab] = useState<Tab>('All');
    const [updatingStatus, setUpdatingStatus] = useState(false);

    const technicianName = user?.technicianName;
    const currentTech = useMemo(
        () =>
            technicianName
                ? technicians.find(
                      (t) =>
                          t.name.toLowerCase() === technicianName.toLowerCase(),
                  )
                : undefined,
        [technicians, technicianName],
    );

    const handleAvailabilityChange = async (next: TechnicianStatus) => {
        if (!currentTech || currentTech.status === next || updatingStatus) return;
        setUpdatingStatus(true);
        try {
            await updateTechStatus(currentTech.id, next);
            toast.success(`Availability updated to ${next}`);
        } catch (e) {
            toast.error(
                e instanceof Error
                    ? e.message
                    : 'Could not update availability',
            );
        } finally {
            setUpdatingStatus(false);
        }
    };

    const myJobs = useMemo(
        () =>
            technicianName
                ? items.filter(
                      (wo) =>
                          wo.technician?.toLowerCase() ===
                          technicianName.toLowerCase(),
                  )
                : [],
        [items, technicianName],
    );

    const visible = useMemo(
        () => myJobs.filter((job) => matchesTab(job, tab)),
        [myJobs, tab],
    );

    const stats = [
        { title: 'Assigned', value: String(myJobs.length), icon: Inbox },
        {
            title: 'Pending',
            value: String(myJobs.filter((j) => matchesTab(j, 'Pending')).length),
            icon: Clock,
        },
        {
            title: 'In Progress',
            value: String(myJobs.filter((j) => j.status === 'In Progress').length),
            icon: Loader,
        },
        {
            title: 'Completed',
            value: String(myJobs.filter((j) => j.status === 'Completed').length),
            icon: CheckCircle2,
        },
    ];

    if (!mounted) {
        return (
            <div className="space-y-6">
                <div style={autoGridStyle(230)}>
                    {Array.from({ length: 4 }).map((_, i) => (
                        <Card key={i}>
                            <Skeleton className="h-16 w-full" />
                        </Card>
                    ))}
                </div>
                <Skeleton className="h-105 w-full" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <Stagger style={autoGridStyle(230)}>
                {stats.map((s) => (
                    <FadeItem key={s.title}>
                        <StatCard {...s} showChart={false} />
                    </FadeItem>
                ))}
            </Stagger>

            <div className="flex flex-wrap items-center justify-between gap-3">
            <div
                role="tablist"
                aria-label="Job status filter"
                className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full bg-(--surface-secondary)/85 p-1 shadow-[0_4px_16px_-4px_rgba(15,23,42,0.3),0_1px_3px_rgba(15,23,42,0.04)]"
            >
                {TABS.map((t) => {
                    const active = tab === t;
                    const count = myJobs.filter((j) => matchesTab(j, t)).length;
                    return (
                        <button
                            key={t}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setTab(t)}
                            className={
                                active
                                    ? 'relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full px-4 py-1.5 text-xs font-semibold text-white transition-colors duration-200 sm:text-sm'
                                    : 'relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full px-4 py-1.5 text-xs font-medium text-(--text-secondary) transition-colors duration-200 hover:text-(--text-primary) sm:text-sm'
                            }
                        >
                            {active && (
                                <motion.span
                                    layoutId={`my-jobs-tab-pill-${tabPillId}`}
                                    transition={{
                                        type: 'spring',
                                        stiffness: 220,
                                        damping: 26,
                                        mass: 0.9,
                                    }}
                                    className="absolute inset-0 rounded-full bg-primary shadow-sm"
                                    aria-hidden
                                />
                            )}
                            <span className="relative z-10">
                                {t} ({count})
                            </span>
                        </button>
                    );
                })}
            </div>

            {currentTech && (
                <div className="inline-flex items-center gap-1.5 rounded-full border border-(--border) bg-surface p-1 shadow-xs">
                    <span className="pl-2.5 text-xs font-medium text-(--text-secondary)">
                        Status:
                    </span>
                    {AVAILABILITY_OPTIONS.map((opt) => {
                        const active = currentTech.status === opt.status;
                        return (
                            <button
                                key={opt.status}
                                type="button"
                                disabled={updatingStatus}
                                onClick={() => handleAvailabilityChange(opt.status)}
                                className={
                                    active
                                        ? 'inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white shadow-xs'
                                        : 'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-(--text-secondary) transition-colors hover:text-(--text-primary)'
                                }
                            >
                                <span
                                    className={`h-2 w-2 rounded-full ${active ? 'bg-white' : opt.dotClass}`}
                                />
                                {opt.label}
                            </button>
                        );
                    })}
                </div>
            )}
            </div>

            {visible.length === 0 ? (
                <Card className="rounded-2xl">
                    <p className="py-10 text-center text-sm text-(--text-secondary)">
                        No jobs in this view.
                    </p>
                </Card>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {visible.map((job) => (
                        <JobCard key={job.id} job={job} />
                    ))}
                </div>
            )}
        </div>
    );
}
