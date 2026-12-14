'use client';

import { Plus } from 'lucide-react';

import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { CaseFormDialog } from '@/features/cases/components/case-form-dialog';
import { MyCasesView } from '@/features/cases/components/my-cases-view';
import { useAuthStore } from '@/store/auth-store';

export default function MyCasesPage() {
    const user = useAuthStore((s) => s.user);
    const customerName = user?.customerName ?? '';

    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="My Cases"
                    description="Raise and track service requests for your sites."
                    action={
                        <CaseFormDialog
                            customerName={customerName}
                            trigger={
                                <Button
                                    leftIcon={<Plus size={16} />}
                                >
                                    Raise a Case
                                </Button>
                            }
                        />
                    }
                />
                <MyCasesView />
            </div>
        </PageContainer>
    );
}
