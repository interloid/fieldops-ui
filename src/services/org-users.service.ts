import { apiClient } from './api-client';

/** A user within the application/organization, as returned by /admin/users. */
export type OrgUser = {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    avatarUrl?: string | null;
    isActive: boolean;
    isOrgAdmin: boolean;
    role?: string;
    organizationId?: string;
    organizationName?: string;
    orgType?: 'platform' | 'operator' | 'customer';
    createdAt?: string;
};

export type OrgUserInput = {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    avatarUrl?: string | null;
    password: string;
    role?: string;
    isOrgAdmin?: boolean;
    organizationId?: string;
};

export type OrgUserUpdateInput = {
    firstName?: string;
    lastName?: string;
    phone?: string;
    role?: string;
    isOrgAdmin?: boolean;
    isActive?: boolean;
    organizationId?: string;
};

type OrgUserApi = {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string | null;
    isActive: boolean;
    isOrgAdmin?: boolean;
    role?: string | null;
    organizationId?: string | null;
    organizationName?: string | null;
    orgType?: 'platform' | 'operator' | 'customer' | null;
    createdAt?: string | null;
};

function fromApi(u: OrgUserApi): OrgUser {
    return {
        id: String(u.id),
        firstName: u.firstName,
        lastName: u.lastName,
        email: u.email,
        phone: u.phone ?? undefined,
        isActive: u.isActive,
        isOrgAdmin: u.isOrgAdmin ?? false,
        role: u.role ?? undefined,
        organizationId: u.organizationId ?? undefined,
        organizationName: u.organizationName ?? undefined,
        orgType: (u.orgType as OrgUser['orgType']) ?? undefined,
        createdAt: u.createdAt ?? undefined,
    };
}

export const orgUsersService = {
    async list(): Promise<OrgUser[]> {
        const data = await apiClient.get<OrgUserApi[]>('/admin/users');
        return data.map(fromApi);
    },
    async create(input: OrgUserInput): Promise<OrgUser> {
        const data = await apiClient.post<OrgUserApi>('/admin/users', input);
        return fromApi(data);
    },
    async update(id: string, input: OrgUserUpdateInput): Promise<OrgUser> {
        const data = await apiClient.patch<OrgUserApi>(`/admin/users/${id}`, input);
        return fromApi(data);
    },
    async remove(id: string): Promise<void> {
        await apiClient.delete(`/admin/users/${id}`);
    },
};
