import { apiClient } from './api-client';

export type OrgLocation = {
    id: string;
    type: string; // hq | warehouse | customer_site
    name: string;
    address?: string;
    city?: string;
    customerName?: string;
    lat?: number;
    lng?: number;
};

type LocationApi = {
    id: string;
    type: string;
    name: string;
    address?: string | null;
    city?: string | null;
    lat?: number | null;
    lng?: number | null;
    customer?: { name: string } | null;
};

function fromApi(l: LocationApi): OrgLocation {
    return {
        id: String(l.id),
        type: l.type,
        name: l.name,
        address: l.address ?? undefined,
        city: l.city ?? undefined,
        customerName: l.customer?.name ?? undefined,
        lat: l.lat ?? undefined,
        lng: l.lng ?? undefined,
    };
}

export const locationsService = {
    async list(): Promise<OrgLocation[]> {
        const data = await apiClient.get<LocationApi[]>('/locations');
        return data.map(fromApi);
    },
    async update(
        id: string,
        input: { name?: string; address?: string; city?: string },
    ): Promise<OrgLocation> {
        const data = await apiClient.patch<LocationApi>(`/locations/${id}`, input);
        return fromApi(data);
    },
    async create(
        input: { name: string; type?: string; address?: string; city?: string },
    ): Promise<OrgLocation> {
        const data = await apiClient.post<LocationApi>('/locations', input);
        return fromApi(data);
    },
    async delete(id: string): Promise<void> {
        await apiClient.delete(`/locations/${id}`);
    },
};
