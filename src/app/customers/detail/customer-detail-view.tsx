'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, Mail, Pencil, Phone } from 'lucide-react';

import { PageContainer } from '@/components/layout/page-container';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useMounted } from '@/hooks/use-mounted';
import { useCustomersStore } from '@/store/customers-store';
import { EditCustomerDrawer } from '@/features/customers/components/edit-customer-drawer';
import { CustomerLocationsManager } from '@/features/customers/components/customer-locations-manager';
import type { CustomerStatus } from '@/features/customers/data/customers';

const statusVariant: Record<CustomerStatus, BadgeVariant> = {
    Active: 'success',
    Prospect: 'primary',
    Inactive: 'neutral',
};

export function CustomerDetailView() {
    const id = useSearchParams().get('id');
    const mounted = useMounted();
    const customer = useCustomersStore((s) =>
        id ? s.items.find((c) => c.id === id) : undefined,
    );

    return (
        <PageContainer>
            <div className="space-y-6">
                <Link
                    href="/customers"
                    className="inline-flex items-center gap-1.5 text-sm text-(--text-secondary) transition-colors hover:text-primary"
                >
                    <ArrowLeft size={15} />
                    Back to Customers
                </Link>

                {!mounted ? (
                    <Skeleton className="h-40 w-full" />
                ) : !customer ? (
                    <Card>
                        <p className="py-10 text-center text-sm text-(--text-secondary)">
                            Customer not found.
                        </p>
                    </Card>
                ) : (
                    <>
                        <Card>
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2.5">
                                        <h1 className="text-2xl font-bold text-(--text-primary)">
                                            {customer.name}
                                        </h1>
                                        <Badge
                                            variant={
                                                statusVariant[customer.status]
                                            }
                                        >
                                            {customer.status}
                                        </Badge>
                                    </div>
                                    <p className="text-sm text-(--text-secondary)">
                                        {customer.industry} ·{' '}
                                        {customer.contractType} contract
                                    </p>
                                    <div className="flex flex-wrap gap-4 pt-1 text-sm text-(--text-secondary)">
                                        <span className="font-medium text-(--text-primary)">
                                            {customer.contactName}
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <Mail size={14} />
                                            {customer.email}
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <Phone size={14} />
                                            {customer.phone}
                                        </span>
                                    </div>
                                </div>

                                <EditCustomerDrawer
                                    customer={customer}
                                    trigger={
                                        <Button 
                                        variant="outline"
                                        leftIcon={<Pencil size={15} />}
                                        >
                                            Edit Customer
                                        </Button>
                                    }
                                />
                            </div>
                        </Card>

                        <CustomerLocationsManager customer={customer} />
                    </>
                )}
            </div>
        </PageContainer>
    );
}
