'use client';

import { PageContainer } from '@/components/layout/page-container';
import { SlaPolicyEditor } from '@/features/sla/components/sla-policy-editor';

export default function SLAsPage() {
    return (
        <PageContainer>
            <SlaPolicyEditor />
        </PageContainer>
    );
}
