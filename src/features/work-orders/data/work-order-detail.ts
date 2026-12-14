import type { WorkOrderPriority, WorkOrderStatus } from './work-orders';

export type WorkOrderEvent = {
    id: string;
    type: string;
    from?: string;
    to?: string;
    note?: string;
    actorName?: string;
    actorRole?: string;
    createdAt: string;
};

export type WorkOrderTech = {
    name: string;
    role?: string;
    region?: string;
    department?: string;
    email?: string;
    phone?: string;
    rating?: number;
};

export type WorkOrderDetail = {
    id: string;
    status: WorkOrderStatus;
    priority: WorkOrderPriority;
    serviceType?: string;
    location?: string;
    description?: string;
    due: string;
    scheduledDate?: string;
    accepted: boolean;
    createdAt?: string;
    contactName?: string;
    contactPhone?: string;
    contactEmail?: string;
    customerName?: string;
    customerCity?: string;
    customerAddress?: string;
    deliveryPoints: string[];
    site?: { name: string; address?: string; city?: string };
    technician?: WorkOrderTech;
    operatorName?: string;
    dispatcherName?: string;
    events: WorkOrderEvent[];
};
