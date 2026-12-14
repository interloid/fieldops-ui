'use client';

import { Calendar, CheckCircle2, Clock, MapPin, PlayCircle } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import type { WorkOrder } from '@/features/work-orders/data/work-orders';
import {
    priorityVariant,
    statusVariant,
} from '@/features/work-orders/lib/badges';

export function JobCard({ job }: { job: WorkOrder }) {
    const accept = useWorkOrdersStore((s) => s.accept);
    const setStatus = useWorkOrdersStore((s) => s.setStatus);

    const isCompleted = job.status === 'Completed';
    const pendingAcceptance = !job.accepted && !isCompleted;
    const accepted = job.accepted && job.status !== 'In Progress' && !isCompleted;
    const inProgress = job.status === 'In Progress';

    return (
        <Card hover className="flex h-full flex-col justify-between gap-4 rounded-2xl p-4 sm:p-5">
            <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-(--text-primary)">
                                {job.workOrderNo || job.id}
                            </span>
                            <Badge variant={priorityVariant[job.priority]}>
                                {job.priority}
                            </Badge>
                        </div>
                        <p className="mt-0.5 truncate text-sm text-(--text-secondary)">
                            {job.customer}
                            {job.serviceType ? ` · ${job.serviceType}` : ''}
                        </p>
                    </div>
                    <Badge variant={statusVariant[job.status]} className="shrink-0">
                        {job.status}
                    </Badge>
                </div>

                {job.description && (
                    <p className="line-clamp-2 text-sm text-(--text-secondary)">
                        {job.description}
                    </p>
                )}

                <div className="grid grid-cols-1 gap-2 text-xs text-(--text-secondary) sm:text-sm">
                    {job.location && (
                        <span className="flex items-center gap-1.5 truncate">
                            <MapPin size={14} className="shrink-0 text-primary" />
                            <span className="truncate">{job.location}</span>
                        </span>
                    )}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                        <span className="flex items-center gap-1.5">
                            <Calendar size={14} className="shrink-0 text-primary" />
                            Due {job.due}
                        </span>
                        {job.estimatedHours != null && (
                            <span className="flex items-center gap-1.5">
                                <Clock size={14} className="shrink-0 text-primary" />
                                ~{job.estimatedHours}h est.
                            </span>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-(--border-subtle) pt-3">
                {pendingAcceptance && (
                    <>
                        <Button
                            size="sm"
                            className="min-h-10 flex-1 sm:flex-initial"
                            onClick={() => accept(job.id)}
                            leftIcon={<CheckCircle2 size={15} />}
                        >
                            Accept Job
                        </Button>
                        <Button
                            size="sm"
                            variant="ghost"
                            className="min-h-10 flex-1 sm:flex-initial"
                            onClick={() => setStatus(job.id, 'Open')}
                        >
                            Decline
                        </Button>
                    </>
                )}

                {accepted && (
                    <Button
                        size="sm"
                        className="min-h-10 w-full sm:w-auto"
                        onClick={() => setStatus(job.id, 'In Progress')}
                        leftIcon={<PlayCircle size={15} />}
                    >
                        Start Job
                    </Button>
                )}

                {inProgress && (
                    <Button
                        size="sm"
                        className="min-h-10 w-full sm:w-auto"
                        onClick={() => setStatus(job.id, 'Completed')}
                        leftIcon={<CheckCircle2 size={15} />}
                    >
                        Complete Job
                    </Button>
                )}

                {isCompleted && (
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-success">
                        <CheckCircle2 size={15} />
                        Completed
                    </span>
                )}
            </div>
        </Card>
    );
}
