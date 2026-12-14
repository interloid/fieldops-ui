import { apiClient } from './api-client';

export type AttachmentEntityType = 'case' | 'work_order' | 'asset' | 'user';

export interface Attachment {
    id: string;
    organizationId: string;
    key: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
    type: string;
    signedUrl: string;
    createdAt: string;
    updatedAt?: string;
    uploadedById?: string;
    uploadedBy?: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
    };
}

export interface QueryAttachmentsParams {
    serviceCaseId?: string;
    workOrderId?: string;
    assetId?: string;
    userId?: string;
    type?: string;
}

export const attachmentsService = {
    /**
     * Upload an attachment file for an entity (case, work_order, asset, or user)
     */
    async upload(
        file: File,
        entityType: AttachmentEntityType,
        entityId: string,
        type?: string,
    ): Promise<Attachment> {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('entityType', entityType);
        formData.append('entityId', entityId);
        if (type) formData.append('type', type);

        return apiClient.post<Attachment>('/attachments/upload', formData);
    },

    /**
     * List attachments for an entity with CloudFront signed URLs.
     */
    async list(params: QueryAttachmentsParams): Promise<Attachment[]> {
        const query = new URLSearchParams();
        if (params.serviceCaseId) query.set('serviceCaseId', params.serviceCaseId);
        if (params.workOrderId) query.set('workOrderId', params.workOrderId);
        if (params.assetId) query.set('assetId', params.assetId);
        if (params.userId) query.set('userId', params.userId);
        if (params.type) query.set('type', params.type);

        const qs = query.toString();
        return apiClient.get<Attachment[]>(`/attachments${qs ? `?${qs}` : ''}`);
    },

    /**
     * Get a specific attachment by ID with a fresh CloudFront signed URL.
     */
    async getById(id: string): Promise<Attachment> {
        return apiClient.get<Attachment>(`/attachments/${id}`);
    },

    /**
     * Delete an attachment from S3 and database.
     */
    async delete(id: string): Promise<{ message: string; id: string }> {
        return apiClient.delete<{ message: string; id: string }>(`/attachments/${id}`);
    },
};
