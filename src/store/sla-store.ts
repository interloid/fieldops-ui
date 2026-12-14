import { create } from 'zustand';

import { slaService, type SlaPolicy, type SlaSummary } from '@/services/sla.service';
import { useWorkOrdersStore } from '@/store/work-orders-store';

type SlaState = {
    policies: SlaPolicy[];
    summary: SlaSummary | null;
    loading: boolean;
    error?: string;
    fetchPolicies: () => Promise<void>;
    fetchSummary: () => Promise<void>;
    savePolicies: (policies: SlaPolicy[]) => Promise<void>;
    action: (
        kind: 'respond' | 'resolve' | 'pause' | 'resume',
        workOrderId: string,
    ) => Promise<void>;
    policyFor: (priority: string) => SlaPolicy | undefined;
};

export const useSlaStore = create<SlaState>()((set, get) => ({
    policies: [],
    summary: null,
    loading: false,

    fetchPolicies: async () => {
        try {
            const policies = await slaService.getPolicies();
            set({ policies, error: undefined });
        } catch (e) {
            set({ error: (e as Error).message });
        }
    },

    fetchSummary: async () => {
        set({ loading: true, error: undefined });
        try {
            const summary = await slaService.getSummary();
            set({ summary });
        } catch (e) {
            set({ error: (e as Error).message });
        } finally {
            set({ loading: false });
        }
    },

    savePolicies: async (policies) => {
        const saved = await slaService.updatePolicies(policies);
        set({ policies: saved });
        await get().fetchSummary();
    },

    action: async (kind, workOrderId) => {
        await slaService[kind](workOrderId);
        // Refresh work orders (SLA timestamps changed) and the summary.
        await useWorkOrdersStore.getState().fetch();
        await get().fetchSummary();
    },

    policyFor: (priority) =>
        get().policies.find((p) => p.priority === priority),
}));
