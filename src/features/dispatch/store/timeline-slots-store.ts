'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ScheduledSlotEntry = {
    startHour: number;
    isoDate?: string;
};

type TimelineSlotsState = {
    slots: Record<string, ScheduledSlotEntry>;
    setSlot: (orderId: string, startHour: number, isoDate?: string) => void;
    clearSlot: (orderId: string) => void;
    clearAll: () => void;
};

/** Persists exact timeline placement hours (e.g. 11.5 = 11:30 AM) per work order. */
export const useTimelineSlotsStore = create<TimelineSlotsState>()(
    persist(
        (set) => ({
            slots: {},
            setSlot: (orderId, startHour, isoDate) =>
                set((state) => ({
                    slots: {
                        ...state.slots,
                        [orderId]: { startHour, isoDate },
                    },
                })),
            clearSlot: (orderId) =>
                set((state) => {
                    if (!state.slots[orderId]) return state;
                    const next = { ...state.slots };
                    delete next[orderId];
                    return { slots: next };
                }),
            clearAll: () => set({ slots: {} }),
        }),
        {
            name: 'fieldops-timeline-slots-v1',
        },
    ),
);
