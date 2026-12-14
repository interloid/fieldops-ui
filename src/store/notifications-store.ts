import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { notificationsService } from '@/services/notifications.service';

export type NotificationType = 'info' | 'success' | 'warning' | 'danger';

export type AppNotification = {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  time: string;
  read: boolean;
  category?: 'Operations' | 'SLA' | 'Inventory' | 'Billing' | 'Security';
  href?: string;
};

type NotificationsState = {
  items: AppNotification[];
  loading: boolean;
  error?: string;
  hydrated: boolean;
  fetch: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  remove: (id: string) => Promise<void>;
  clearRead: () => void;
  addNotification: (
    input: Omit<AppNotification, 'id' | 'time' | 'read'>
  ) => void;
};

export const useNotificationsStore = create<NotificationsState>()(
  persist(
    (set) => ({
      items: [],
      loading: false,
      hydrated: false,
      fetch: async () => {
        set({ loading: true, error: undefined });
        try {
          const items = await notificationsService.list();
          set({
            items,
            loading: false,
            hydrated: true,
          });
        } catch (e) {
          set({
            loading: false,
            hydrated: true,
            error: (e as Error).message,
          });
        }
      },
      markRead: async (id) => {
        try {
          await notificationsService.markRead(id);
        } catch {
          // Local state fallback
        }
        set((state) => ({
          items: state.items.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        }));
      },
      markAllRead: async () => {
        try {
          await notificationsService.markAllRead();
        } catch {
          // Local state fallback
        }
        set((state) => ({
          items: state.items.map((n) => ({ ...n, read: true })),
        }));
      },
      remove: async (id) => {
        try {
          await notificationsService.remove(id);
        } catch {
          // Local state fallback
        }
        set((state) => ({
          items: state.items.filter((n) => n.id !== id),
        }));
      },
      clearRead: () => {
        set((state) => ({
          items: state.items.filter((n) => !n.read),
        }));
      },
      addNotification: (input) => {
        const next: AppNotification = {
          ...input,
          id: `notif-${Date.now()}`,
          time: 'just now',
          read: false,
        };
        set((state) => ({
          items: [next, ...state.items],
        }));
      },
    }),
    {
      name: 'fieldops-notifications-v1',
      partialize: (state) => ({ items: state.items }),
    }
  )
);
