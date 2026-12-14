import { z } from 'zod';

export const PART_CATEGORIES = [
    'Filters',
    'Compressors',
    'Electrical',
    'Pumps',
    'Refrigerant',
    'Tools',
    'Hardware',
] as const;

export const STORAGE_LOCATIONS = [
    'Warehouse A',
    'Warehouse B',
    'Van 1',
    'Van 2',
    'Central Store',
] as const;

export type PartCategory = (typeof PART_CATEGORIES)[number];
export type StorageLocation = (typeof STORAGE_LOCATIONS)[number];
export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

export type Part = {
    id: string;
    name: string;
    sku: string;
    category: PartCategory;
    location: StorageLocation;
    quantity: number;
    reorderLevel: number;
    unitPrice: number;
    supplier?: string;
};

export function stockStatus(part: Part): StockStatus {
    if (part.quantity === 0) return 'Out of Stock';
    if (part.quantity <= part.reorderLevel) return 'Low Stock';
    return 'In Stock';
}

export const partFormSchema = z.object({
    name: z.string().min(2, 'Part name is required'),
    sku: z.string().min(2, 'SKU is required'),
    category: z.enum(PART_CATEGORIES),
    location: z.enum(STORAGE_LOCATIONS),
    quantity: z.number().min(0, 'Cannot be negative'),
    reorderLevel: z.number().min(0, 'Cannot be negative'),
    unitPrice: z.number().min(0, 'Cannot be negative'),
    supplier: z.string().optional().or(z.literal('')),
});

export type PartFormInput = z.infer<typeof partFormSchema>;

export const partSeed: Part[] = [
    { id: 'P-01', name: 'HEPA Air Filter', sku: 'FLT-1001', category: 'Filters', location: 'Warehouse A', quantity: 120, reorderLevel: 40, unitPrice: 18.5, supplier: 'Carrier' },
    { id: 'P-02', name: 'Scroll Compressor 3T', sku: 'CMP-2042', category: 'Compressors', location: 'Warehouse B', quantity: 8, reorderLevel: 10, unitPrice: 420, supplier: 'Copeland' },
    { id: 'P-03', name: 'Contactor 40A', sku: 'ELC-3310', category: 'Electrical', location: 'Van 1', quantity: 0, reorderLevel: 15, unitPrice: 22, supplier: 'Schneider' },
    { id: 'P-04', name: 'Circulation Pump CR-5', sku: 'PMP-5512', category: 'Pumps', location: 'Warehouse A', quantity: 26, reorderLevel: 12, unitPrice: 180, supplier: 'Grundfos' },
    { id: 'P-05', name: 'R-410A Refrigerant', sku: 'REF-4410', category: 'Refrigerant', location: 'Central Store', quantity: 35, reorderLevel: 20, unitPrice: 95, supplier: 'Honeywell' },
    { id: 'P-06', name: 'Digital Manifold Gauge', sku: 'TLS-7781', category: 'Tools', location: 'Van 2', quantity: 6, reorderLevel: 8, unitPrice: 240, supplier: 'Fieldpiece' },
    { id: 'P-07', name: 'Mounting Bracket Kit', sku: 'HRD-9003', category: 'Hardware', location: 'Warehouse B', quantity: 210, reorderLevel: 50, unitPrice: 6.75, supplier: 'Generic' },
];
