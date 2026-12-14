import { create } from 'zustand';

import {
    type WorkOrder,
    type WorkOrderStatus,
} from '@/features/work-orders/data/work-orders';
import {
    workOrdersService,
    type WorkOrderInput,
} from '@/services/work-orders.service';

export type { WorkOrderInput };

type WorkOrdersState = {
    items: WorkOrder[];
    loading: boolean;
    error?: string;
    hydrated: boolean;
    fetch: (params?: { include?: string }) => Promise<void>;
    add: (input: WorkOrderInput) => Promise<void>;
    update: (id: string, input: WorkOrderInput) => Promise<void>;
    remove: (id: string) => Promise<void>;
    setStatus: (id: string, status: WorkOrderStatus) => Promise<void>;
    assign: (id: string, technician: string) => Promise<void>;
    accept: (id: string) => Promise<void>;
};

export const useWorkOrdersStore = create<WorkOrdersState>()((set) => ({
    items: [],
    loading: false,
    hydrated: false,
    fetch: async (params?: { include?: string }) => {
        set({ loading: true, error: undefined });
        try {
            const items = await workOrdersService.list(
                params ?? { include: 'customer,technician,asset' },
            );
            set({ items, loading: false, hydrated: true });
        } catch (e) {
            set({ loading: false, error: (e as Error).message });
        }
    },
    add: async (input) => {
        const created = await workOrdersService.create(input);
        set((state) => ({ items: [created, ...state.items] }));
    },
    update: async (id, input) => {
        const updated = await workOrdersService.update(id, input);
        set((state) => ({
            items: state.items.map((wo) => (wo.id === id ? updated : wo)),
        }));
    },
    remove: async (id) => {
        await workOrdersService.remove(id);
        set((state) => ({ items: state.items.filter((wo) => wo.id !== id) }));
    },
    setStatus: async (id, status) => {
        const updated = await workOrdersService.setStatus(id, status);
        set((state) => ({
            items: state.items.map((wo) => (wo.id === id ? updated : wo)),
        }));
    },
    assign: async (id, technician) => {
        const updated = await workOrdersService.assign(id, technician);
        set((state) => ({
            items: state.items.map((wo) => (wo.id === id ? updated : wo)),
        }));
    },
    accept: async (id) => {
        const updated = await workOrdersService.accept(id);
        set((state) => ({
            items: state.items.map((wo) => (wo.id === id ? updated : wo)),
        }));
    },
}));
