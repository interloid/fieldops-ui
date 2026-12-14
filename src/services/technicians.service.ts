import type { Technician } from '@/features/technicians/data/technicians';
import type { HistoryEvent } from '@/features/shared/history/event-timeline';

import { apiClient } from './api-client';

/** Raw technician shape returned by the NestJS API (numeric id, nullable optionals). */
type TechnicianApi = {
  id: string;
  name: string;
  role: string;
  status: string;
  activeJobs: number;
  rating: number;
  skills: string[];
  email?: string | null;
  phone?: string | null;
  employeeId?: string | null;
  region?: string | null;
  department?: string | null;
  hireDate?: string | null;
  users?: Array<{ avatarUrl?: string | null; avatarKey?: string | null }> | null;
};

export type TechnicianInput = Omit<Technician, 'id'> & { password?: string };

/** Maps an API record to the frontend Technician (numeric id -> string, nulls -> undefined). */
function fromApi(t: TechnicianApi): Technician {
  return {
    id: String(t.id),
    name: t.name,
    role: t.role,
    status: t.status as Technician['status'],
    activeJobs: t.activeJobs,
    rating: t.rating,
    skills: t.skills ?? [],
    email: t.email ?? undefined,
    phone: t.phone ?? undefined,
    employeeId: t.employeeId ?? undefined,
    region: (t.region ?? undefined) as Technician['region'],
    department: (t.department ?? undefined) as Technician['department'],
    hireDate: t.hireDate ?? undefined,
    avatarUrl: t.users?.[0]?.avatarUrl ?? undefined,
  };
}

/** Strips empty-string optionals so the API receives clean payloads. */
function toApi(input: TechnicianInput) {
  return {
    name: input.name,
    role: input.role,
    status: input.status,
    activeJobs: input.activeJobs,
    rating: input.rating,
    skills: input.skills,
    email: input.email || undefined,
    phone: input.phone || undefined,
    employeeId: input.employeeId || undefined,
    region: input.region || undefined,
    department: input.department || undefined,
    hireDate: input.hireDate || undefined,
    password: input.password || undefined,
  };
}

export const techniciansService = {
  async list(): Promise<Technician[]> {
    const res = await apiClient.get<
      TechnicianApi[] | { data?: TechnicianApi[]; items?: TechnicianApi[] }
    >('/technicians?limit=100');
    const list = Array.isArray(res) ? res : (res.data ?? res.items ?? []);
    return list.map(fromApi);
  },
  async create(input: TechnicianInput): Promise<Technician> {
    const data = await apiClient.post<TechnicianApi>(
      '/technicians',
      toApi(input)
    );
    return fromApi(data);
  },
  async update(id: string, input: TechnicianInput): Promise<Technician> {
    const data = await apiClient.patch<TechnicianApi>(
      `/technicians/${id}`,
      toApi(input)
    );
    return fromApi(data);
  },
  async updateStatus(
    id: string,
    status: Technician['status']
  ): Promise<Technician> {
    const data = await apiClient.patch<TechnicianApi>(`/technicians/${id}`, {
      status,
    });
    return fromApi(data);
  },
  async remove(id: string): Promise<void> {
    await apiClient.delete(`/technicians/${id}`);
  },
  async getEvents(id: string): Promise<HistoryEvent[]> {
    const d = await apiClient.get<{ events?: TechnicianEventApi[] }>(
      `/technicians/${id}/detail`
    );
    return (d.events ?? []).map((e) => ({
      id: String(e.id),
      type: e.type,
      from: e.fromValue ?? undefined,
      to: e.toValue ?? undefined,
      note: e.note ?? undefined,
      actorName: e.actorName ?? undefined,
      actorRole: e.actorRole ?? undefined,
      createdAt: e.createdAt,
    }));
  },
};

type TechnicianEventApi = {
  id: string;
  type: string;
  fromValue?: string | null;
  toValue?: string | null;
  note?: string | null;
  actorName?: string | null;
  actorRole?: string | null;
  createdAt: string;
};
