import { create } from 'zustand';

import { type Operator } from '@/features/operators/data/operators';
import {
    operatorsService,
    type OperatorInput,
    type ServiceAreaInput,
} from '@/services/operators.service';

export type { OperatorInput };

type OperatorsState = {
    items: Operator[];
    loading: boolean;
    hydrated: boolean;
    fetch: () => Promise<void>;
    add: (input: OperatorInput) => Promise<void>;
    update: (id: string, input: OperatorInput) => Promise<void>;
    remove: (id: string) => Promise<void>;
    addArea: (operatorId: string, input: ServiceAreaInput) => Promise<void>;
    removeArea: (operatorId: string, areaId: string) => Promise<void>;
};

export const useOperatorsStore = create<OperatorsState>()((set, get) => {
    const replace = (op: Operator) =>
        set((state) => ({
            items: state.items.map((o) => (o.id === op.id ? op : o)),
        }));

    return {
        items: [],
        loading: false,
        hydrated: false,

        fetch: async () => {
            set({ loading: true });
            try {
                const items = await operatorsService.list();
                set({ items, loading: false, hydrated: true });
            } catch {
                set({ loading: false });
            }
        },

        add: async (input) => {
            const created = await operatorsService.create(input);
            set((state) => ({ items: [created, ...state.items] }));
        },

        update: async (id, input) => {
            const updated = await operatorsService.update(id, input);
            replace(updated);
        },

        remove: async (id) => {
            await operatorsService.remove(id);
            set((state) => ({ items: state.items.filter((o) => o.id !== id) }));
        },

        addArea: async (operatorId, input) => {
            const area = await operatorsService.addServiceArea(operatorId, input);
            const op = get().items.find((o) => o.id === operatorId);
            if (op) replace({ ...op, serviceAreas: [...op.serviceAreas, area] });
        },

        removeArea: async (operatorId, areaId) => {
            await operatorsService.removeServiceArea(areaId);
            const op = get().items.find((o) => o.id === operatorId);
            if (op)
                replace({
                    ...op,
                    serviceAreas: op.serviceAreas.filter((a) => a.id !== areaId),
                });
        },
    };
});
