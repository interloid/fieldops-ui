'use client';

import { useEffect } from 'react';
import { useMounted } from '@/hooks/use-mounted';
import { useOrgVerificationStore } from '@/store/org-verification-store';
import { VerificationsTable } from './verifications-table';

export function VerificationsView() {
    const mounted = useMounted();
    const hydrated = useOrgVerificationStore((s) => s.hydrated);
    const fetch = useOrgVerificationStore((s) => s.fetch);

    useEffect(() => {
        if (!hydrated) void fetch();
    }, [hydrated, fetch]);

    if (!mounted) return null;

    return (
        <div className="space-y-4">
            <VerificationsTable />
        </div>
    );
}
