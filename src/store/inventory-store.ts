import { create } from 'zustand';

import { type Part } from '@/features/inventory/data/inventory';
import { inventoryService, type PartInput } from '@/services/inventory.service';

export type { PartInput };

type InventoryState = {
    items: Part[];
    loading: boolean;
    error?: string;
    hydrated: boolean;
    fetch: () => Promise<void>;
    add: (input: PartInput) => Promise<void>;
    update: (id: string, input: PartInput) => Promise<void>;
    remove: (id: string) => Promise<void>;
    adjustQuantity: (id: string, delta: number) => Promise<void>;
};

export const useInventoryStore = create<InventoryState>()((set) => ({
    items: [],
    loading: false,
    hydrated: false,
    fetch: async () => {
        set({ loading: true, error: undefined });
        try {
            const items = await inventoryService.list();
            set({ items, loading: false, hydrated: true });
        } catch (e) {
            set({ loading: false, error: (e as Error).message });
        }
    },
    add: async (input) => {
        const created = await inventoryService.create(input);
        set((state) => ({ items: [created, ...state.items] }));
    },
    update: async (id, input) => {
        const updated = await inventoryService.update(id, input);
        set((state) => ({
            items: state.items.map((p) => (p.id === id ? updated : p)),
        }));
    },
    remove: async (id) => {
        await inventoryService.remove(id);
        set((state) => ({ items: state.items.filter((p) => p.id !== id) }));
    },
    adjustQuantity: async (id, delta) => {
        const updated = await inventoryService.adjustQuantity(id, delta);
        set((state) => ({
            items: state.items.map((p) => (p.id === id ? updated : p)),
        }));
    },
}));
