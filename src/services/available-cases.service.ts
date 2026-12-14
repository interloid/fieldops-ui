import { apiClient } from './api-client';

/** An open case an operator may service, from /service-cases/available. */
export type AvailableCase = {
    id: string;
    caseNo?: string;
    subject: string;
    description: string;
    serviceType: string;
    priority: string;
    location: string;
    status: string;
    category?: string;
    customerName?: string;
    interestedOperatorIds: string[];
    workOrderId?: string;
    workOrderNo?: string;
    createdAt: string;
};

type AvailableCaseApi = {
    id: string;
    caseNo?: string;
    subject: string;
    description: string;
    serviceType: string;
    priority: string;
    location: string;
    status: string;
    category?: string | null;
    customer?: { name: string } | null;
    interestedOperatorIds?: string[];
    workOrderId?: string | null;
    workOrder?: { workOrderNo: string } | null;
    createdAt: string;
};

function fromApi(c: AvailableCaseApi): AvailableCase {
    return {
        id: String(c.id),
        caseNo: c.caseNo,
        subject: c.subject,
        description: c.description,
        serviceType: c.serviceType,
        priority: c.priority,
        location: c.location,
        status: c.status,
        category: c.category ?? undefined,
        customerName: c.customer?.name ?? undefined,
        interestedOperatorIds: c.interestedOperatorIds ?? [],
        workOrderId: c.workOrderId != null ? String(c.workOrderId) : undefined,
        workOrderNo: c.workOrder?.workOrderNo,
        createdAt: (c.createdAt ?? '').slice(0, 10),
    };
}

export const availableCasesService = {
    async list(): Promise<AvailableCase[]> {
        const data = await apiClient.get<AvailableCaseApi[]>(
            '/service-cases/available',
        );
        return data.map(fromApi);
    },
    async listAssigned(): Promise<AvailableCase[]> {
        const data = await apiClient.get<AvailableCaseApi[]>(
            '/service-cases/assigned',
        );
        return data.map(fromApi);
    },
    async expressInterest(id: string): Promise<AvailableCase> {
        const data = await apiClient.post<AvailableCaseApi>(
            `/service-cases/${id}/interest`,
            {},
        );
        return fromApi(data);
    },
};
