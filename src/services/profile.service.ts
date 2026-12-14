import type { AuthUser } from '@/store/auth-store';

import { apiClient } from './api-client';

/** Fields the current user may edit on their own profile (PATCH /users/profile). */
export type ProfileUpdate = {
    firstName?: string;
    lastName?: string;
    phone?: string;
    jobTitle?: string;
    department?: string;
    location?: string;
    timezone?: string;
    bio?: string;
    /** Data URL or remote image URL. `null` clears the stored photo. */
    avatarUrl?: string | null;
    avatarKey?: string | null;
};

type ProfileApi = {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string | null;
    avatarUrl?: string | null;
    jobTitle?: string | null;
    department?: string | null;
    location?: string | null;
    timezone?: string | null;
    bio?: string | null;
    isActive: boolean;
    isOrgAdmin?: boolean;
    role?: string | null;
};

/** Map the API profile row onto the partial the auth store understands. */
function toAuthUser(p: ProfileApi): Partial<AuthUser> {
    return {
        firstName: p.firstName,
        lastName: p.lastName,
        email: p.email,
        phone: p.phone ?? undefined,
        avatarUrl: p.avatarUrl ?? undefined,
        jobTitle: p.jobTitle ?? undefined,
        department: p.department ?? undefined,
        location: p.location ?? undefined,
        timezone: p.timezone ?? undefined,
        bio: p.bio ?? undefined,
        isOrgAdmin: p.isOrgAdmin,
    };
}

export const profileService = {
    /** Fetch latest profile row for the signed-in user from the server. */
    async get(): Promise<Partial<AuthUser>> {
        const data = await apiClient.get<ProfileApi>('/users/profile');
        return toAuthUser(data);
    },

    /** Persist profile changes for the signed-in user and return the fresh row. */
    async update(input: ProfileUpdate): Promise<Partial<AuthUser>> {
        const data = await apiClient.patch<ProfileApi>(
            '/users/profile',
            input,
        );
        return toAuthUser(data);
    },
};
