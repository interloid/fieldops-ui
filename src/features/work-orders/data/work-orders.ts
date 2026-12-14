import { z } from 'zod';
import type { Customer } from '@/features/customers/data/customers';
import type { Technician } from '@/features/technicians/data/technicians';
import type { Asset } from '@/features/assets/data/assets';

export const WORK_ORDER_STATUSES = [
    'Open',
    'In Progress',
    'Overdue',
    'Completed',
] as const;

export const WORK_ORDER_PRIORITIES = [
    'Low',
    'Medium',
    'High',
    'Critical',
] as const;

export const SERVICE_TYPES = [
    'Installation',
    'Repair',
    'Maintenance',
    'Inspection',
    'Emergency',
] as const;

export type WorkOrderStatus = (typeof WORK_ORDER_STATUSES)[number];
export type WorkOrderPriority = (typeof WORK_ORDER_PRIORITIES)[number];
export type ServiceType = (typeof SERVICE_TYPES)[number];

/** Service site attached to a work order — the mappable location. */
export type WorkOrderSite = {
    id: string;
    name: string;
    address?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
    lat?: number;
    lng?: number;
};

export type WorkOrder = {
    id: string;
    workOrderNo: string
    customer: string;
    customerId?: string;
    priority: WorkOrderPriority;
    technician: string;
    technicianId?: string;
    status: WorkOrderStatus;
    due: string;
    serviceType?: ServiceType;
    location?: string;
    contactName?: string;
    contactPhone?: string;
    contactEmail?: string;
    scheduledDate?: string;
    estimatedHours?: number;
    description?: string;
    accepted?: boolean;
    /**
     * Legacy display coordinates from the placeholder map — NOT real
     * geo positions. Use `site.lat`/`site.lng` for mapping.
     */
    lat?: number;
    lng?: number;
    /** Service site: the address and geocoded position to plot. */
    site?: WorkOrderSite;
    /** Expanded relation details (populated via dynamic ?include query) */
    customerDetails?: Partial<Customer>;
    technicianDetails?: Partial<Technician>;
    assetDetails?: Partial<Asset>;
    attachments?: any[];
    createdAt: string;
    respondedAt?: string;
    resolvedAt?: string;
    slaPausedAt?: string;
    slaPausedMs?: number;
};


export const workOrderFormSchema = z.object({
    customer: z.string().min(2, 'Customer name is required'),
    customerId: z.string().optional().or(z.literal('')),
    serviceType: z.enum(SERVICE_TYPES),
    priority: z.enum(WORK_ORDER_PRIORITIES),
    status: z.enum(WORK_ORDER_STATUSES),
    technician: z.string().min(1, 'Assign a technician'),
    technicianId: z.string().optional().or(z.literal('')),
    location: z.string().min(3, 'Service location is required'),
    contactName: z.string().optional().or(z.literal('')),
    contactPhone: z.string().optional().or(z.literal('')),
    contactEmail: z
        .string()
        .email('Enter a valid email')
        .optional()
        .or(z.literal('')),
    due: z.string().min(1, 'Pick a due date'),
    scheduledDate: z.string().optional().or(z.literal('')),
    estimatedHours: z
        .number({ message: 'Enter estimated hours' })
        .min(0, 'Must be 0 or more')
        .max(999),
    description: z.string().optional().or(z.literal('')),
});

export type WorkOrderFormInput = z.infer<typeof workOrderFormSchema>;
