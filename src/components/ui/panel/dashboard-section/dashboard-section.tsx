'use client';

import { Card } from '@/components/ui/card';
import { cn } from '@/lib/cn';

import type { DashboardSectionProps } from './dashboard-section.types';

export function DashboardSection({
  title,
  subtitle,
  actions,
  children,
  className,
  hover = true,
}: DashboardSectionProps) {
  return (
    <Card
      hover={hover}
      className={cn('flex h-full flex-col p-4 sm:p-5', className)}
    >
      <header className="mb-2.5 flex shrink-0 items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold text-[var(--foreground)]">
            {title}
          </h2>

          {subtitle && (
            <p className="mt-1 truncate text-sm text-[var(--muted-foreground)]">
              {subtitle}
            </p>
          )}
        </div>

        {actions && (
          <div className="flex shrink-0 items-center gap-2">{actions}</div>
        )}
      </header>

      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </Card>
  );
}
