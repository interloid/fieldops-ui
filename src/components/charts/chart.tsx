'use client';

import { useEffect, useRef } from 'react';
import ReactEcharts, { type EChartsReactProps } from 'echarts-for-react';
import type { EChartsOption } from 'echarts-for-react';

import { cn } from '@/lib/cn';

type Props = Readonly<{
    option: EChartsOption;
    height?: number | string;
    className?: string;
    style?: React.CSSProperties;
    opts?: EChartsReactProps['opts'];
    notMerge?: boolean;
    lazyUpdate?: boolean;
}>;

export function Chart({
    option,
    height = 320,
    className,
    style,
    opts,
    notMerge = true,
    lazyUpdate,
}: Props) {
    const containerRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<ReactEcharts>(null);

    useEffect(() => {
        const el = containerRef.current;
        if (!el || typeof ResizeObserver === 'undefined') return;

        let frame = 0;
        const observer = new ResizeObserver(() => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                const instance = chartRef.current?.getEchartsInstance();
                if (instance && !instance.isDisposed()) {
                    instance.resize();
                }
            });
        });

        observer.observe(el);
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
        };
    }, []);

    return (
        <div
            ref={containerRef}
            className={cn('w-full min-h-0', height === '100%' && 'h-full', className)}
            style={{ height, ...style }}
        >
            <ReactEcharts
                ref={chartRef}
                option={option}
                opts={opts}
                notMerge={notMerge}
                lazyUpdate={lazyUpdate}
                style={{
                    width: '100%',
                    height: '100%',
                }}
            />
        </div>
    );
}
