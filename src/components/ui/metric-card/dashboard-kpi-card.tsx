'use client';

import type { LucideIcon } from 'lucide-react';
import { TrendingDown, TrendingUp, Minus } from 'lucide-react';

import { Card } from '@/components/ui/card';
import { cn } from '@/lib/cn';
import { Sparkline, type SparklineType } from '@/components/ui/sparkline';

export type DashboardKpiCardProps = Readonly<{
    title: string;
    value: string | number;
    icon: LucideIcon;

    trend?: string;
    trendDirection?: 'up' | 'down' | 'neutral';

    subtitle?: string;

    variant?: 'default' | 'success' | 'warning' | 'danger';

    loading?: boolean;

    onClick?: () => void;

    chartData?: number[];
    chartType?: SparklineType;
    showChart?: boolean;
    chartLabel?: string;
    /** Optional custom ECharts configuration to fully customize the mini chart */
    echartsOption?: import('echarts-for-react').EChartsOption;
}>;

const variantStyles = {
    default: {
        accent: 'from-[var(--primary)] to-cyan-400',
        iconBg: 'bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary ring-1 ring-[color-mix(in_srgb,var(--primary)_25%,transparent)]',
        glow: 'hover:shadow-[0_8px_16px_-4px_rgba(0,151,151,0.2),0_24px_48px_-8px_rgba(0,151,151,0.38)]',
        chartColor: 'var(--primary)',
    },
    success: {
        accent: 'from-emerald-500 to-teal-400',
        iconBg: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 ring-1 ring-emerald-500/25',
        glow: 'hover:shadow-[0_8px_16px_-4px_rgba(16,185,129,0.2),0_24px_48px_-8px_rgba(16,185,129,0.38)]',
        chartColor: '#10b981',
    },
    warning: {
        accent: 'from-amber-500 to-orange-400',
        iconBg: 'bg-amber-500/12 text-amber-600 dark:text-amber-400 ring-1 ring-amber-500/25',
        glow: 'hover:shadow-[0_8px_16px_-4px_rgba(245,158,11,0.2),0_24px_48px_-8px_rgba(245,158,11,0.38)]',
        chartColor: '#f59e0b',
    },
    danger: {
        accent: 'from-rose-500 to-red-500',
        iconBg: 'bg-rose-500/12 text-rose-600 dark:text-rose-400 ring-1 ring-rose-500/25',
        glow: 'hover:shadow-[0_8px_16px_-4px_rgba(244,63,94,0.2),0_24px_48px_-8px_rgba(244,63,94,0.38)]',
        chartColor: '#f43f5e',
    },
} as const;

export function DashboardKpiCard({
    title,
    value,
    icon: Icon,
    trend,
    trendDirection = 'neutral',
    subtitle,
    variant = 'default',
    loading = false,
    onClick,
    chartData,
    chartType = 'area',
    showChart = true,
    chartLabel = 'Recent Activity',
    echartsOption,
}: DashboardKpiCardProps) {
    const styles = variantStyles[variant];

    let TrendIcon = Minus;
    if (trendDirection === 'up') {
        TrendIcon = TrendingUp;
    } else if (trendDirection === 'down') {
        TrendIcon = TrendingDown;
    }

    let trendBadgeStyle = 'bg-(--surface-muted) text-(--text-secondary) border-(--border-subtle)';
    if (trendDirection === 'up') {
        trendBadgeStyle = 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
    } else if (trendDirection === 'down') {
        trendBadgeStyle = 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20';
    }

    return (
        <Card
            hover
            onClick={onClick}
            className={cn(
                'group relative overflow-hidden p-5 transition-shadow duration-200 flex flex-col justify-between',
                'hover:border-[var(--border-primary)]',
                styles.glow,
                onClick && 'cursor-pointer',
            )}
        >
            {/* Left side accent gradient line */}
            <div
                className={cn(
                    'absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b transition-opacity duration-300 opacity-80 group-hover:opacity-100',
                    styles.accent,
                )}
            />

            {/* Top row: Title, Value & Icon */}
            <div className="flex items-start justify-between gap-3 pl-1">
                <div className="min-w-0 flex-1 space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-(--text-secondary) truncate">
                        {title}
                    </p>

                    {loading ? (
                        <div className="h-9 w-24 animate-pulse rounded-lg bg-(--surface-muted)" />
                    ) : (
                        <h3 className="text-3xl font-extrabold tracking-tight text-(--text-primary)">
                            {value}
                        </h3>
                    )}

                    {(trend || subtitle) && (
                        <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
                            {trend && (
                                <span
                                    className={cn(
                                        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-semibold transition-colors',
                                        trendBadgeStyle,
                                    )}
                                >
                                    <TrendIcon size={12} />
                                    <span>{trend}</span>
                                </span>
                            )}

                            {subtitle && (
                                <span className="text-(--text-secondary) font-medium">
                                    {subtitle}
                                </span>
                            )}
                        </div>
                    )}
                </div>

                <div
                    className={cn(
                        'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-colors duration-200',
                        styles.iconBg,
                    )}
                >
                    <Icon size={20} />
                </div>
            </div>

            {/* Mini Sparkline Chart filling empty card space */}
            {showChart && !loading && (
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
                            color={styles.chartColor}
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
