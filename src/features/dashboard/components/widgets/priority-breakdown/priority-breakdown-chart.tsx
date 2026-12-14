'use client';

import { useMemo } from 'react';

import { useMounted } from '@/hooks/use-mounted';
import { useChartTheme } from '@/components/charts';
import { PriorityChartData, PriorityName } from './priority-breakdown-types';

type Props = Readonly<{
  data: PriorityChartData[];
}>;

/** Horizontal proportional progress bars for work-order priority distribution. */
export function PriorityBreakdownChart({ data }: Props) {
  const mounted = useMounted();
  const theme = useChartTheme();
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const hasData = total > 0;

  const PRIORITY_COLORS: Record<PriorityName, string> = useMemo(
    () => ({
      Low: theme.success,
      Medium: theme.info,
      High: theme.warning,
      Critical: theme.danger,
    }),
    [theme]
  );

  const ordered = useMemo(() => {
    const order: PriorityName[] = ['Critical', 'High', 'Medium', 'Low'];
    return [...data].sort(
      (a, b) =>
        order.indexOf(a.name as PriorityName) -
        order.indexOf(b.name as PriorityName)
    );
  }, [data]);

  return (
    <div className="flex min-h-0 flex-1 flex-col justify-center">
      {mounted && hasData ? (
        <div className="space-y-3.5">
          {ordered.map((item) => {
            const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
            const color =
              PRIORITY_COLORS[item.name as PriorityName] ?? theme.primary;
            return (
              <div key={item.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    <span className="font-medium text-(--text-primary)">
                      {item.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 tabular-nums">
                    <span className="font-semibold text-(--text-primary)">
                      {item.value}
                    </span>
                    <span className="w-9 text-right text-(--text-muted)">
                      {pct}%
                    </span>
                  </div>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-(--surface-secondary)">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex h-full items-center justify-center text-sm text-(--text-secondary)">
          No work orders match these filters.
        </div>
      )}
    </div>
  );
}
