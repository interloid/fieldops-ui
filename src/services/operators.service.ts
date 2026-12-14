import {
    type Operator,
    type OperatorFormInput,
    type OperatorStatus,
    type ServiceArea,
} from '@/features/operators/data/operators';

import { apiClient } from './api-client';

type ServiceAreaApi = {
    id: string;
    category: string;
    region?: string | null;
    postalPrefix?: string | null;
    lat?: number | null;
    lng?: number | null;
    radiusKm?: number | null;
};

type OperatorApi = {
    id: string;
    name: string;
    categories: string[];
    status: string;
    contactName?: string | null;
    email?: string | null;
    phone?: string | null;
    rating: number;
    region?: string | null;
    tenantOrganizationId?: string | null;
    serviceAreas: ServiceAreaApi[];
};

export type ServiceAreaInput = {
    category: string;
    region?: string;
    postalPrefix?: string;
    lat?: number;
    lng?: number;
    radiusKm?: number;
};

export type { OperatorFormInput as OperatorInput };

function areaFromApi(a: ServiceAreaApi): ServiceArea {
    return {
        id: String(a.id),
        category: a.category,
        region: a.region ?? undefined,
        postalPrefix: a.postalPrefix ?? undefined,
        lat: a.lat ?? undefined,
        lng: a.lng ?? undefined,
        radiusKm: a.radiusKm ?? undefined,
    };
}

function fromApi(o: OperatorApi): Operator {
    return {
        id: String(o.id),
        name: o.name,
        categories: o.categories,
        status: o.status as OperatorStatus,
        contactName: o.contactName ?? undefined,
        email: o.email ?? undefined,
        phone: o.phone ?? undefined,
        rating: o.rating,
        region: o.region ?? undefined,
        tenantOrganizationId: o.tenantOrganizationId ?? undefined,
        serviceAreas: o.serviceAreas.map(areaFromApi),
    };
}

function toApi(input: OperatorFormInput) {
    return {
        name: input.name,
        categories: input.categories,
        status: input.status,
        contactName: input.contactName || undefined,
        email: input.email || undefined,
        phone: input.phone || undefined,
        region: input.region || undefined,
    };
}

export const operatorsService = {
    async list(): Promise<Operator[]> {
        const data = await apiClient.get<OperatorApi[]>('/operators');
        return data.map(fromApi);
    },
    async create(input: OperatorFormInput): Promise<Operator> {
        const data = await apiClient.post<OperatorApi>('/operators', toApi(input));
        return fromApi(data);
    },
    async update(id: string, input: OperatorFormInput): Promise<Operator> {
        const data = await apiClient.patch<OperatorApi>(
            `/operators/${id}`,
            toApi(input),
        );
        return fromApi(data);
    },
    async remove(id: string): Promise<void> {
        await apiClient.delete(`/operators/${id}`);
    },
    async addServiceArea(
        operatorId: string,
        input: ServiceAreaInput,
    ): Promise<ServiceArea> {
        const data = await apiClient.post<ServiceAreaApi>(
            `/operators/${operatorId}/service-areas`,
            input,
        );
        return areaFromApi(data);
    },
    async removeServiceArea(areaId: string): Promise<void> {
        await apiClient.delete(`/operators/service-areas/${areaId}`);
    },
};
