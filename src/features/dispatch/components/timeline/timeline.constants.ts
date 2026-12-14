import type {
    WorkOrder,
    WorkOrderPriority,
} from '@/features/work-orders/data/work-orders';

export type TimelineZoom = 'fit' | 'cozy' | 'expanded';

export const ZOOM_CONFIG: Record<
    TimelineZoom,
    { label: string; hourWidthPx: number | null }
> = {
    fit: { label: 'Fit Shift', hourWidthPx: null },
    cozy: { label: 'Cozy', hourWidthPx: 150 },
    expanded: { label: 'Expanded', hourWidthPx: 220 },
};

/** Theme-synced priority tokens aligned with global CSS variables. */
export const PRIORITY_STYLE: Record<
    WorkOrderPriority,
    {
        cardBg: string;
        border: string;
        accentVar: string;
        dotClass: string;
        pillClass: string;
    }
> = {
    Critical: {
        cardBg: 'bg-[color-mix(in_srgb,var(--danger)_11%,var(--surface))] hover:bg-[color-mix(in_srgb,var(--danger)_17%,var(--surface))]',
        border: 'border-[color-mix(in_srgb,var(--danger)_30%,var(--border))]',
        accentVar: 'var(--danger)',
        dotClass: 'bg-danger',
        pillClass:
            'bg-[color-mix(in_srgb,var(--danger)_14%,transparent)] text-danger',
    },
    High: {
        cardBg: 'bg-[color-mix(in_srgb,var(--warning)_11%,var(--surface))] hover:bg-[color-mix(in_srgb,var(--warning)_17%,var(--surface))]',
        border: 'border-[color-mix(in_srgb,var(--warning)_32%,var(--border))]',
        accentVar: 'var(--warning)',
        dotClass: 'bg-warning',
        pillClass:
            'bg-[color-mix(in_srgb,var(--warning)_15%,transparent)] text-warning',
    },
    Medium: {
        cardBg: 'bg-[color-mix(in_srgb,var(--primary)_10%,var(--surface))] hover:bg-[color-mix(in_srgb,var(--primary)_16%,var(--surface))]',
        border: 'border-[color-mix(in_srgb,var(--primary)_28%,var(--border))]',
        accentVar: 'var(--primary)',
        dotClass: 'bg-primary',
        pillClass:
            'bg-[color-mix(in_srgb,var(--primary)_13%,transparent)] text-primary',
    },
    Low: {
        cardBg: 'bg-[color-mix(in_srgb,var(--text-secondary)_8%,var(--surface))] hover:bg-[color-mix(in_srgb,var(--text-secondary)_13%,var(--surface))]',
        border: 'border-(--border)',
        accentVar: 'var(--text-secondary)',
        dotClass: 'bg-[var(--text-secondary)]',
        pillClass: 'bg-(--surface-secondary) text-(--text-secondary)',
    },
};

export function hourLabel(h: number): string {
    const hh = Math.floor(h);
    const suffix = hh >= 12 ? 'PM' : 'AM';
    const display = hh % 12 === 0 ? 12 : hh % 12;
    return `${display} ${suffix}`;
}

export function formatClock(h: number): string {
    const hrs = Math.floor(h);
    const mins = Math.round((h - hrs) * 60);
    const hh = hrs > 12 ? hrs - 12 : hrs === 0 ? 12 : hrs;
    const suffix = hrs >= 12 ? 'p' : 'a';
    return mins > 0
        ? `${hh}:${String(mins).padStart(2, '0')}${suffix}`
        : `${hh}${suffix}`;
}

export function formatClockRange(startHour: number, endHour: number): string {
    return `${formatClock(startHour)} – ${formatClock(endHour)}`;
}

export function formatDayHeading(baseNow: number, dayOffset: number): {
    label: string;
    sublabel: string;
    isoDate: string;
} {
    const d = new Date(baseNow);
    d.setDate(d.getDate() + dayOffset);
    const isoDate = d.toISOString().slice(0, 10);

    const sublabel = d.toLocaleDateString([], {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
    });

    if (dayOffset === 0) return { label: 'Today', sublabel, isoDate };
    if (dayOffset === 1) return { label: 'Tomorrow', sublabel, isoDate };
    if (dayOffset === -1) return { label: 'Yesterday', sublabel, isoDate };
    return {
        label: d.toLocaleDateString([], { weekday: 'long' }),
        sublabel: d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }),
        isoDate,
    };
}

export function formatScheduledDateTime(isoDate: string, startHour: number): string {
    const hrs = Math.floor(startHour);
    const mins = Math.round((startHour - hrs) * 60);
    return `${isoDate}T${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:00`;
}

export function buildShiftTimeOptions(
    shiftStart: number,
    shiftEnd: number,
): { value: number; label: string }[] {
    const out: { value: number; label: string }[] = [];
    for (let h = shiftStart; h < shiftEnd; h += 0.5) {
        const hrs = Math.floor(h);
        const mins = Math.round((h - hrs) * 60);
        const hh = hrs % 12 === 0 ? 12 : hrs % 12;
        const suffix = hrs >= 12 ? 'PM' : 'AM';
        out.push({
            value: h,
            label: `${hh}:${String(mins).padStart(2, '0')} ${suffix}`,
        });
    }
    return out;
}

export function placeOfWorkOrder(order: WorkOrder): string | null {
    const city = order.site?.city?.trim();
    if (city) return city;
    const loc = order.location?.trim();
    if (!loc) return null;
    const parts = loc
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);
    return parts.length > 1 ? parts[parts.length - 1] : loc;
}
