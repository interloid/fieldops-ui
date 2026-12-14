'use client';

import type { LucideIcon } from 'lucide-react';
import { TrendingDown, TrendingUp, Minus } from 'lucide-react';

import { cn } from '@/lib/cn';
import { Card } from '../card';
import { Sparkline, type SparklineType } from '../sparkline';

export type StatCardTone =
    | 'primary'
    | 'info'
    | 'warning'
    | 'danger'
    | 'success';

const TONE_COLOR: Record<StatCardTone, string> = {
    primary: 'var(--primary)',
    info: 'var(--chart-open)',
    warning: 'var(--warning)',
    danger: 'var(--danger)',
    success: 'var(--success)',
};

export type StatCardProps = Readonly<{
    title: string;
    value: string;
    change?: string;
    icon?: LucideIcon;
    /** Accent colour for the card (left bar + icon), e.g. by status. */
    tone?: StatCardTone;
    /** Optional custom sparkline data series */
    chartData?: number[];
    /** Sparkline visual style: 'area' (gradient wave) or 'bar' (mini histogram bars). Default is 'area'. */
    chartType?: SparklineType;
    /** Whether to show the mini sparkline graph. Default is true. */
    showChart?: boolean;
    /** Label displayed above the sparkline, e.g. "Last 7 days" or "Activity" */
    chartLabel?: string;
    /** Optional custom ECharts configuration to fully customize the mini chart */
    echartsOption?: import('echarts-for-react').EChartsOption;
}>;

export function StatCard({
    title,
    value,
    change,
    icon: Icon,
    tone = 'primary',
    chartData,
    chartType = 'area',
    showChart = true,
    chartLabel = 'Recent Trend',
    echartsOption,
}: StatCardProps) {
    const isNegative = change?.trim().startsWith('-');
    const isNeutral = !change || change.trim().startsWith('0') || change.trim().startsWith('On');

    let TrendIcon = Minus;
    if (!isNeutral) {
        TrendIcon = isNegative ? TrendingDown : TrendingUp;
    }

    let badgeStyle = 'bg-(--surface-muted) text-(--text-secondary) border-(--border-subtle)';
    if (!isNeutral) {
        badgeStyle = isNegative
            ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
            : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
    }

    const trendDirection = isNegative ? 'down' : isNeutral ? 'neutral' : 'up';

    return (
        <Card
            hover
            style={{ ['--tone' as string]: TONE_COLOR[tone] }}
            className="group relative overflow-hidden p-5 transition-shadow duration-200 hover:border-(--border-primary) hover:shadow-[0_8px_16px_-4px_color-mix(in_srgb,var(--tone)_20%,transparent),0_24px_48px_-8px_color-mix(in_srgb,var(--tone)_38%,transparent)] flex flex-col justify-between"
        >
            {/* Left side accent gradient bar */}
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-linear-to-b from-(--tone) to-[color-mix(in_srgb,var(--tone)_45%,transparent)] opacity-70 transition-opacity duration-300 group-hover:opacity-100" />

            {/* Top row: Title, Value, Change pill & Icon */}
            <div className="flex items-start justify-between gap-3 pl-1">
                <div className="min-w-0 flex-1 space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-(--text-secondary) truncate">
                        {title}
                    </p>

                    <div className="flex flex-wrap items-baseline gap-2">
                        <h3 className="text-3xl font-extrabold tracking-tight text-(--text-primary)">
                            {value}
                        </h3>

                        {change && (
                            <span
                                className={cn(
                                    'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold transition-colors',
                                    badgeStyle,
                                )}
                            >
                                <TrendIcon size={11} />
                                <span>{change}</span>
                            </span>
                        )}
                    </div>
                </div>

                {Icon && (
                    <div
                        className="
                            flex h-11 w-11 shrink-0 items-center justify-center
                            rounded-2xl
                            bg-[color-mix(in_srgb,var(--tone)_12%,transparent)]
                            text-(--tone)
                            ring-1 ring-[color-mix(in_srgb,var(--tone)_25%,transparent)]
                            transition-colors duration-200
                        "
                    >
                        <Icon size={20} />
                    </div>
                )}
            </div>

            {/* Mini Sparkline Chart filling empty card space */}
            {showChart && (
                <div className="mt-3.5 pt-2.5 border-t border-(--border-subtle)/50 pl-1">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[10px] font-medium uppercase tracking-wider text-(--text-muted)">
                            {chartLabel}
                        </span>
                        <span className="text-[10px] font-semibold text-(--text-secondary)">
                            7d
                        </span>
                    </div>
                    <div className="h-9 w-full">
                        <Sparkline
                            data={chartData}
                            currentValue={value}
                            type={chartType}
                            color={TONE_COLOR[tone]}
                            trend={trendDirection}
                            label={title}
                            height={36}
                            echartsOption={echartsOption}
                        />
                    </div>
                </div>
            )}
        </Card>
    );
}
