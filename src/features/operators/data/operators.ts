import { z } from 'zod';

export const SERVICE_CATEGORIES = [
    'vending',
    'coffee',
    'hvac',
    'refrigeration',
    'electrical',
    'general',
] as const;

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

export const OPERATOR_STATUSES = ['Active', 'Paused', 'Inactive'] as const;
export type OperatorStatus = (typeof OPERATOR_STATUSES)[number];

export const CATEGORY_LABELS: Record<ServiceCategory, string> = {
    vending: 'Vending',
    coffee: 'Coffee',
    hvac: 'HVAC',
    refrigeration: 'Refrigeration',
    electrical: 'Electrical',
    general: 'General',
};

export type ServiceArea = {
    id: string;
    category: string;
    region?: string;
    postalPrefix?: string;
    lat?: number;
    lng?: number;
    radiusKm?: number;
};

export type Operator = {
    id: string;
    name: string;
    categories: string[];
    status: OperatorStatus;
    contactName?: string;
    email?: string;
    phone?: string;
    rating: number;
    region?: string;
    /** Set when the operator has graduated to its own tenant (future Option A). */
    tenantOrganizationId?: string;
    serviceAreas: ServiceArea[];
};

export const operatorFormSchema = z.object({
    name: z.string().min(2, 'Operator name is required'),
    categories: z.array(z.enum(SERVICE_CATEGORIES)).min(1, 'Pick at least one category'),
    status: z.enum(OPERATOR_STATUSES),
    contactName: z.string().optional(),
    email: z.string().email('Enter a valid email').or(z.literal('')).optional(),
    phone: z.string().optional(),
    region: z.string().optional(),
});

export type OperatorFormInput = z.infer<typeof operatorFormSchema>;
