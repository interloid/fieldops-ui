'use client';

import { Building2, Check, MapPin, ShieldX, X } from 'lucide-react';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { ReviewableOrg } from '@/services/org-verification.service';

const statusVariant: Record<ReviewableOrg['verificationStatus'], BadgeVariant> = {
    pending: 'warning',
    verified: 'success',
    rejected: 'danger',
};

function formatLocation(org: ReviewableOrg): string {
    const loc = org.locations?.[0];
    if (loc) {
        return [loc.address, loc.city, loc.region ?? loc.state, loc.country]
            .filter(Boolean)
            .join(', ');
    }
    return org.region ?? '—';
}

type VerificationCardProps = Readonly<{
    org: ReviewableOrg;
    isBusy: boolean;
    onDecide: (id: string, status: 'verified' | 'rejected' | 'pending') => void;
}>;

export function VerificationCard({ org, isBusy, onDecide }: VerificationCardProps) {
    return (
        <Card hover>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-(--text-primary)">
                            {org.name}
                        </span>
                        <Badge variant="primary">
                            <span className="capitalize">{org.type}</span>
                        </Badge>
                        <Badge variant={statusVariant[org.verificationStatus]}>
                            {org.verificationStatus}
                        </Badge>
                    </div>
                    <p className="flex items-center gap-1.5 text-sm text-(--text-secondary)">
                        <MapPin size={14} className="shrink-0" />
                        <span className="truncate">{formatLocation(org)}</span>
                    </p>
                    {(org.industry || org.region) && (
                        <p className="flex items-center gap-1.5 text-xs text-(--text-secondary)">
                            <Building2 size={13} className="shrink-0" />
                            {[org.industry, org.region]
                                .filter(Boolean)
                                .join(' · ')}
                        </p>
                    )}
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                    {org.verificationStatus !== 'verified' && (
                        <Button
                            size="sm"
                            loading={isBusy}
                            onClick={() => onDecide(org.id, 'verified')}
                            leftIcon={<Check size={15} />}
                        >
                            Verify
                        </Button>
                    )}
                    {org.verificationStatus !== 'rejected' && (
                        <Button
                            size="sm"
                            variant="danger"
                            loading={isBusy}
                            onClick={() => onDecide(org.id, 'rejected')}
                            leftIcon={<ShieldX size={15} />}
                        >
                            Reject
                        </Button>
                    )}
                    {org.verificationStatus !== 'pending' && (
                        <Button
                            size="sm"
                            variant="ghost"
                            loading={isBusy}
                            onClick={() => onDecide(org.id, 'pending')}
                            leftIcon={<X size={15} />}
                        >
                            Reset
                        </Button>
                    )}
                </div>
            </div>
        </Card>
    );
}
