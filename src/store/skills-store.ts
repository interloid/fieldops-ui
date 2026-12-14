import { create } from 'zustand';

import { skillsService, type Skill } from '@/services/skills.service';

export type { Skill };

type SkillsState = {
    items: Skill[];
    custom: string[];
    loading: boolean;
    error?: string;
    hydrated: boolean;
    fetch: () => Promise<void>;
    add: (skill: string) => Promise<Skill | undefined>;
    remove: (skillOrId: string) => Promise<void>;
};

export const useSkillsStore = create<SkillsState>()((set, get) => ({
    items: [],
    custom: [],
    loading: false,
    hydrated: false,
    fetch: async () => {
        set({ loading: true, error: undefined });
        try {
            const items = await skillsService.list();
            set({
                items,
                custom: items.map((s) => s.name),
                loading: false,
                hydrated: true,
            });
        } catch (e) {
            set({ loading: false, error: (e as Error).message });
        }
    },
    add: async (skillName: string) => {
        const name = skillName.trim();
        if (!name) return;
        set({ error: undefined });
        try {
            const created = await skillsService.create(name);
            set((state) => {
                const exists = state.items.some(
                    (i) =>
                        i.id === created.id ||
                        i.name.toLowerCase() === created.name.toLowerCase(),
                );
                const nextItems = exists
                    ? state.items.map((i) =>
                          i.id === created.id ? created : i,
                      )
                    : [...state.items, created];
                const nextCustom = Array.from(
                    new Set([...state.custom, created.name]),
                );
                return { items: nextItems, custom: nextCustom };
            });
            return created;
        } catch (e) {
            set({ error: (e as Error).message });
            throw e;
        }
    },
    remove: async (skillOrId: string) => {
        set({ error: undefined });
        try {
            const found = get().items.find(
                (i) =>
                    i.id === skillOrId ||
                    i.name.toLowerCase() === skillOrId.toLowerCase(),
            );
            const target = found ? found.id : skillOrId;
            await skillsService.remove(target);
            set((state) => ({
                items: state.items.filter(
                    (i) =>
                        i.id !== target &&
                        i.name.toLowerCase() !== skillOrId.toLowerCase(),
                ),
                custom: state.custom.filter(
                    (c) =>
                        c.toLowerCase() !== skillOrId.toLowerCase() &&
                        (found ? c !== found.name : true),
                ),
            }));
        } catch (e) {
            set({ error: (e as Error).message });
            throw e;
        }
    },
}));
