'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type {
    ReportConfig,
    ReportHistoryEntry,
    ReportSchedule,
} from '@/features/reports/data/report-config';

const HISTORY_LIMIT = 50;

type ReportsState = {
    saved: ReportConfig[];
    history: ReportHistoryEntry[];
    saveReport: (config: ReportConfig) => void;
    removeReport: (id: string) => void;
    setSchedule: (id: string, schedule: ReportSchedule) => void;
    recordRun: (entry: ReportHistoryEntry) => void;
    clearHistory: () => void;
};

/**
 * Saved report definitions and run history, persisted to localStorage.
 *
 * Definitions only — this store does not run anything on a timer. See
 * `nextRunLabel` for what the schedule field currently means.
 */
export const useReportsStore = create<ReportsState>()(
    persist(
        (set) => ({
            saved: [],
            history: [],

            saveReport: (config) =>
                set((state) => {
                    const existing = state.saved.findIndex(
                        (r) => r.id === config.id,
                    );
                    if (existing >= 0) {
                        const next = [...state.saved];
                        next[existing] = config;
                        return { saved: next };
                    }
                    return { saved: [config, ...state.saved] };
                }),

            removeReport: (id) =>
                set((state) => ({
                    saved: state.saved.filter((r) => r.id !== id),
                })),

            setSchedule: (id, schedule) =>
                set((state) => ({
                    saved: state.saved.map((r) =>
                        r.id === id ? { ...r, schedule } : r,
                    ),
                })),

            recordRun: (entry) =>
                set((state) => ({
                    history: [entry, ...state.history].slice(0, HISTORY_LIMIT),
                })),

            clearHistory: () => set({ history: [] }),
        }),
        {
            name: 'fieldops.reports',
            version: 1,
        },
    ),
);
