'use client';

import { useId } from 'react';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

import { cn } from '@/lib/cn';

export type ViewToggleOption<T extends string> = {
  value: T;
  label: string;
  icon?: LucideIcon;
};

type Props<T extends string> = Readonly<{
  value: T;
  onChange: (value: T) => void;
  options: ViewToggleOption<T>[];
  className?: string;
}>;

/** Compact segmented control with liquid spring pill indicator. */
export function ViewToggle<T extends string>({
  value,
  onChange,
  options,
  className,
}: Props<T>) {
  const uid = useId();
  const layoutId = `view-toggle-pill-${uid}`;

  return (
    <div
      className={cn(
        'relative inline-flex items-center gap-1 rounded-full bg-(--surface-secondary)/70 p-1',
        className
      )}
      role="tablist"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        const Icon = opt.icon;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'relative inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors duration-200',
              active
                ? 'text-white'
                : 'text-(--text-secondary) hover:text-(--text-primary)'
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{
                  type: 'spring',
                  stiffness: 260,
                  damping: 26,
                  mass: 0.85,
                }}
                className="absolute inset-0 rounded-full bg-primary shadow-sm"
                aria-hidden
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {Icon && <Icon size={14} />}
              {opt.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
