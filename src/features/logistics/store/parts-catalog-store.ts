import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import {
    partSeed,
    type PartCategory,
    type StorageLocation,
} from '@/features/inventory/data/inventory';

export type CatalogPart = {
    id: string;
    name: string;
    sku: string;
    oemNumber: string;
    category: PartCategory;
    supplier: string;
    location: StorageLocation;
    quantity: number;
    reorderLevel: number;
    unitPrice: number;
    leadTimeDays: number;
    compatibleAssets: string[];
    preferredVendorCode: string;
};

const SEED_CATALOG: CatalogPart[] = partSeed.map((p, idx) => ({
    id: p.id,
    name: p.name,
    sku: p.sku,
    oemNumber: `OEM-${p.sku}`,
    category: p.category,
    supplier: p.supplier ?? 'FieldOps Approved',
    location: p.location,
    quantity: p.quantity,
    reorderLevel: p.reorderLevel,
    unitPrice: p.unitPrice,
    leadTimeDays: [2, 5, 3, 4, 2, 7, 1][idx % 7],
    compatibleAssets:
        p.category === 'Filters' || p.category === 'Compressors' || p.category === 'Refrigerant'
            ? ['HVAC', 'Chiller', 'RTU']
            : p.category === 'Pumps'
              ? ['Pump', 'Boiler']
              : ['Electrical', 'Generator', 'General'],
    preferredVendorCode: `VND-${100 + idx}`,
}));

type PartsCatalogState = {
    items: CatalogPart[];
    addPart: (input: Omit<CatalogPart, 'id'>) => void;
    reorderPart: (id: string, qty: number) => void;
    removePart: (id: string) => void;
};

export const usePartsCatalogStore = create<PartsCatalogState>()(
    persist(
        (set) => ({
            items: SEED_CATALOG,
            addPart: (input) => {
                const created: CatalogPart = {
                    ...input,
                    id: `P-${Math.floor(100 + Math.random() * 900)}`,
                };
                set((state) => ({ items: [created, ...state.items] }));
            },
            reorderPart: (id, qty) => {
                set((state) => ({
                    items: state.items.map((p) =>
                        p.id === id ? { ...p, quantity: p.quantity + qty } : p,
                    ),
                }));
            },
            removePart: (id) => {
                set((state) => ({
                    items: state.items.filter((p) => p.id !== id),
                }));
            },
        }),
        { name: 'fieldops-parts-catalog-v1' },
    ),
);
