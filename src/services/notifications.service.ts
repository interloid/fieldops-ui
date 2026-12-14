import type { AppNotification } from '@/store/notifications-store';

import { apiClient } from './api-client';

/** Raw notification shape returned by the NestJS API (numeric id, ISO createdAt). */
type NotificationApi = {
  id: string;
  userId?: string | null;
  targetRoles?: string[];
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'danger';
  read: boolean;
  createdAt: string;
  updatedAt?: string;
};

export type CreateNotificationInput = {
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'danger';
  userId?: string;
  targetRoles?: string[];
};

/** Derives a short human-readable relative label from an ISO timestamp. */
function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const diff = Date.now() - then;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(then).toLocaleDateString();
}

/** Maps an API record to the frontend AppNotification (numeric id -> string). */
function fromApi(n: NotificationApi): AppNotification {
  return {
    id: String(n.id),
    title: n.title,
    message: n.message,
    type: n.type,
    read: n.read,
    time: relativeTime(n.createdAt),
  };
}

export const notificationsService = {
  async list(params?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<AppNotification[]> {
    const query = new URLSearchParams();
    if (params?.page !== undefined) query.set('page', String(params.page));
    if (params?.limit !== undefined) query.set('limit', String(params.limit));
    if (params?.search) query.set('search', params.search);
    const qs = query.toString();
    const res = await apiClient.get<
      | NotificationApi[]
      | { data?: NotificationApi[]; items?: NotificationApi[] }
    >(qs ? `/notifications?${qs}` : '/notifications');
    const list = Array.isArray(res) ? res : (res.data ?? res.items ?? []);
    return list.map(fromApi);
  },
  async create(input: CreateNotificationInput): Promise<AppNotification> {
    const data = await apiClient.post<NotificationApi>('/notifications', input);
    return fromApi(data);
  },
  async markRead(id: string): Promise<AppNotification> {
    const data = await apiClient.patch<NotificationApi>(
      `/notifications/${id}/read`
    );
    return fromApi(data);
  },
  async markAllRead(): Promise<{ count: number }> {
    return apiClient.patch<{ count: number }>('/notifications/read-all');
  },
  async remove(id: string): Promise<void> {
    await apiClient.delete(`/notifications/${id}`);
  },
};
