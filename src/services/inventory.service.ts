import type { Part } from '@/features/inventory/data/inventory';

import { apiClient } from './api-client';

/** Raw part shape returned by the NestJS API (numeric id, nullable optionals). */
type PartApi = {
    id: string;
    name: string;
    sku: string;
    category: string;
    location: string;
    quantity: number;
    reorderLevel: number;
    unitPrice: number;
    supplier?: string | null;
};

export type PartInput = Omit<Part, 'id'>;

/** Maps an API record to the frontend Part (numeric id -> string, nulls -> undefined). */
function fromApi(p: PartApi): Part {
    return {
        id: String(p.id),
        name: p.name,
        sku: p.sku,
        category: p.category as Part['category'],
        location: p.location as Part['location'],
        quantity: p.quantity,
        reorderLevel: p.reorderLevel,
        unitPrice: p.unitPrice,
        supplier: p.supplier ?? undefined,
    };
}

/** Strips empty-string optionals so the API receives clean payloads. */
function toApi(input: PartInput) {
    return {
        name: input.name,
        sku: input.sku,
        category: input.category,
        location: input.location,
        quantity: input.quantity,
        reorderLevel: input.reorderLevel,
        unitPrice: input.unitPrice,
        supplier: input.supplier || undefined,
    };
}

export const inventoryService = {
    async list(): Promise<Part[]> {
        const data = await apiClient.get<PartApi[]>('/parts');
        return data.map(fromApi);
    },
    async create(input: PartInput): Promise<Part> {
        const data = await apiClient.post<PartApi>('/parts', toApi(input));
        return fromApi(data);
    },
    async update(id: string, input: PartInput): Promise<Part> {
        const data = await apiClient.patch<PartApi>(
            `/parts/${id}`,
            toApi(input),
        );
        return fromApi(data);
    },
    async remove(id: string): Promise<void> {
        await apiClient.delete(`/parts/${id}`);
    },
    async adjustQuantity(id: string, delta: number): Promise<Part> {
        const data = await apiClient.patch<PartApi>(`/parts/${id}/adjust`, {
            delta,
        });
        return fromApi(data);
    },
};
