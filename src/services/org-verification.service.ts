import { apiClient } from './api-client';

export type OrgLocationSummary = {
    name: string;
    address?: string | null;
    city?: string | null;
    region?: string | null;
    state?: string | null;
    country?: string | null;
    type?: string | null;
};

export type ReviewableOrg = {
    id: string;
    name: string;
    industry?: string | null;
    type: string;
    region?: string | null;
    categories?: string[];
    verificationStatus: 'pending' | 'verified' | 'rejected';
    verifiedAt?: string | null;
    verificationNote?: string | null;
    logoUrl?: string | null;
    createdAt: string;
    locations?: OrgLocationSummary[];
};

type ApiOrg = Omit<ReviewableOrg, 'verificationStatus'> & {
    verificationStatus?: string | null;
};

function normalize(o: ApiOrg): ReviewableOrg {
    const s = o.verificationStatus?.toLowerCase();
    return {
        ...o,
        verificationStatus:
            s === 'verified' || s === 'rejected' ? s : 'pending',
    };
}

export const orgVerificationService = {
    async getCurrentOrg(): Promise<ReviewableOrg> {
        const res = await apiClient.get<ApiOrg>('/organizations/current');
        return normalize(res);
    },

    /** Update current organization details (Org admin only). */
    async updateCurrentOrg(input: {
        name?: string;
        industry?: string;
        region?: string;
    }): Promise<ReviewableOrg> {
        const res = await apiClient.patch<ApiOrg>('/organizations/current', input);
        return normalize(res);
    },
    /** Platform-only: orgs to review, optionally filtered by status. */
    async list(status?: string): Promise<ReviewableOrg[]> {
        const q = status ? `?status=${encodeURIComponent(status)}` : '';
        const res = await apiClient.get<ApiOrg[]>(
            `/admin/organizations${q}`,
        );
        return res.map(normalize);
    },

    /** Platform-only: set an org's verification decision. */
    async setStatus(
        id: string,
        status: 'verified' | 'rejected' | 'pending',
        note?: string,
    ): Promise<ReviewableOrg> {
        const res = await apiClient.patch<ApiOrg>(
            `/admin/organizations/${id}/verification`,
            { status, note },
        );
        return normalize(res);
    },
};
