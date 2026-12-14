'use client';

import { ExternalLink, MapPin } from 'lucide-react';

import { Button } from '@/components/ui/button';

import type { WorkOrder } from '../data/work-orders';
import {
    directionsUrl,
    formatSiteAddress,
} from '../lib/work-order-location';

/**
 * Location block for a single work order: site name, postal address, a map of
 * the service point, and a directions link.
 */
export function WorkOrderLocationPanel({ order }: Readonly<{ order: WorkOrder }>) {
    const address = formatSiteAddress(order.site);
    const directions = directionsUrl(order);
    const siteName = order.site?.name ?? order.location;

    return (
        <div className="space-y-3">
            <div className="flex items-start gap-2.5">
                <MapPin
                    size={16}
                    className="mt-0.5 shrink-0 text-primary"
                />
                <div className="min-w-0">
                    <p className="text-sm font-medium text-(--text-primary)">
                        {siteName || 'No site recorded'}
                    </p>
                    {address && (
                        <p className="text-sm text-(--text-secondary)">
                            {address}
                        </p>
                    )}
                </div>
            </div>

            {directions && (
                <Button
                    variant="outline"
                    size="sm"
                    asChild
                    leftIcon={<ExternalLink size={14} />}
                >
                    <a href={directions} target="_blank" rel="noopener noreferrer">
                        Get directions
                    </a>
                </Button>
            )}
        </div>
    );
}
