import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { tableViewsService } from '@/services/table-views.service';

/**
 * A saved filter "view": a named snapshot of a table's filter value. `value` is
 * table-specific (e.g. TanStack ColumnFiltersState for the work-orders grid, or
 * a status list for the cases queue) and compared by JSON equality.
 */
export type SavedView = {
    id: string;
    label: string;
    value: unknown;
    /** Custom (user-created) views are editable/removable; defaults are not. */
    custom?: boolean;
    isDefault?: boolean;
    isShared?: boolean;
};

type TableViewsState = {
    /** Custom views keyed by table id. */
    views: Record<string, SavedView[]>;
    loading: boolean;
    fetchViews: (tableKey?: string) => Promise<void>;
    add: (tableKey: string, view: SavedView) => Promise<void>;
    remove: (tableKey: string, id: string) => Promise<void>;
};

export const useTableViewsStore = create<TableViewsState>()(
    persist(
        (set, get) => ({
            views: {},
            loading: false,

            fetchViews: async (tableKey?: string) => {
                try {
                    const records = await tableViewsService.list(tableKey);
                    if (!records || !Array.isArray(records)) return;

                    const grouped: Record<string, SavedView[]> = { ...get().views };

                    // If tableKey is provided, reset only that tableKey's array from backend
                    if (tableKey) {
                        grouped[tableKey] = [];
                    }

                    for (const r of records) {
                        grouped[r.tableKey] ??= [];
                        const exists = grouped[r.tableKey].some((v) => v.id === r.id);
                        if (!exists) {
                            grouped[r.tableKey].push({
                                id: r.id,
                                label: r.name,
                                value: r.filters,
                                custom: true,
                                isDefault: r.isDefault,
                                isShared: r.isShared,
                            });
                        }
                    }

                    set({ views: grouped });
                } catch {
                    // Fall back to locally stored views if network/backend is unavailable or 401
                }
            },

            add: async (tableKey, view) => {
                const tempId = view.id || `view-${Date.now()}`;
                const newView: SavedView = { ...view, id: tempId, custom: true };

                // Optimistic UI update
                set((state) => ({
                    views: {
                        ...state.views,
                        [tableKey]: [
                            ...(state.views[tableKey] ?? []),
                            newView,
                        ],
                    },
                }));

                try {
                    const saved = await tableViewsService.create({
                        tableKey,
                        name: view.label,
                        filters: view.value,
                        isDefault: view.isDefault,
                        isShared: view.isShared,
                    });

                    // Update with real database ID
                    set((state) => ({
                        views: {
                            ...state.views,
                            [tableKey]: (state.views[tableKey] ?? []).map((v) =>
                                v.id === tempId ? { ...v, id: saved.id } : v,
                            ),
                        },
                    }));
                } catch (err) {
                    // Keep optimistic view locally so user doesn't lose work
                    console.error('Failed to sync saved view with database:', err);
                }
            },

            remove: async (tableKey, id) => {
                // Optimistic UI update
                set((state) => ({
                    views: {
                        ...state.views,
                        [tableKey]: (state.views[tableKey] ?? []).filter(
                            (v) => v.id !== id,
                        ),
                    },
                }));

                try {
                    // If id looks like a uuid, delete from backend
                    if (id.includes('-') && id.length > 20) {
                        await tableViewsService.delete(id);
                    }
                } catch (err) {
                    console.error('Failed to delete view from database:', err);
                }
            },
        }),
        { name: 'fieldops-table-views' },
    ),
);
