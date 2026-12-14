import { apiClient } from './api-client';

export type UploadFolder = 'assets' | 'avatars' | 'work-orders' | 'service-cases' | 'attachments';

export interface UploadedImageResponse {
    url: string;
    key: string;
    contentType: string;
    size: number;
}

export interface UploadedFileResponse {
    url: string;
    key: string;
    fileName: string;
    contentType: string;
    size: number;
}

export const uploadsService = {
    /**
     * Upload a base64 encoded image (e.g. from canvas or profile picture crop).
     */
    async uploadImage(content: string, folder: UploadFolder = 'assets', fileName?: string): Promise<UploadedImageResponse> {
        return apiClient.post<UploadedImageResponse>('/uploads/image', {
            content,
            folder,
            fileName,
        });
    },

    /**
     * Upload a file (image or attachment document) directly via multipart/form-data.
     */
    async uploadFile(file: File, folder: UploadFolder = 'assets'): Promise<UploadedFileResponse> {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('folder', folder);

        return apiClient.post<UploadedFileResponse>('/uploads/file', formData);
    },

    /**
     * Get a CloudFront signed URL for an existing S3 key.
     */
    async getSignedUrl(key: string, expiresIn?: number): Promise<{ key: string; signedUrl: string }> {
        const query = new URLSearchParams({ key });
        if (expiresIn) query.set('expiresIn', String(expiresIn));
        return apiClient.get<{ key: string; signedUrl: string }>(`/uploads/signed-url?${query.toString()}`);
    },

    /**
     * Batch sign multiple S3 keys.
     */
    async signBatch(keys: string[], expiresInSeconds?: number): Promise<Record<string, string>> {
        return apiClient.post<Record<string, string>>('/uploads/signed-urls', {
            keys,
            expiresInSeconds,
        });
    },
};
