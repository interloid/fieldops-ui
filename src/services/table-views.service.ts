import { apiClient } from './api-client';

export interface TableViewRecord {
    id: string;
    organizationId: string;
    userId: string;
    tableKey: string;
    name: string;
    filters: unknown;
    isDefault: boolean;
    isShared: boolean;
    createdAt: string;
    updatedAt: string;
    user?: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
    };
}

export interface CreateTableViewInput {
    tableKey: string;
    name: string;
    filters: unknown;
    isDefault?: boolean;
    isShared?: boolean;
}

export interface UpdateTableViewInput {
    name?: string;
    filters?: unknown;
    isDefault?: boolean;
    isShared?: boolean;
}

export const tableViewsService = {
    /**
     * List views for the current user and organization (optionally filtered by tableKey).
     */
    async list(tableKey?: string): Promise<TableViewRecord[]> {
        const query = tableKey ? `?tableKey=${encodeURIComponent(tableKey)}` : '';
        return apiClient.get<TableViewRecord[]>(`/table-views${query}`, { skipSessionExpired: true });
    },

    /**
     * Save a new view config to the database.
     */
    async create(input: CreateTableViewInput): Promise<TableViewRecord> {
        return apiClient.post<TableViewRecord>('/table-views', input, { skipSessionExpired: true });
    },

    /**
     * Update an existing saved view.
     */
    async update(id: string, input: UpdateTableViewInput): Promise<TableViewRecord> {
        return apiClient.put<TableViewRecord>(`/table-views/${id}`, input, { skipSessionExpired: true });
    },

    /**
     * Delete a saved view from the database.
     */
    async delete(id: string): Promise<{ message: string; id: string }> {
        return apiClient.delete<{ message: string; id: string }>(`/table-views/${id}`, { skipSessionExpired: true });
    },
};
