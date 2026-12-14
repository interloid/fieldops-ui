import {
    type ServiceType,
    type WorkOrder,
    type WorkOrderFormInput,
    type WorkOrderPriority,
    type WorkOrderStatus,
} from '@/features/work-orders/data/work-orders';
import type {
    WorkOrderDetail,
    WorkOrderEvent,
} from '@/features/work-orders/data/work-order-detail';
import type { Customer } from '@/features/customers/data/customers';
import type { Technician } from '@/features/technicians/data/technicians';
import type { Asset } from '@/features/assets/data/assets';
import { useCustomersStore } from '@/store/customers-store';
import { useTechniciansStore } from '@/store/technicians-store';

import { apiClient } from './api-client';

/** Raw work order shape returned by the NestJS API (numeric ids, nullable optionals). */
type WorkOrderApi = {
    id: string;
    workOrderNo: string;
    priority: string;
    status: string;
    serviceType?: string | null;
    location?: string | null;
    contactName?: string | null;
    contactPhone?: string | null;
    contactEmail?: string | null;
    due: string;
    scheduledDate?: string | null;
    estimatedHours?: number | null;
    description?: string | null;
    accepted: boolean;
    lat?: number | null;
    lng?: number | null;
    createdAt?: string | null;
    respondedAt?: string | null;
    resolvedAt?: string | null;
    slaPausedAt?: string | null;
    slaPausedMs?: number | null;
    customerId?: string | null;
    technicianId?: string | null;
    assetId?: string | null;
    customer?: {
        id?: string;
        name: string;
        city?: string | null;
        address?: string | null;
        contactName?: string | null;
        email?: string | null;
        phone?: string | null;
        industry?: string | null;
        status?: string | null;
    } | null;
    technician?: {
        id?: string;
        name: string;
        role?: string | null;
        status?: string | null;
        rating?: number | null;
        skills?: string[] | null;
        phone?: string | null;
        email?: string | null;
        region?: string | null;
    } | null;
    asset?: {
        id?: string;
        name: string;
        serial?: string | null;
        category?: string | null;
        manufacturer?: string | null;
        model?: string | null;
        photoUrl?: string | null;
    } | null;
    attachments?: any[];
    locationId?: string | null;
    site?: {
        id: string;
        name: string;
        address?: string | null;
        city?: string | null;
        state?: string | null;
        postalCode?: string | null;
        country?: string | null;
        lat?: number | null;
        lng?: number | null;
    } | null;
};

/** Mirrors what the create/edit form (and store.add) accepts: names, not ids. */
export type WorkOrderInput = WorkOrderFormInput;

/** Maps an API record to the frontend WorkOrder (numeric id -> string, nulls -> undefined). */
function fromApi(w: WorkOrderApi): WorkOrder {
    const techId = w.technicianId ?? w.technician?.id ?? undefined;
    const resolvedTechName =
        w.technician?.name ??
        (techId
            ? useTechniciansStore
                  .getState()
                  .items.find((t) => t.id === techId)?.name
            : undefined) ??
        '';
    return {
        id: String(w.id),
        workOrderNo: w.workOrderNo,
        customer: w.customer?.name ?? '',
        customerId: w.customerId ?? w.customer?.id ?? undefined,
        technician: resolvedTechName,
        technicianId: techId,
        priority: w.priority as WorkOrderPriority,
        status: w.status as WorkOrderStatus,
        due: w.due,
        serviceType: (w.serviceType ?? undefined) as ServiceType | undefined,
        location: w.location ?? undefined,
        contactName: w.contactName ?? undefined,
        contactPhone: w.contactPhone ?? undefined,
        contactEmail: w.contactEmail ?? undefined,
        scheduledDate: w.scheduledDate ?? undefined,
        estimatedHours: w.estimatedHours ?? undefined,
        description: w.description ?? undefined,
        accepted: w.accepted,
        lat: w.lat ?? undefined,
        lng: w.lng ?? undefined,
        customerDetails: w.customer
            ? {
                  id: w.customer.id,
                  name: w.customer.name,
                  city: w.customer.city ?? undefined,
                  address: w.customer.address ?? undefined,
                  contactName: w.customer.contactName ?? undefined,
                  email: w.customer.email ?? undefined,
                  phone: w.customer.phone ?? undefined,
                  industry: (w.customer.industry ?? undefined) as
                      | Customer['industry']
                      | undefined,
                  status: (w.customer.status ?? undefined) as
                      | Customer['status']
                      | undefined,
              }
            : undefined,
        technicianDetails: w.technician
            ? {
                  id: w.technician.id,
                  name: w.technician.name,
                  role: w.technician.role ?? undefined,
                  status: (w.technician.status ?? undefined) as
                      | Technician['status']
                      | undefined,
                  rating: w.technician.rating ?? undefined,
                  skills: w.technician.skills ?? undefined,
                  phone: w.technician.phone ?? undefined,
                  email: w.technician.email ?? undefined,
                  region: (w.technician.region ?? undefined) as
                      | Technician['region']
                      | undefined,
              }
            : undefined,
        assetDetails: w.asset
            ? {
                  id: w.asset.id,
                  name: w.asset.name,
                  serial: w.asset.serial ?? undefined,
                  category: (w.asset.category ?? undefined) as
                      | Asset['category']
                      | undefined,
                  manufacturer: w.asset.manufacturer ?? undefined,
                  model: w.asset.model ?? undefined,
                  photoUrl: w.asset.photoUrl ?? undefined,
              }
            : undefined,
        attachments: w.attachments,
        site: w.site
            ? {
                  id: w.site.id,
                  name: w.site.name,
                  address: w.site.address ?? undefined,
                  city: w.site.city ?? undefined,
                  state: w.site.state ?? undefined,
                  postalCode: w.site.postalCode ?? undefined,
                  country: w.site.country ?? undefined,
                  lat: w.site.lat ?? undefined,
                  lng: w.site.lng ?? undefined,
              }
            : undefined,
        createdAt: w.createdAt ?? '',
        respondedAt: w.respondedAt ?? undefined,
        resolvedAt: w.resolvedAt ?? undefined,
        slaPausedAt: w.slaPausedAt ?? undefined,
        slaPausedMs: w.slaPausedMs ?? undefined,
    };
}

/** Resolves a customer name to its (UUID) id via the customers store. */
function resolveCustomerId(name: string): string | undefined {
    const match = useCustomersStore
        .getState()
        .items.find((c) => c.name === name);
    return match?.id;
}

/** Resolves a technician name to its (UUID) id via the technicians store. */
function resolveTechnicianId(name: string): string | undefined {
    const match = useTechniciansStore
        .getState()
        .items.find((t) => t.name === name);
    return match?.id;
}

/** Builds the API payload: scalar fields + resolved ids, dropping empty strings and name fields. */
function toApi(input: WorkOrderInput) {
    return {
        priority: input.priority,
        status: input.status,
        serviceType: input.serviceType || undefined,
        location: input.location || undefined,
        contactName: input.contactName || undefined,
        contactPhone: input.contactPhone || undefined,
        contactEmail: input.contactEmail || undefined,
        due: input.due,
        scheduledDate: input.scheduledDate || undefined,
        estimatedHours: input.estimatedHours,
        description: input.description || undefined,
        customerId: input.customerId || resolveCustomerId(input.customer),
        technicianId: input.technicianId || resolveTechnicianId(input.technician),
    };
}

export const workOrdersService = {
    async list(params?: { include?: string }): Promise<WorkOrder[]> {
        const query = new URLSearchParams();
        if (params?.include) query.set('include', params.include);
        const qs = query.toString();
        const data = await apiClient.get<WorkOrderApi[]>(
            `/work-orders${qs ? `?${qs}` : ''}`,
        );
        return data.map(fromApi);
    },
    async create(input: WorkOrderInput): Promise<WorkOrder> {
        const data = await apiClient.post<WorkOrderApi>(
            '/work-orders',
            toApi(input),
        );
        return fromApi(data);
    },
    async update(id: string, input: WorkOrderInput): Promise<WorkOrder> {
        const data = await apiClient.patch<WorkOrderApi>(
            `/work-orders/${id}`,
            toApi(input),
        );
        return fromApi(data);
    },
    async remove(id: string): Promise<void> {
        await apiClient.delete(`/work-orders/${id}`);
    },
    async setStatus(id: string, status: WorkOrderStatus): Promise<WorkOrder> {
        const data = await apiClient.patch<WorkOrderApi>(
            `/work-orders/${id}/status`,
            { status },
        );
        return fromApi(data);
    },
    async assign(id: string, technicianName: string): Promise<WorkOrder> {
        const technicianId = resolveTechnicianId(technicianName);
        const data = await apiClient.patch<WorkOrderApi>(
            `/work-orders/${id}/assign`,
            { technicianId },
        );
        return fromApi(data);
    },
    async accept(id: string): Promise<WorkOrder> {
        const data = await apiClient.patch<WorkOrderApi>(
            `/work-orders/${id}/accept`,
        );
        return fromApi(data);
    },
    async getDetail(id: string): Promise<WorkOrderDetail> {
        const d = await apiClient.get<WorkOrderDetailApi>(
            `/work-orders/${id}/detail`,
        );
        return detailFromApi(d);
    },
};

// ---- Detail mapping --------------------------------------------------------

type WorkOrderEventApi = {
    id: string;
    type: string;
    fromValue?: string | null;
    toValue?: string | null;
    note?: string | null;
    actorName?: string | null;
    actorRole?: string | null;
    createdAt: string;
};

type WorkOrderDetailApi = WorkOrderApi & {
    customer?: {
        name: string;
        city?: string | null;
        address?: string | null;
        locations?: {
            name: string;
            address?: string | null;
            city?: string | null;
            deliveryPoints?: { name: string }[];
        }[];
    } | null;
    technician?: {
        name: string;
        role?: string | null;
        region?: string | null;
        department?: string | null;
        email?: string | null;
        phone?: string | null;
        rating?: number | null;
    } | null;
    site?: { name: string; address?: string | null; city?: string | null } | null;
    operatorName?: string | null;
    dispatcherName?: string | null;
    events?: WorkOrderEventApi[];
};

function eventFromApi(e: WorkOrderEventApi): WorkOrderEvent {
    return {
        id: String(e.id),
        type: e.type,
        from: e.fromValue ?? undefined,
        to: e.toValue ?? undefined,
        note: e.note ?? undefined,
        actorName: e.actorName ?? undefined,
        actorRole: e.actorRole ?? undefined,
        createdAt: e.createdAt,
    };
}

function detailFromApi(d: WorkOrderDetailApi): WorkOrderDetail {
    const tech = d.technician;
    return {
        id: String(d.id),
        status: d.status as WorkOrderStatus,
        priority: d.priority as WorkOrderPriority,
        serviceType: d.serviceType ?? undefined,
        location: d.location ?? undefined,
        description: d.description ?? undefined,
        due: d.due,
        scheduledDate: d.scheduledDate ?? undefined,
        accepted: d.accepted,
        createdAt: d.createdAt ?? undefined,
        contactName: d.contactName ?? undefined,
        contactPhone: d.contactPhone ?? undefined,
        contactEmail: d.contactEmail ?? undefined,
        customerName: d.customer?.name ?? undefined,
        customerCity: d.customer?.city ?? undefined,
        customerAddress: d.customer?.address ?? undefined,
        deliveryPoints: (d.customer?.locations ?? []).flatMap((l) =>
            (l.deliveryPoints ?? []).map((dp) => dp.name),
        ),
        site: d.site
            ? {
                  name: d.site.name,
                  address: d.site.address ?? undefined,
                  city: d.site.city ?? undefined,
              }
            : undefined,
        technician: tech
            ? {
                  name: tech.name,
                  role: tech.role ?? undefined,
                  region: tech.region ?? undefined,
                  department: tech.department ?? undefined,
                  email: tech.email ?? undefined,
                  phone: tech.phone ?? undefined,
                  rating: tech.rating ?? undefined,
              }
            : undefined,
        operatorName: d.operatorName ?? undefined,
        dispatcherName: d.dispatcherName ?? undefined,
        events: (d.events ?? []).map(eventFromApi),
    };
}
