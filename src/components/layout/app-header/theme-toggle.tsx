'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';

import { switchThemeWithTransition } from '@/lib/theme-transition';
import { useThemeStore } from '@/store/theme-store';

export function ThemeToggle() {
  const theme = useThemeStore((s) => s.theme);
  const isDark = theme === 'dark';

  return (
    <button
      onClick={(e) => switchThemeWithTransition(isDark ? 'light' : 'dark', e)}
      aria-label="Toggle theme"
      className="
                relative flex h-10 w-10 items-center justify-center
                rounded-xl
                text-(--text-secondary)
                transition-colors duration-200
                hover:text-primary
                hover:bg-[color-mix(in_srgb,var(--primary)_8%,transparent)]
            "
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ y: -8, opacity: 0, rotate: -90 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          exit={{ y: 8, opacity: 0, rotate: 90 }}
          transition={{ duration: 0.32, ease: [0.25, 1, 0.5, 1] }}
          className="absolute"
        >
          {isDark ? <Moon size={18} /> : <Sun size={18} />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
