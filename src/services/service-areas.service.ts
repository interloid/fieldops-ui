import { apiClient } from './api-client';
import type { ServiceZone } from '@/app/service-areas/page';

export type ServiceZoneInput = Omit<ServiceZone, 'id'>;
export type ServiceZoneUpdateInput = Partial<ServiceZoneInput>;

export const serviceAreasService = {
  async list(): Promise<ServiceZone[]> {
    return apiClient.get<ServiceZone[]>('/service-areas');
  },

  async create(input: ServiceZoneInput): Promise<ServiceZone> {
    return apiClient.post<ServiceZone>('/service-areas', input);
  },

  async update(
    id: string,
    input: ServiceZoneUpdateInput
  ): Promise<ServiceZone> {
    return apiClient.patch<ServiceZone>(`/service-areas/${id}`, input);
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/service-areas/${id}`);
  },
};
