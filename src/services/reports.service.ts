import { apiClient } from './api-client';
import type {
    ReportConfig,
    ReportHistoryEntry,
    ReportSchedule,
} from '@/features/reports/data/report-config';

const UUID_RE =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const reportsService = {
    async list(): Promise<ReportConfig[]> {
        return apiClient.get<ReportConfig[]>('/reports');
    },
    async save(config: ReportConfig): Promise<ReportConfig> {
        const { createdAt: _createdAt, id, schedule, ...rest } = config as ReportConfig & {
            createdAt?: string;
        };
        const payload: Record<string, unknown> = { ...rest };
        if (id && UUID_RE.test(id)) payload.id = id;
        if (schedule && typeof schedule === 'object') payload.schedule = schedule;
        return apiClient.post<ReportConfig>('/reports', payload);
    },
    async updateSchedule(
        id: string,
        schedule: ReportSchedule,
    ): Promise<ReportConfig> {
        return apiClient.patch<ReportConfig>(`/reports/${id}`, { schedule });
    },
    async remove(id: string): Promise<void> {
        await apiClient.delete(`/reports/${id}`);
    },
    async generate(payload: {
        config: ReportConfig;
        rowCount: number;
    }): Promise<ReportHistoryEntry> {
        return apiClient.post<ReportHistoryEntry>('/reports/generate', payload);
    },
    async listHistory(): Promise<ReportHistoryEntry[]> {
        return apiClient.get<ReportHistoryEntry[]>('/reports/history');
    },
    async getDownloadUrl(
        runId: string,
    ): Promise<{ url: string; expiresIn: number }> {
        return apiClient.get<{ url: string; expiresIn: number }>(
            `/reports/history/${runId}/download`,
        );
    },
    async clearHistory(): Promise<void> {
        await apiClient.delete('/reports/history');
    },
};
