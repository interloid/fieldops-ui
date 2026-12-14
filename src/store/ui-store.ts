import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type UiState = {
    sidebarCollapsed: boolean;
    toggleSidebar: () => void;
    setSidebarCollapsed: (collapsed: boolean) => void;
    mobileSidebarOpen: boolean;
    setMobileSidebarOpen: (open: boolean) => void;
    toggleMobileSidebar: () => void;
    closeMobileSidebar: () => void;
};

export const useUiStore = create<UiState>()(
    persist(
        (set) => ({
            sidebarCollapsed: false,
            toggleSidebar: () =>
                set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
            setSidebarCollapsed: (collapsed) =>
                set({ sidebarCollapsed: collapsed }),
            mobileSidebarOpen: false,
            setMobileSidebarOpen: (open) => set({ mobileSidebarOpen: open }),
            toggleMobileSidebar: () =>
                set((state) => ({ mobileSidebarOpen: !state.mobileSidebarOpen })),
            closeMobileSidebar: () => set({ mobileSidebarOpen: false }),
        }),
        {
            name: 'fieldops-ui',
            partialize: (state) => ({ sidebarCollapsed: state.sidebarCollapsed }),
        },
    ),
);
