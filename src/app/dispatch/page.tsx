'use client';

import { useState } from 'react';
import {
    CalendarRange,
    LayoutGrid,
    PanelLeft,
    PanelRight,
} from 'lucide-react';

import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { ViewToggle } from '@/components/ui/view-toggle';
import { DispatchBoard } from '@/features/dispatch/components/dispatch-board';
import { TimelineBoard } from '@/features/dispatch/components/timeline-board';
import { TechnicianAvailability } from '@/features/dispatch/components/technician-availability';
import { cn } from '@/lib/cn';

export default function DispatchPage() {
    const [availabilityOpen, setAvailabilityOpen] = useState(true);
    const [sidebarSide, setSidebarSide] = useState<'left' | 'right'>('left');
    const [view, setView] = useState<'board' | 'timeline'>('board');

    return (
        <PageContainer>
            <div className="space-y-4">
                <PageHeader
                    title="Dispatch"
                    description="Drag jobs across columns or timeline lanes to reschedule and assign field technicians."
                    action={
                        <ViewToggle
                            value={view}
                            onChange={setView}
                            options={[
                                { value: 'board', label: 'Board', icon: LayoutGrid },
                                { value: 'timeline', label: 'Timeline', icon: CalendarRange },
                            ]}
                        />
                    }
                />

                {/* Main Content & Side-Docked Dispatch Panel */}
                <div
                    className={cn(
                        'flex flex-col gap-4',
                        sidebarSide === 'left'
                            ? '2xl:flex-row'
                            : '2xl:flex-row-reverse',
                    )}
                >
                    {/* Collapsible Dispatch Panel (Left by Default) */}
                    {availabilityOpen ? (
                        <div className="h-[calc(100vh-10.5rem)] min-h-115 w-full shrink-0 2xl:w-80">
                            <TechnicianAvailability
                                side={sidebarSide}
                                onCollapse={() => setAvailabilityOpen(false)}
                                onToggleSide={() =>
                                    setSidebarSide((s) =>
                                        s === 'left' ? 'right' : 'left',
                                    )
                                }
                            />
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setAvailabilityOpen(true)}
                            title="Open dispatch panel"
                            className="inline-flex items-center gap-2 self-start rounded-xl border border-(--border-subtle) bg-surface px-3 py-2 text-xs font-semibold text-(--text-secondary) shadow-xs transition-colors hover:text-(--text-primary) 2xl:flex-col 2xl:gap-3 2xl:px-2 2xl:py-3"
                        >
                            {sidebarSide === 'left' ? (
                                <PanelLeft size={16} />
                            ) : (
                                <PanelRight size={16} />
                            )}
                            <span className="2xl:[writing-mode:vertical-rl]">
                                Dispatch Panel
                            </span>
                        </button>
                    )}

                    {/* Primary Dispatch Workspace */}
                    <div className="min-w-0 flex-1">
                        {view === 'board' && <DispatchBoard />}
                        {view === 'timeline' && <TimelineBoard />}
                    </div>
                </div>
            </div>
        </PageContainer>
    );
}
