import type {
    Asset,
    AssetStatus,
    AssetWarranty,
    AssetCategory,
} from '@/features/assets/data/assets';
import type { Customer } from '@/features/customers/data/customers';
import { useCustomersStore } from '@/store/customers-store';

import { apiClient } from './api-client';

/** Raw asset shape returned by the NestJS API (numeric ids, nullable optionals). */
type AssetApi = {
    id: string;
    name: string;
    serial: string;
    customerId?: string | null;
    health: number;
    warranty: string;
    status: string;
    category?: string | null;
    manufacturer?: string | null;
    model?: string | null;
    location?: string | null;
    purchaseDate?: string | null;
    lastServiceDate?: string | null;
    nextServiceDate?: string | null;
    notes?: string | null;
    photoUrl?: string | null;
    locationId?: string | null;
    deliveryPointId?: string | null;
    customer?: ({ name: string } & Partial<Customer>) | null;
    site?: { name: string } | null;
    deliveryPoint?: { name: string } | null;
};

export type AssetInput = Omit<Asset, 'id'>;

/** Maps an API record to the frontend Asset (numeric ids -> string, nulls -> undefined). */
function fromApi(a: AssetApi): Asset {
    return {
        id: String(a.id),
        name: a.name,
        serial: a.serial,
        customer: a.customer?.name ?? '',
        health: a.health,
        warranty: a.warranty as AssetWarranty,
        status: a.status as AssetStatus,
        category: (a.category ?? undefined) as AssetCategory | undefined,
        manufacturer: a.manufacturer ?? undefined,
        model: a.model ?? undefined,
        location: a.location ?? undefined,
        purchaseDate: a.purchaseDate ?? undefined,
        lastServiceDate: a.lastServiceDate ?? undefined,
        nextServiceDate: a.nextServiceDate ?? undefined,
        notes: a.notes ?? undefined,
        photoUrl: a.photoUrl ?? undefined,
        locationId: a.locationId != null ? String(a.locationId) : undefined,
        deliveryPointId:
            a.deliveryPointId != null ? String(a.deliveryPointId) : undefined,
        customerDetails: a.customer ? { ...a.customer } : undefined,
    };
}

/** Converts names/string-ids to numeric FK ids and strips empty optionals. */
function toApi(input: AssetInput) {
    const customer = useCustomersStore
        .getState()
        .items.find((c) => c.name === input.customer);

    return {
        name: input.name,
        serial: input.serial,
        customerId: customer ? Number(customer.id) : undefined,
        health: input.health,
        warranty: input.warranty,
        status: input.status,
        category: input.category || undefined,
        manufacturer: input.manufacturer || undefined,
        model: input.model || undefined,
        location: input.location || undefined,
        purchaseDate: input.purchaseDate || undefined,
        lastServiceDate: input.lastServiceDate || undefined,
        nextServiceDate: input.nextServiceDate || undefined,
        notes: input.notes || undefined,
        photoUrl: input.photoUrl || undefined,
        locationId: input.locationId ? Number(input.locationId) : undefined,
        deliveryPointId: input.deliveryPointId
            ? Number(input.deliveryPointId)
            : undefined,
    };
}

export const assetsService = {
    async list(params?: { include?: string }): Promise<Asset[]> {
        const query = params?.include
            ? `?include=${encodeURIComponent(params.include)}`
            : '';
        const data = await apiClient.get<AssetApi[]>(`/assets${query}`);
        return data.map(fromApi);
    },
    async create(input: AssetInput): Promise<Asset> {
        const data = await apiClient.post<AssetApi>('/assets', toApi(input));
        return fromApi(data);
    },
    async update(id: string, input: AssetInput): Promise<Asset> {
        const data = await apiClient.patch<AssetApi>(
            `/assets/${id}`,
            toApi(input),
        );
        return fromApi(data);
    },
    async remove(id: string): Promise<void> {
        await apiClient.delete(`/assets/${id}`);
    },
};
