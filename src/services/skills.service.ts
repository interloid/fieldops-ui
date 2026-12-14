import { apiClient } from './api-client';

export type Skill = {
    id: string;
    name: string;
    organizationId?: string;
    createdAt?: string;
    updatedAt?: string;
};

export const skillsService = {
    async list(): Promise<Skill[]> {
        return apiClient.get<Skill[]>('/skills');
    },

    async create(name: string): Promise<Skill> {
        return apiClient.post<Skill>('/skills', { name: name.trim() });
    },

    async remove(idOrName: string): Promise<void> {
        return apiClient.delete(`/skills/${encodeURIComponent(idOrName)}`);
    },
};
