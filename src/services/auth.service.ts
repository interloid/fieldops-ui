import { ROLES, type Role } from '@/features/auth/roles';
import type { LoginInput, RegisterInput } from '@/features/auth/schemas';
import type { AuthSession, AuthUser } from '@/store/auth-store';
import { type OtpPurpose, AuthApiResponse } from '@/features/auth';

import { apiClient } from './api-client';

/** Maps a backend role name (e.g. "Technician") to the frontend Role. */
function toRole(roles?: string[]): Role | undefined {
    const first = roles?.at(0)?.toLowerCase();
    return (ROLES as readonly string[]).includes(first ?? '')
        ? (first as Role)
        : undefined;
}

function toSession(res: AuthApiResponse): AuthSession {
    const user: AuthUser = {
        firstName: res.user.firstName,
        lastName: res.user.lastName,
        email: res.user.email,
        avatarUrl: res.user.avatarUrl ?? undefined,
        customerName: res.user.customerName ?? undefined,
        technicianName: res.user.technicianName ?? undefined,
        organizationName:
            res.user.organizationName ?? res.user.customerName ?? undefined,
        orgType:
            res.user.orgType === 'operator' ||
                res.user.orgType === 'customer' ||
                res.user.orgType === 'platform'
                ? res.user.orgType
                : undefined,
        isOrgAdmin: res.user.isOrgAdmin ?? undefined,
        verificationStatus:
            res.user.verificationStatus === 'verified' ||
                res.user.verificationStatus === 'pending' ||
                res.user.verificationStatus === 'rejected'
                ? res.user.verificationStatus
                : undefined,
    };
    return {
        user,
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
        role: toRole(res.user.roles),
    };
}

export const authService = {
    async login(input: LoginInput): Promise<AuthSession> {
        const res = await apiClient.post<AuthApiResponse>(
            '/auth/login',
            { email: input.email, password: input.password },
            { auth: false },
        );
        return toSession(res);
    },

    async register(input: RegisterInput): Promise<AuthSession> {
        const res = await apiClient.post<AuthApiResponse>(
            '/auth/register',
            {
                firstName: input.firstName,
                lastName: input.lastName,
                email: input.email,
                password: input.password,
                organizationName: input.organizationName,
                orgType: input.orgType,
                categories:
                    input.orgType === 'operator'
                        ? input.categories
                        : undefined,
                region:
                    input.orgType === 'operator' ? input.region : undefined,
                address: input.address || undefined,
                city: input.city || undefined,
                latitude: input.latitude,
                longitude: input.longitude,
            },
            { auth: false },
        );
        return toSession(res);
    },

    /** Sends a 6-digit verification OTP to the email. */
    async sendOtp(
        email: string,
        purpose: OtpPurpose,
    ): Promise<void> {
        await apiClient.post<void>(
            '/auth/send-otp',
            { email, purpose },
            { auth: false },
        );
    },

    async verifyOtp(
        email: string,
        otp: string,
        purpose: OtpPurpose,
    ): Promise<void> {
        await apiClient.post(
            '/auth/verify-otp',
            { email, otp, purpose },
            { auth: false },
        );
    },

    /** Completes a password reset using the emailed OTP. */
    async resetPasswordWithOtp(
        email: string,
        otp: string,
        password: string,
    ): Promise<void> {
        await apiClient.post(
            '/auth/reset-password-otp',
            { email, otp, password },
            { auth: false },
        );
    },

    /** Requests a password-reset email. Returns a dev reset link when the API
     *  runs outside production (no live mail transport yet). */
    async forgotPassword(email: string): Promise<{ devResetLink?: string }> {
        return apiClient.post<{ devResetLink?: string }>(
            '/auth/forgot-password',
            { email },
            { auth: false },
        );
    },

    /** Completes a password reset with the emailed token. */
    async resetPassword(token: string, password: string): Promise<void> {
        await apiClient.post(
            '/auth/reset-password',
            { token, password },
            { auth: false },
        );
    },

    /** Updates password for the authenticated user. */
    async changePassword(
        currentPassword: string,
        newPassword: string,
    ): Promise<void> {
        await apiClient.post('/auth/change-password', {
            currentPassword,
            newPassword,
        });
    },

    /** Best-effort server-side logout (revokes refresh token + bumps token version). */
    async logout(): Promise<void> {
        try {
            await apiClient.post('/auth/logout');
        } catch {
            // Ignore — local session is cleared regardless.
        }
    },
};
