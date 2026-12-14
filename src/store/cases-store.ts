import { create } from 'zustand';

import {
    type CaseFormInput,
    type CaseStatus,
    type ServiceCase,
} from '@/features/cases/data/cases';
import { casesService } from '@/services/cases.service';

export type { CaseFormInput };

type CasesState = {
    items: ServiceCase[];
    loading: boolean;
    error?: string;
    hydrated: boolean;
    fetch: () => Promise<void>;
    add: (customerName: string, input: CaseFormInput) => Promise<void>;
    update: (id: string, input: Partial<CaseFormInput>) => Promise<ServiceCase>;
    setStatus: (id: string, status: CaseStatus) => Promise<void>;
    convert: (id: string) => Promise<ServiceCase>;
    remove: (id: string) => Promise<void>;
    assignOperator: (id: string, operatorOrgId: string) => Promise<void>;
};

export const useCasesStore = create<CasesState>()((set) => ({
    items: [],
    loading: false,
    hydrated: false,
    fetch: async () => {
        set({ loading: true, error: undefined });
        try {
            const items = await casesService.list();
            set({ items, loading: false, hydrated: true });
        } catch (e) {
            set({ loading: false, error: (e as Error).message });
        }
    },
    add: async (customerName, input) => {
        const created = await casesService.create(customerName, input);
        set((state) => ({ items: [created, ...state.items] }));
    },
    update: async (id, input) => {
        const updated = await casesService.update(id, input);
        set((state) => ({
            items: state.items.map((c) => (c.id === id ? updated : c)),
        }));
        return updated;
    },
    setStatus: async (id, status) => {
        const updated = await casesService.setStatus(id, status);
        set((state) => ({
            items: state.items.map((c) => (c.id === id ? updated : c)),
        }));
    },
    convert: async (id) => {
        const updated = await casesService.convert(id);
        set((state) => ({
            items: state.items.map((c) => (c.id === id ? updated : c)),
        }));
        return updated;
    },
    remove: async (id) => {
        await casesService.remove(id);
        set((state) => ({ items: state.items.filter((c) => c.id !== id) }));
    },
    assignOperator: async (id, operatorOrgId) => {
        const updated = await casesService.assignOperator(id, operatorOrgId);
        set((state) => ({
            items: state.items.map((c) => (c.id === id ? updated : c)),
        }));
    },
}));
