'use client';

import { Menu } from 'lucide-react';

import { useUiStore } from '@/store/ui-store';
import { Breadcrumbs } from '../breadcrumbs';

import { NotificationButton } from './notification-button';
import { ProfileMenu } from './profile-menu';
import { SearchBar } from './search-bar';
import { ThemeToggle } from './theme-toggle';

export function AppHeader() {
    const toggleMobileSidebar = useUiStore((s) => s.toggleMobileSidebar);

    return (
        <header
            className="
                relative z-20 flex h-14 shrink-0 items-center justify-between gap-2.5
                border-b border-(--border) bg-surface shadow-sm
                px-3.5 sm:h-16 sm:gap-4 sm:px-6
            "
        >
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
                {/* Mobile Menu Hamburger Button */}
                <button
                    type="button"
                    onClick={toggleMobileSidebar}
                    aria-label="Open navigation menu"
                    className="
                        flex h-9 w-9 shrink-0 items-center justify-center rounded-xl
                        border border-(--border-subtle) bg-(--surface-secondary)
                        text-(--text-secondary) transition-colors
                        hover:bg-(--surface-hover) hover:text-(--text-primary)
                        focus:outline-none focus:ring-2 focus:ring-primary
                        lg:hidden
                    "
                >
                    <Menu size={19} />
                </button>

                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                    <img
                        src="/Fieldops_logo_sm.webp"
                        alt="FieldOps"
                        className="h-7 w-7 shrink-0 rounded-lg bg-primary/10 object-contain p-0.5 lg:hidden"
                    />
                    <Breadcrumbs />
                </div>
            </div>

            <div className="flex flex-1 items-center justify-end gap-1.5 sm:gap-3">
                <SearchBar />
                <ThemeToggle />
                <NotificationButton />
                <div className="mx-0.5 hidden h-6 w-px bg-(--border) sm:block" />
                <ProfileMenu />
            </div>
        </header>
    );
}
