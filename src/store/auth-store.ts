import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { Role } from '@/features/auth/roles';

export type AuthUser = {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    /** Profile photo — data URL or remote URL. Falls back to initials. */
    avatarUrl?: string;
    /** Job title / designation, e.g. "Dispatch Manager". */
    jobTitle?: string;
    /** Department or team, e.g. "Field Operations". */
    department?: string;
    /** Work location, e.g. "Austin, TX". */
    location?: string;
    /** IANA timezone label, e.g. "America/Chicago". */
    timezone?: string;
    /** Short about-me blurb shown on the profile. */
    bio?: string;
    organizationName?: string;
    /** For technician role: which technician profile this user maps to. */
    technicianName?: string;
    /** For customer role: which customer account this user belongs to. */
    customerName?: string;
    /**
     * Organization kind — 'platform' (FieldOps control plane), 'operator'
     * (service company), or 'customer' (brand/client). Drives which persona
     * navigation the user sees.
     */
    orgType?: 'operator' | 'customer' | 'platform';
    /** Org owner/admin — may manage users within a customer/operator tenant. */
    isOrgAdmin?: boolean;
    /**
     * Onboarding verification of the user's org: 'pending' until a platform
     * admin verifies, then 'verified' ('rejected' blocks). Platform staff are
     * always 'verified'. Gates case creation (customer) and workforce (operator).
     */
    verificationStatus?: 'pending' | 'verified' | 'rejected' | null;
};

export type AuthSession = {
    user: AuthUser;
    accessToken: string;
    refreshToken: string;
    role?: Role;
};

type AuthState = {
    user: AuthUser | null;
    role: Role;
    accessToken: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;
    login: (session: AuthSession) => void;
    setRole: (role: Role) => void;
    /** Replace just the tokens (used by the silent refresh flow). */
    setTokens: (accessToken: string, refreshToken: string) => void;
    updateUser: (partial: Partial<AuthUser>) => void;
    logout: () => void;
};

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            role: 'admin',
            accessToken: null,
            refreshToken: null,
            isAuthenticated: false,
            login: ({ user, accessToken, refreshToken, role }) =>
                set((state) => ({
                    user,
                    accessToken,
                    refreshToken,
                    isAuthenticated: true,
                    role: role ?? state.role,
                })),
            setRole: (role) => set({ role }),
            setTokens: (accessToken, refreshToken) =>
                set({ accessToken, refreshToken }),
            updateUser: (partial) =>
                set((state) => ({
                    user: state.user
                        ? { ...state.user, ...partial }
                        : {
                              firstName: '',
                              lastName: '',
                              email: '',
                              ...partial,
                          },
                })),
            logout: () =>
                set({
                    user: null,
                    accessToken: null,
                    refreshToken: null,
                    isAuthenticated: false,
                    role: 'admin',
                }),
        }),
        { name: 'fieldops-auth' },
    ),
);
