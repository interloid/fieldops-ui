import { create } from 'zustand';

import {
    type Technician,
    type TechnicianStatus,
} from '@/features/technicians/data/technicians';
import {
    techniciansService,
    type TechnicianInput,
} from '@/services/technicians.service';

export type { TechnicianInput };

type TechniciansState = {
    items: Technician[];
    loading: boolean;
    error?: string;
    hydrated: boolean;
    fetch: () => Promise<void>;
    add: (input: TechnicianInput) => Promise<void>;
    update: (id: string, input: TechnicianInput) => Promise<void>;
    updateStatus: (id: string, status: TechnicianStatus) => Promise<void>;
    remove: (id: string) => Promise<void>;
};

export const useTechniciansStore = create<TechniciansState>()((set) => ({
    items: [],
    loading: false,
    hydrated: false,
    fetch: async () => {
        set({ loading: true, error: undefined });
        try {
            const items = await techniciansService.list();
            set({ items, loading: false, hydrated: true });
        } catch (e) {
            set({ loading: false, error: (e as Error).message });
        }
    },
    add: async (input) => {
        const created = await techniciansService.create(input);
        set((state) => ({ items: [created, ...state.items] }));
    },
    update: async (id, input) => {
        const updated = await techniciansService.update(id, input);
        set((state) => ({
            items: state.items.map((t) => (t.id === id ? updated : t)),
        }));
    },
    updateStatus: async (id, status) => {
        set((state) => ({
            items: state.items.map((t) => (t.id === id ? { ...t, status } : t)),
        }));
        try {
            const updated = await techniciansService.updateStatus(id, status);
            set((state) => ({
                items: state.items.map((t) => (t.id === id ? updated : t)),
            }));
        } catch (e) {
            await techniciansService.list().then((items) => set({ items })).catch(() => {});
            throw e;
        }
    },
    remove: async (id) => {
        await techniciansService.remove(id);
        set((state) => ({ items: state.items.filter((t) => t.id !== id) }));
    },
}));
