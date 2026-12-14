import {
    type CaseFormInput,
    type CaseStatus,
    type InterestedOperator,
    type ServiceCase,
} from '@/features/cases/data/cases';
import {
    SERVICE_TYPES,
    WORK_ORDER_PRIORITIES,
} from '@/features/work-orders/data/work-orders';
import { useCustomersStore } from '@/store/customers-store';
import type { HistoryEvent } from '@/features/shared/history/event-timeline';

import { apiClient } from './api-client';

/** Raw service case shape returned by the NestJS API (numeric id, nullable optionals). */
type ServiceCaseApi = {
    id?: string;
    caseNo: string;
    customerId?: string | null;
    subject: string;
    description: string;
    serviceType: string;
    priority: string;
    location: string;
    status: string;
    workOrderId?: string | null;
    workOrder?: { workOrderNo: string } | null;
    interestedOperatorIds?: string[];
    assignedOperatorOrgId?: string | null;
    createdAt: string;
    customer?: { name: string } | null;
};

export type { CaseFormInput };

/** Maps an API record to the frontend ServiceCase (numeric ids -> string, nulls -> undefined). */
function fromApi(c: ServiceCaseApi): ServiceCase {
    const resolvedCustomerName =
        c.customer?.name ??
        (c.customerId
            ? useCustomersStore
                  .getState()
                  .items.find((cust) => cust.id === c.customerId)?.name
            : undefined) ??
        '';
    return {
        id: String(c.id),
        caseNo: c.caseNo,
        customerName: resolvedCustomerName,
        subject: c.subject,
        description: c.description,
        serviceType: c.serviceType as (typeof SERVICE_TYPES)[number],
        priority: c.priority as (typeof WORK_ORDER_PRIORITIES)[number],
        location: c.location,
        status: c.status as CaseStatus,
        createdAt: (c.createdAt ?? '').slice(0, 10),
        workOrderId: c.workOrderId != null ? String(c.workOrderId) : undefined,
        workOrderNo: c.workOrder?.workOrderNo,
        interestedOperatorIds: c.interestedOperatorIds ?? [],
        assignedOperatorOrgId: c.assignedOperatorOrgId ?? undefined,
    };
}

export const casesService = {
    async list(): Promise<ServiceCase[]> {
        const data = await apiClient.get<ServiceCaseApi[]>('/service-cases');
        return data.map(fromApi);
    },
    async create(
        customerName: string,
        input: CaseFormInput,
    ): Promise<ServiceCase> {
        const customer = useCustomersStore
            .getState()
            .items.find((c) => c.name === customerName);
        const data = await apiClient.post<ServiceCaseApi>('/service-cases', {
            subject: input.subject,
            description: input.description,
            serviceType: input.serviceType,
            priority: input.priority,
            location: input.location,
            customerId: customer?.id ?? undefined,
            preferredOperatorId: input.preferredOperator || undefined,
            status: 'New',
        });
        return fromApi(data);
    },
    async update(
        id: string,
        input: Partial<CaseFormInput>,
    ): Promise<ServiceCase> {
        const data = await apiClient.patch<ServiceCaseApi>(
            `/service-cases/${id}`,
            {
                subject: input.subject,
                description: input.description,
                serviceType: input.serviceType,
                priority: input.priority,
                location: input.location,
            },
        );
        return fromApi(data);
    },
    async setStatus(id: string, status: CaseStatus): Promise<ServiceCase> {
        const data = await apiClient.patch<ServiceCaseApi>(
            `/service-cases/${id}/status`,
            { status },
        );
        return fromApi(data);
    },
    async convert(id: string): Promise<ServiceCase> {
        const data = await apiClient.post<ServiceCaseApi>(
            `/service-cases/${id}/convert`,
            {},
        );
        return fromApi(data);
    },
    async remove(id: string): Promise<void> {
        await apiClient.delete(`/service-cases/${id}`);
    },
    async assignableOperators(id: string): Promise<InterestedOperator[]> {
        const data = await apiClient.get<
            {
                id: string;
                name: string;
                region?: string | null;
                interested?: boolean;
            }[]
        >(`/service-cases/${id}/assignable-operators`);
        return data.map((o) => ({
            orgId: o.id,
            name: o.name,
            region: o.region ?? undefined,
            interested: o.interested ?? false,
        }));
    },
    async assignOperator(id: string, operatorOrgId: string): Promise<ServiceCase> {
        const data = await apiClient.post<ServiceCaseApi>(
            `/service-cases/${id}/assign-operator`,
            { operatorOrgId },
        );
        return fromApi(data);
    },
    async getDetail(id: string): Promise<CaseDetail> {
        const d = await apiClient.get<CaseDetailApi>(
            `/service-cases/${id}/detail`,
        );
        return {
            id: String(d.id),
            caseNo: d.caseNo,
            subject: d.subject,
            description: d.description,
            serviceType: d.serviceType,
            priority: d.priority,
            location: d.location,
            status: d.status as CaseStatus,
            category: d.category ?? undefined,
            customerName: d.customer?.name ?? undefined,
            operatorName: d.operatorName ?? undefined,
            workOrderId: d.workOrderId != null ? String(d.workOrderId) : undefined,
            workOrderNo: d.workOrder?.workOrderNo,
            createdAt: (d.createdAt ?? '').slice(0, 10),
            events: (d.events ?? []).map((e) => ({
                id: String(e.id),
                type: e.type,
                from: e.fromValue ?? undefined,
                to: e.toValue ?? undefined,
                note: e.note ?? undefined,
                actorName: e.actorName ?? undefined,
                actorRole: e.actorRole ?? undefined,
                createdAt: e.createdAt,
            })),
        };
    },
};

// ---- Detail (with history) -------------------------------------------------

export type CaseDetail = {
    id: string;
    caseNo: string;
    subject: string;
    description: string;
    serviceType: string;
    priority: string;
    location: string;
    status: CaseStatus;
    category?: string;
    customerName?: string;
    operatorName?: string;
    workOrderId?: string;
    workOrderNo?: string | null;
    createdAt: string;
    events: HistoryEvent[];
};

type CaseEventApi = {
    id: string;
    type: string;
    fromValue?: string | null;
    toValue?: string | null;
    note?: string | null;
    actorName?: string | null;
    actorRole?: string | null;
    createdAt: string;
};

type CaseDetailApi = ServiceCaseApi & {
    category?: string | null;
    assignedOperatorOrgId?: string | null;
    operatorName?: string | null;
    events?: CaseEventApi[];
};
