import { z } from 'zod';

import {
    SERVICE_TYPES,
    WORK_ORDER_PRIORITIES,
} from '@/features/work-orders/data/work-orders';

export const CASE_STATUSES = [
    'New',
    'In Review',
    'Converted',
    'Rejected',
] as const;

export type CaseStatus = (typeof CASE_STATUSES)[number];

export type ServiceCase = {
    id: string;
    caseNo: string;
    customerName: string;
    subject: string;
    description: string;
    serviceType: (typeof SERVICE_TYPES)[number];
    priority: (typeof WORK_ORDER_PRIORITIES)[number];
    location: string;
    status: CaseStatus;
    createdAt: string;
    workOrderId?: string;
    workOrderNo?: string;
    interestedOperatorIds?: string[];
    assignedOperatorOrgId?: string;
};

export type InterestedOperator = {
    orgId: string;
    name: string;
    region?: string;
    interested?: boolean;
};

export const caseFormSchema = z.object({
    subject: z.string().min(3, 'Describe the issue briefly'),
    serviceType: z.enum(SERVICE_TYPES),
    priority: z.enum(WORK_ORDER_PRIORITIES),
    location: z.string().min(2, 'Where is the issue?'),
    description: z.string().min(5, 'Add a few details for the team'),
    preferredOperator: z.string().optional(),
});

export type CaseFormInput = z.infer<typeof caseFormSchema>;

