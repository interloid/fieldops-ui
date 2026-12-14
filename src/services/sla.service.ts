import { apiClient } from './api-client';

export type SlaPolicy = {
    priority: string;
    responseMinutes: number;
    resolutionMinutes: number;
};

export type SlaSummary = {
    total: number;
    compliance: number;
    counts: {
        met: number;
        onTrack: number;
        atRisk: number;
        breached: number;
        paused: number;
    };
    byPriority: {
        priority: string;
        met: number;
        breached: number;
        total: number;
    }[];
};

export const slaService = {
    getPolicies(): Promise<SlaPolicy[]> {
        return apiClient.get<SlaPolicy[]>('/sla/policies');
    },
    updatePolicies(policies: SlaPolicy[]): Promise<SlaPolicy[]> {
        return apiClient.put<SlaPolicy[]>('/sla/policies', { policies });
    },
    getSummary(): Promise<SlaSummary> {
        return apiClient.get<SlaSummary>('/sla/summary');
    },
    respond(id: string) {
        return apiClient.post(`/sla/work-orders/${id}/respond`, {});
    },
    resolve(id: string) {
        return apiClient.post(`/sla/work-orders/${id}/resolve`, {});
    },
    pause(id: string) {
        return apiClient.post(`/sla/work-orders/${id}/pause`, {});
    },
    resume(id: string) {
        return apiClient.post(`/sla/work-orders/${id}/resume`, {});
    },
};
