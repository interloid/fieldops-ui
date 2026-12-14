'use client';

import type { TooltipComponentOption } from 'echarts';

import { useThemeStore, type Theme } from '@/store/theme-store';

export type ChartTheme = {
  mode: Theme;
  textPrimary: string;
  text: string;
  textSecondary: string;
  border: string;
  surface: string;
  surfaceSecondary: string;
  primary: string;
  primaryLight: string;
  success: string;
  warning: string;
  danger: string;
  info: string;
  seriesPalette: string[];
};

const LIGHT_FALLBACK: ChartTheme = {
  mode: 'light',
  textPrimary: '#0f172a',
  text: '#64748b',
  textSecondary: '#94a3b8',
  border: 'rgba(15, 23, 42, 0.08)',
  surface: '#ffffff',
  surfaceSecondary: '#f1f3f5',
  primary: '#138581',
  primaryLight: '#139c9c',
  success: '#22c55e',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#3b82f6',
  seriesPalette: [
    '#3b82f6',
    '#ef4444',
    '#22c55e',
    '#006f9c',
    '#f59e0b',
    '#64748b', // Slate
  ],
};

const DARK_FALLBACK: ChartTheme = {
  mode: 'dark',
  textPrimary: '#ecedee',
  text: '#9ba1a6',
  textSecondary: '#687076',
  border: 'rgba(255, 255, 255, 0.08)',
  surface: '#1e2022',
  surfaceSecondary: '#26292b',
  primary: '#138581',
  primaryLight: '#14b8b8',
  success: '#34d399',
  warning: '#fbbf24',
  danger: '#f87171',
  info: '#38bdf8',
  seriesPalette: [
    '#14b8b8', // Cyan-teal (dark)
    '#f472b6', // Magenta-rose (dark)
    '#a3e635', // Lime-green (dark)
    '#a78bfa', // Violet (dark)
    '#fbbf24', // Amber-orange (dark)
    '#9ba1a6', // Slate (dark)
  ],
};

/** Converts hex color like `#138581` to `rgba(r, g, b, alpha)` cleanly. */
export function withAlpha(hexOrColor: string, alpha: number): string {
  const clean = hexOrColor.trim();
  if (!clean.startsWith('#')) return clean;
  let hex = clean.slice(1);
  if (hex.length === 3) {
    hex = hex
      .split('')
      .map((c) => c + c)
      .join('');
  }
  if (hex.length !== 6) return clean;
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getChartTheme(explicitMode?: Theme): ChartTheme {
  const isDarkMode =
    explicitMode === 'dark' ||
    (typeof document !== 'undefined' &&
      document.documentElement.classList.contains('dark'));
  const fallback = isDarkMode ? DARK_FALLBACK : LIGHT_FALLBACK;

  if (typeof window === 'undefined') {
    return fallback;
  }

  const css = getComputedStyle(document.documentElement);
  const val = (name: string, fb: string) =>
    css.getPropertyValue(name).trim() || fb;

  const primary = val('--primary', fallback.primary);
  const primaryLight = val('--primary-light', fallback.primaryLight);
  const info = val('--info', fallback.info);
  const success = val('--success', fallback.success);
  const warning = val('--warning', fallback.warning);
  const text = val('--text-secondary', fallback.text);

  return {
    mode: isDarkMode ? 'dark' : 'light',
    textPrimary: val('--text-primary', fallback.textPrimary),
    text,
    textSecondary: val('--text-muted', fallback.textSecondary),
    border: val('--border-subtle', fallback.border),
    surface: val('--surface', fallback.surface),
    surfaceSecondary: val('--surface-secondary', fallback.surfaceSecondary),
    primary,
    primaryLight,
    success,
    warning,
    danger: val('--danger', fallback.danger),
    info,
    seriesPalette: fallback.seriesPalette,
  };
}

/** Reactive hook that re-reads CSS theme tokens immediately when Light/Dark theme toggles. */
export function useChartTheme(): ChartTheme {
  const mode = useThemeStore((s) => s.theme);
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', mode === 'dark');
  }
  return getChartTheme(mode);
}

/** Standardized theme-synchronized ECharts tooltip config. */
export function chartTooltip(
  theme: ChartTheme,
  extra?: TooltipComponentOption
): TooltipComponentOption {
  return {
    backgroundColor: theme.surface,
    borderColor: theme.border,
    borderWidth: 1,
    padding: [8, 12],
    textStyle: {
      color: theme.textPrimary,
      fontSize: 12,
    },
    ...extra,
  };
}
