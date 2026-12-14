import { create } from 'zustand';

import {
    availableCasesService,
    type AvailableCase,
} from '@/services/available-cases.service';

type AvailableCasesState = {
    items: AvailableCase[];
    assigned: AvailableCase[];
    loading: boolean;
    hydrated: boolean;
    error?: string;
    /** Case ids the current operator has opted in to this session. */
    interested: string[];
    fetch: () => Promise<void>;
    expressInterest: (id: string) => Promise<void>;
};

export const useAvailableCasesStore = create<AvailableCasesState>()((set) => ({
    items: [],
    assigned: [],
    loading: false,
    hydrated: false,
    interested: [],
    fetch: async () => {
        set({ loading: true, error: undefined });
        try {
            const [items, assigned] = await Promise.all([
                availableCasesService.list(),
                availableCasesService.listAssigned(),
            ]);
            set({ items, assigned, loading: false, hydrated: true });
        } catch (e) {
            set({ loading: false, error: (e as Error).message });
        }
    },
    expressInterest: async (id) => {
        await availableCasesService.expressInterest(id);
        set((state) => ({
            interested: state.interested.includes(id)
                ? state.interested
                : [...state.interested, id],
        }));
    },
}));
