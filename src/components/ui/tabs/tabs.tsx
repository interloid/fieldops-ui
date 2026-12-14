'use client';

import {
  createContext,
  useContext,
  useId,
  useState,
  type ReactNode,
} from 'react';
import { motion } from 'framer-motion';

import { cn } from '@/lib/cn';

type TabsContextValue = {
  value: string;
  setValue: (value: string) => void;
  layoutId: string;
};

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabs() {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error('Tabs components must be used within <Tabs>');
  return ctx;
}

export function Tabs({
  defaultValue,
  value: controlledValue,
  onValueChange,
  children,
  className,
}: {
  defaultValue: string;
  /** Pass with `onValueChange` to drive the active tab from the parent. */
  value?: string;
  onValueChange?: (value: string) => void;
  children: ReactNode;
  className?: string;
}) {
  const uid = useId();
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : uncontrolledValue;

  const setValue = (next: string) => {
    if (!isControlled) setUncontrolledValue(next);
    onValueChange?.(next);
  };

  return (
    <TabsContext.Provider
      value={{ value, setValue, layoutId: `tabs-liquid-pill-${uid}` }}
    >
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabsList({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        'relative inline-flex flex-wrap gap-1 rounded-full bg-(--surface-secondary)/70 p-1 backdrop-blur-xs',
        className
      )}
    >
      {children}
    </div>
  );
}

export function TabsTrigger({
  value,
  children,
  className,
}: {
  value: string;
  children: ReactNode;
  className?: string;
}) {
  const { value: active, setValue, layoutId } = useTabs();
  const isActive = active === value;
  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={() => setValue(value)}
      className={cn(
        'relative cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-200',
        isActive
          ? 'text-white'
          : 'text-(--text-secondary) hover:text-(--text-primary)',
        className
      )}
    >
      {isActive && (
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
      <span className="relative z-10">{children}</span>
    </button>
  );
}

export function TabsContent({
  value,
  children,
  className,
}: {
  value: string;
  children: ReactNode;
  className?: string;
}) {
  const { value: active } = useTabs();
  if (active !== value) return null;
  return (
    <motion.div
      key={value}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
