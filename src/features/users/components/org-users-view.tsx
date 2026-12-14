'use client';

import { useEffect } from 'react';
import { Building2, Globe2 } from 'lucide-react';

import { useMounted } from '@/hooks/use-mounted';
import { useAuthStore } from '@/store/auth-store';
import { useOrgUsersStore } from '@/store/org-users-store';
import { useOrgVerificationStore } from '@/store/org-verification-store';
import { UsersTable } from './users-table';

export function OrgUsersView() {
    const mounted = useMounted();
    const hydratedUsers = useOrgUsersStore((s) => s.hydrated);
    const fetchUsers = useOrgUsersStore((s) => s.fetch);

    const hydratedOrgs = useOrgVerificationStore((s) => s.hydrated);
    const fetchOrgs = useOrgVerificationStore((s) => s.fetch);

    const currentUser = useAuthStore((s) => s.user);
    const currentRole = useAuthStore((s) => s.role);

    const isPlatformAdmin =
        currentUser?.orgType === 'platform' ||
        (currentRole === 'admin' && !currentUser?.orgType);

    useEffect(() => {
        if (!hydratedUsers) void fetchUsers();
        if (isPlatformAdmin && !hydratedOrgs) void fetchOrgs();
    }, [hydratedUsers, fetchUsers, isPlatformAdmin, hydratedOrgs, fetchOrgs]);

    if (!mounted) return null;

    return (
        <div className="space-y-4">
            {/* Context banner explaining admin scope */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl border border-(--border-subtle) bg-[color-mix(in_srgb,var(--text-secondary)_4%,var(--surface))]">
                <div className="flex items-center gap-2.5">
                    {isPlatformAdmin ? (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--primary)_15%,var(--surface))] text-primary">
                            <Globe2 size={18} />
                        </div>
                    ) : (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--primary)_15%,var(--surface))] text-primary">
                            <Building2 size={18} />
                        </div>
                    )}
                    <div>
                        <p className="text-xs font-semibold text-(--text-primary)">
                            {isPlatformAdmin
                                ? 'Application-Wide User Administration'
                                : `${currentUser?.organizationName || 'Organization'} User Management`}
                        </p>
                        <p className="text-[11px] text-(--text-secondary)">
                            {isPlatformAdmin
                                ? 'As Platform Administrator, you can view, create, edit, and deactivate users across all tenant organizations.'
                                : 'Manage team members, roles, and administrative access for your organization.'}
                        </p>
                    </div>
                </div>

                <div className="text-xs text-(--text-secondary) font-medium">
                    {isPlatformAdmin ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-primary">
                            Scope: Global Control Plane
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[color-mix(in_srgb,var(--text-secondary)_10%,transparent)] text-(--text-primary)">
                            Scope: {currentUser?.organizationName || 'Current Organization'}
                        </span>
                    )}
                </div>
            </div>

            <UsersTable />
        </div>
    );
}
