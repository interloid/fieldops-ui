import type { BadgeVariant } from '@/components/ui/badge';

import type { CaseStatus } from '../data/cases';

export const caseStatusVariant: Record<CaseStatus, BadgeVariant> = {
    New: 'primary',
    'In Review': 'warning',
    Converted: 'success',
    Rejected: 'danger',
};
