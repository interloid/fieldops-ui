'use client';

import { useEffect } from 'react';

import { useThemeStore } from '@/store/theme-store';

export function ThemeProvider({ children }: Readonly<{ children: React.ReactNode }>) {
    const theme = useThemeStore((state) => state.theme);

    useEffect(() => {
        const root = document.documentElement;
        root.classList.toggle('dark', theme === 'dark');
        // Enable color transitions only after first paint to avoid flash.
        const id = requestAnimationFrame(() =>
            root.classList.add('theme-ready'),
        );
        return () => cancelAnimationFrame(id);
    }, [theme]);

    return <>{children}</>;
}
