import { create } from 'zustand';

import {
    orgVerificationService,
    type ReviewableOrg,
} from '@/services/org-verification.service';

type OrgVerificationState = {
    items: ReviewableOrg[];
    loading: boolean;
    hydrated: boolean;
    error?: string;
    fetch: () => Promise<void>;
    setStatus: (
        id: string,
        status: 'verified' | 'rejected' | 'pending',
        note?: string,
    ) => Promise<void>;
};

export const useOrgVerificationStore = create<OrgVerificationState>(
    (set, get) => ({
        items: [],
        loading: false,
        hydrated: false,
        fetch: async () => {
            set({ loading: true, error: undefined });
            try {
                const items = await orgVerificationService.list();
                set({ items, loading: false, hydrated: true });
            } catch (e) {
                set({ loading: false, error: (e as Error).message });
            }
        },
        setStatus: async (id, status, note) => {
            const updated = await orgVerificationService.setStatus(
                id,
                status,
                note,
            );
            set({
                items: get().items.map((o) => (o.id === id ? updated : o)),
            });
        },
    }),
);
