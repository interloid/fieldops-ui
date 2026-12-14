'use client';

import { useMemo } from 'react';
import ReactEcharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts-for-react';

import { cn } from '@/lib/cn';
import { useMounted } from '@/hooks/use-mounted';

export type SparklineType = 'area' | 'line' | 'bar' | 'pie';

export type SparklineProps = Readonly<{
    data?: number[];
    currentValue?: number | string;
    type?: SparklineType;
    color?: string;
    height?: number | string;
    className?: string;
    trend?: 'up' | 'down' | 'neutral';
    label?: string;
    labels?: string[];
    showTooltip?: boolean;
    /** Full custom ECharts options to override or extend the sparkline configuration */
    echartsOption?: EChartsOption;
}>;

const COLOR_FALLBACKS: Record<string, string> = {
    '--primary': '#009797',
    '--chart-open': '#3b82f6',
    '--chart-progress': '#f59e0b',
    '--chart-completed': '#22c55e',
    '--chart-overdue': '#ef4444',
    '--chart-critical': '#a855f7',
    '--warning': '#f59e0b',
    '--danger': '#ef4444',
    '--success': '#22c55e',
    '--info': '#3b82f6',
};

/**
 * Resolves CSS variables (e.g. 'var(--primary)') to computed hex/rgb colors.
 */
export function resolveCssColor(color?: string): string {
    if (!color) return '#009797';
    const trimmed = color.trim();
    if (trimmed.startsWith('var(')) {
        const inner = trimmed.slice(4, -1).trim();
        const parts = inner.split(',').map((p) => p.trim());
        const varName = parts[0];
        const inlineFallback = parts[1];

        if (typeof window !== 'undefined') {
            const val = getComputedStyle(document.documentElement)
                .getPropertyValue(varName)
                .trim();
            if (val) return val;
        }
        if (COLOR_FALLBACKS[varName]) return COLOR_FALLBACKS[varName];
        if (inlineFallback) return inlineFallback;
        return '#009797';
    }
    return trimmed;
}

/**
 * Converts a hex, rgb, or hsl color to an rgba string with custom alpha.
 */
export function colorToRgba(color: string, alpha = 1): string {
    if (!color) return `rgba(0, 151, 151, ${alpha})`;
    const resolved = resolveCssColor(color);
    const trimmed = resolved.trim();

    // Hex formats (#rgb, #rgba, #rrggbb, #rrggbbaa)
    if (trimmed.startsWith('#')) {
        let hex = trimmed.slice(1);
        if (hex.length === 3 || hex.length === 4) {
            hex = hex.split('').map((c) => c + c).join('');
        }
        const r = parseInt(hex.substring(0, 2), 16) || 0;
        const g = parseInt(hex.substring(2, 4), 16) || 0;
        const b = parseInt(hex.substring(4, 6), 16) || 0;
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    // rgb or rgba formats
    const rgbMatch = trimmed.match(/^rgba?\s*\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i);
    if (rgbMatch) {
        return `rgba(${rgbMatch[1]}, ${rgbMatch[2]}, ${rgbMatch[3]}, ${alpha})`;
    }

    // hsl or hsla formats
    const hslMatch = trimmed.match(/^hsla?\s*\(\s*(\d+)[,\s]+([\d.]+)%?[,\s]+([\d.]+)%?/i);
    if (hslMatch) {
        const h = parseInt(hslMatch[1], 10);
        const s = parseFloat(hslMatch[2]) / 100;
        const l = parseFloat(hslMatch[3]) / 100;
        const k = (n: number) => (n + h / 30) % 12;
        const a = s * Math.min(l, 1 - l);
        const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
        const r = Math.round(255 * f(0));
        const g = Math.round(255 * f(8));
        const b = Math.round(255 * f(4));
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    return trimmed;
}

/**
 * Parses formatted numeric strings (e.g. "$14,500", "85%", "12 / 48", "0") into numbers.
 */
export function parseNumericValue(val?: number | string | null): number | null {
    if (val === undefined || val === null) return null;
    if (typeof val === 'number') return isNaN(val) ? null : val;
    const str = String(val).trim();
    if (str === '—' || str === '-' || str === '') return null;

    // Take leading metric before slashes or spaces
    const primary = str.split('/')[0].trim();
    const cleaned = primary.replace(/[^0-9.-]/g, '');
    if (!cleaned) return null;
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? null : parsed;
}

/**
 * Generates dynamic sparkline points scaled directly to the metric value.
 */
export function generateDynamicSparkline(
    seed: string,
    currentValue?: number | string | null,
    trend: 'up' | 'down' | 'neutral' = 'up',
    count = 8,
): number[] {
    const num = parseNumericValue(currentValue);

    // If the metric is explicitly 0, render a flat baseline
    if (num === 0) {
        return new Array(count).fill(0);
    }

    const target = num !== null ? Math.abs(num) : 50;

    let hash = 0;
    const seedKey = `${seed}_${num !== null ? num : 'default'}`;
    for (let i = 0; i < seedKey.length; i++) {
        hash = (hash << 5) - hash + seedKey.charCodeAt(i);
        hash |= 0;
    }

    const pseudoRandom = (step: number) => {
        const x = Math.sin(Math.abs(hash) + step * 7919) * 10000;
        return x - Math.floor(x);
    };

    const points: number[] = [];
    const noiseScale = Math.max(0.5, target * 0.12);

    for (let i = 0; i < count - 1; i++) {
        const progress = i / (count - 1);
        let baseline: number;

        if (trend === 'up') {
            const startRatio = 0.55 + ((Math.abs(hash) % 20) / 100);
            baseline = target * (startRatio + (1 - startRatio) * progress);
        } else if (trend === 'down') {
            const startRatio = 1.35 + ((Math.abs(hash) % 25) / 100);
            baseline = target * (startRatio - (startRatio - 1) * progress);
        } else {
            baseline = target;
        }

        const noise = (pseudoRandom(i) - 0.5) * 2 * noiseScale;
        const val = Math.max(0, baseline + noise);
        points.push(Math.round(val * 100) / 100);
    }

    // Anchor the last point exactly to current metric value
    points.push(target);

    return points;
}

/**
 * Backward compatibility wrapper for generateDeterministicSparkline
 */
export function generateDeterministicSparkline(
    seed: string,
    trend: 'up' | 'down' | 'neutral' = 'up',
    count = 8,
    currentValue?: number | string | null,
): number[] {
    return generateDynamicSparkline(seed, currentValue, trend, count);
}

/**
 * Computes 7-day trend series from a list of records with timestamps.
 */
export function compute7DayTrend<T>(
    items: T[],
    getDate: (item: T) => string | undefined | null,
    options?: {
        filterFn?: (item: T) => boolean;
        cumulative?: boolean;
    },
): number[] {
    const days = 7;
    const now = new Date();
    const dayBuckets: { start: number; end: number }[] = [];

    for (let i = days - 1; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        d.setHours(0, 0, 0, 0);
        const start = d.getTime();
        const end = start + 86400000;
        dayBuckets.push({ start, end });
    }

    if (options?.cumulative) {
        return dayBuckets.map((bucket) => {
            return items.filter((item) => {
                if (options.filterFn && !options.filterFn(item)) return false;
                const rawDate = getDate(item);
                if (!rawDate) return false;
                const time = new Date(rawDate).getTime();
                return !isNaN(time) && time < bucket.end;
            }).length;
        });
    }

    const counts = new Array(days).fill(0);
    for (const item of items) {
        if (options?.filterFn && !options.filterFn(item)) continue;
        const rawDate = getDate(item);
        if (!rawDate) continue;
        const time = new Date(rawDate).getTime();
        if (isNaN(time)) continue;

        for (let b = 0; b < days; b++) {
            if (time >= dayBuckets[b].start && time < dayBuckets[b].end) {
                counts[b]++;
                break;
            }
        }
    }

    return counts;
}

/**
 * Returns weekday abbreviations for the last 7 days ending today.
 */
export function getLast7DayNames(): string[] {
    const days: string[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        days.push(d.toLocaleDateString('en-US', { weekday: 'short' }));
    }
    return days;
}

/**
 * Generates default category labels for a given point count.
 */
export function getDefaultLabels(count: number): string[] {
    if (count === 7) return getLast7DayNames();
    const labels: string[] = [];
    for (let i = 1; i <= count; i++) {
        labels.push(`Day ${i}`);
    }
    return labels;
}

/**
 * ECharts-powered Sparkline & Mini Chart Component for KPI cards.
 * Provides vector-sharp SVG rendering, interactive hover tooltips,
 * reactive metric scaling, and full ECharts option customizability.
 */
export function Sparkline({
    data,
    currentValue,
    type = 'area',
    color = 'var(--primary)',
    height = 36,
    className,
    trend = 'up',
    label = 'Value',
    labels,
    showTooltip = true,
    echartsOption,
}: SparklineProps) {
    const mounted = useMounted();

    const rawData = useMemo(() => {
        if (data && data.length > 1) return data;
        return generateDynamicSparkline(label, currentValue, trend, 7);
    }, [data, currentValue, label, trend]);

    const resolvedColor = useMemo(() => resolveCssColor(color), [color]);

    const chartLabels = useMemo(() => {
        if (labels && labels.length === rawData.length) return labels;
        return getDefaultLabels(rawData.length);
    }, [labels, rawData.length]);

    const defaultOption = useMemo<EChartsOption>(() => {
        // Mini Donut / Pie chart variant
        if (type === 'pie') {
            const num =
                parseNumericValue(currentValue) ??
                (data && data.length > 0 ? data[data.length - 1] : 75);
            const bounded = Math.min(100, Math.max(0, num));
            const remaining = Math.max(0, 100 - bounded);

            return {
                animation: true,
                animationDuration: 400,
                tooltip: showTooltip
                    ? {
                          trigger: 'item',
                          confine: true,
                          backgroundColor: 'rgba(15, 23, 42, 0.92)',
                          borderColor: 'rgba(255, 255, 255, 0.15)',
                          borderWidth: 1,
                          borderRadius: 6,
                          padding: [3, 7],
                          textStyle: { color: '#f8fafc', fontSize: 11 },
                          formatter: `${label}: <strong>${bounded}%</strong>`,
                      }
                    : { show: false },
                series: [
                    {
                        type: 'pie',
                        radius: ['68%', '92%'],
                        center: ['50%', '50%'],
                        avoidLabelOverlap: false,
                        silent: !showTooltip,
                        label: { show: false },
                        emphasis: { scale: false },
                        data: [
                            {
                                value: bounded,
                                itemStyle: {
                                    color: resolvedColor,
                                    borderRadius: [3, 3, 3, 3],
                                },
                            },
                            {
                                value: remaining,
                                itemStyle: {
                                    color: colorToRgba(resolvedColor, 0.12),
                                },
                            },
                        ],
                    },
                ],
            };
        }

        const isAllZero = rawData.every((v) => v === 0);

        // Bar chart variant
        if (type === 'bar') {
            return {
                animation: true,
                animationDuration: 400,
                grid: {
                    left: 0,
                    right: 0,
                    top: 2,
                    bottom: 2,
                },
                tooltip: showTooltip
                    ? {
                          trigger: 'axis',
                          confine: true,
                          backgroundColor: 'rgba(15, 23, 42, 0.92)',
                          borderColor: 'rgba(255, 255, 255, 0.15)',
                          borderWidth: 1,
                          borderRadius: 6,
                          padding: [3, 7],
                          textStyle: { color: '#f8fafc', fontSize: 11 },
                          formatter: (params: any) => {
                              const item = Array.isArray(params) ? params[0] : params;
                              if (!item) return '';
                              const name = item.name ? `${item.name}: ` : '';
                              return `<div style="display:flex;align-items:center;gap:6px;line-height:1.2;">
                                  <span style="display:inline-block;width:6px;height:6px;border-radius:2px;background:${resolvedColor}"></span>
                                  <span style="color:#94a3b8;font-size:10px;">${name}</span>
                                  <span style="font-weight:700;color:#fff;font-size:11px;">${item.value}</span>
                              </div>`;
                          },
                          axisPointer: {
                              type: 'shadow',
                              shadowStyle: { color: 'rgba(255, 255, 255, 0.05)' },
                          },
                      }
                    : { show: false },
                xAxis: {
                    type: 'category',
                    show: false,
                    data: chartLabels,
                    boundaryGap: true,
                },
                yAxis: {
                    type: 'value',
                    show: false,
                    min: isAllZero ? 0 : undefined,
                    max: isAllZero ? 10 : undefined,
                },
                series: [
                    {
                        type: 'bar',
                        data: rawData.map((val, idx) => {
                            const isLast = idx === rawData.length - 1;
                            return {
                                value: val,
                                itemStyle: {
                                    color: resolvedColor,
                                    opacity: isAllZero
                                        ? 0.2
                                        : isLast
                                          ? 0.95
                                          : 0.35 + (idx / rawData.length) * 0.45,
                                    borderRadius: [3, 3, 0, 0],
                                },
                            };
                        }),
                        barWidth: '60%',
                    },
                ],
            };
        }

        // Area & Line chart variant
        return {
            animation: true,
            animationDuration: 400,
            grid: {
                left: 0,
                right: 0,
                top: 4,
                bottom: 2,
            },
            tooltip: showTooltip
                ? {
                      trigger: 'axis',
                      confine: true,
                      backgroundColor: 'rgba(15, 23, 42, 0.92)',
                      borderColor: 'rgba(255, 255, 255, 0.15)',
                      borderWidth: 1,
                      borderRadius: 6,
                      padding: [3, 7],
                      textStyle: { color: '#f8fafc', fontSize: 11 },
                      formatter: (params: any) => {
                          const item = Array.isArray(params) ? params[0] : params;
                          if (!item) return '';
                          const name = item.name ? `${item.name}: ` : '';
                          return `<div style="display:flex;align-items:center;gap:6px;line-height:1.2;">
                              <span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:${resolvedColor}"></span>
                              <span style="color:#94a3b8;font-size:10px;">${name}</span>
                              <span style="font-weight:700;color:#fff;font-size:11px;">${item.value}</span>
                          </div>`;
                      },
                      axisPointer: {
                          type: 'line',
                          lineStyle: {
                              color: resolvedColor,
                              width: 1,
                              type: 'dashed',
                              opacity: 0.5,
                          },
                      },
                  }
                : { show: false },
            xAxis: {
                type: 'category',
                show: false,
                data: chartLabels,
                boundaryGap: false,
            },
            yAxis: {
                type: 'value',
                show: false,
                min: isAllZero
                    ? 0
                    : (val: { min: number; max: number }) =>
                          Math.floor(Math.max(0, val.min - (val.max - val.min) * 0.1)),
                max: isAllZero ? 10 : undefined,
            },
            series: [
                {
                    type: 'line',
                    data: rawData.map((val, idx) => {
                        const isLast = idx === rawData.length - 1;
                        return {
                            value: val,
                            symbol: !isAllZero && isLast ? 'circle' : 'none',
                            symbolSize: 6,
                            itemStyle: {
                                color: resolvedColor,
                            },
                        };
                    }),
                    smooth: true,
                    showSymbol: false,
                    lineStyle: {
                        color: resolvedColor,
                        width: 2,
                        type: isAllZero ? 'dashed' : 'solid',
                        opacity: isAllZero ? 0.35 : 1,
                    },
                    areaStyle:
                        type === 'area'
                            ? {
                                  color: {
                                      type: 'linear',
                                      x: 0,
                                      y: 0,
                                      x2: 0,
                                      y2: 1,
                                      colorStops: [
                                          {
                                              offset: 0,
                                              color: colorToRgba(resolvedColor, isAllZero ? 0.08 : 0.28),
                                          },
                                          {
                                              offset: 1,
                                              color: colorToRgba(resolvedColor, 0),
                                          },
                                      ],
                                  },
                              }
                            : undefined,
                },
            ],
        };
    }, [type, rawData, chartLabels, resolvedColor, showTooltip, label, currentValue, data]);

    const finalOption = useMemo<EChartsOption>(() => {
        if (echartsOption) {
            return {
                ...defaultOption,
                ...echartsOption,
            };
        }
        return defaultOption;
    }, [defaultOption, echartsOption]);

    if (!mounted) {
        return (
            <div
                className={cn('w-full', className)}
                style={{ height }}
                aria-hidden="true"
            />
        );
    }

    return (
        <div
            className={cn('relative w-full overflow-hidden', className)}
            style={{ height }}
            aria-hidden="true"
        >
            <ReactEcharts
                option={finalOption}
                opts={{ renderer: 'svg' }}
                style={{ width: '100%', height: '100%' }}
                notMerge={true}
                lazyUpdate={true}
            />
        </div>
    );
}

export const EChartsSparkline = Sparkline;
