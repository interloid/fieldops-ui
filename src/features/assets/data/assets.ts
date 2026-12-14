import { z } from 'zod';
import type { Customer } from '@/features/customers/data/customers';

export const ASSET_STATUSES = [
    'Operational',
    'Maintenance',
    'Out of Service',
] as const;

export const ASSET_WARRANTIES = [
    'Active',
    'Expiring Soon',
    'Expired',
] as const;

export const ASSET_CATEGORIES = [
    'HVAC',
    'Compressor',
    'Pump',
    'Generator',
    'Electrical',
    'Other',
] as const;

export type AssetStatus = (typeof ASSET_STATUSES)[number];
export type AssetWarranty = (typeof ASSET_WARRANTIES)[number];
export type AssetCategory = (typeof ASSET_CATEGORIES)[number];

export type Asset = {
    id: string;
    name: string;
    serial: string;
    customer: string;
    health: number;
    warranty: AssetWarranty;
    status: AssetStatus;
    // Extended (enterprise) fields
    category?: AssetCategory;
    manufacturer?: string;
    model?: string;
    location?: string;
    purchaseDate?: string;
    lastServiceDate?: string;
    nextServiceDate?: string;
    notes?: string;
    /** Photo of the equipment — URL or app-local path. Falls back to a
     *  category illustration when absent. */
    photoUrl?: string;
    // Place hierarchy — links to a customer location & delivery point
    locationId?: string;
    deliveryPointId?: string;
    customerDetails?: Partial<Customer>;
};

export const assetFormSchema = z.object({
    name: z.string().min(2, 'Asset name is required'),
    category: z.enum(ASSET_CATEGORIES),
    serial: z.string().min(2, 'Serial number is required'),
    customer: z.string().min(2, 'Select a customer'),
    locationId: z.string().optional().or(z.literal('')),
    deliveryPointId: z.string().optional().or(z.literal('')),
    manufacturer: z.string().optional().or(z.literal('')),
    model: z.string().optional().or(z.literal('')),
    health: z.number().min(0).max(100, 'Health is 0–100'),
    warranty: z.enum(ASSET_WARRANTIES),
    status: z.enum(ASSET_STATUSES),
    purchaseDate: z.string().optional().or(z.literal('')),
    lastServiceDate: z.string().optional().or(z.literal('')),
    nextServiceDate: z.string().optional().or(z.literal('')),
    notes: z.string().optional().or(z.literal('')),
    photoUrl: z.string().optional().or(z.literal('')),
});

export type AssetFormInput = z.infer<typeof assetFormSchema>;

/** Bundled illustration used when an asset has no photo of its own. */
export function assetPhoto(asset: Pick<Asset, 'photoUrl' | 'category'>): string {
    if (asset.photoUrl) return asset.photoUrl;
    const category = (asset.category ?? 'Other').toLowerCase();
    return `/assets/${category}.svg`;
}

/** Visual treatment per category for the asset detail view. */
export const categoryVisuals: Record<
    AssetCategory,
    { gradient: string; emoji: string }
> = {
    HVAC: { gradient: 'linear-gradient(135deg,#0ea5e9,#2563eb)', emoji: '❄️' },
    Compressor: { gradient: 'linear-gradient(135deg,#6366f1,#8b5cf6)', emoji: '🛠️' },
    Pump: { gradient: 'linear-gradient(135deg,#0891b2,#06b6d4)', emoji: '💧' },
    Generator: { gradient: 'linear-gradient(135deg,#f59e0b,#ef4444)', emoji: '⚡' },
    Electrical: { gradient: 'linear-gradient(135deg,#eab308,#f97316)', emoji: '🔌' },
    Other: { gradient: 'linear-gradient(135deg,#0b525b,#009797)', emoji: '📦' },
};

export const assetSeed: Asset[] = [
    { id: 'A-01', name: 'Carrier Chiller 30XA', serial: 'SN-48201', customer: 'Pepsi', health: 92, warranty: 'Active', status: 'Operational', category: 'HVAC', manufacturer: 'Carrier', model: '30XA-1002', location: 'Plant A — Roof', purchaseDate: '2023-01-10', lastServiceDate: '2026-05-02', nextServiceDate: '2026-08-02', locationId: 'C-01-L1', deliveryPointId: 'C-01-L1-D3' },
    { id: 'A-02', name: 'Daikin Rooftop Unit', serial: 'SN-77310', customer: 'Nestle', health: 64, warranty: 'Active', status: 'Maintenance', category: 'HVAC', manufacturer: 'Daikin', model: 'RTU-220', location: 'Warehouse 3', purchaseDate: '2022-06-18', lastServiceDate: '2026-04-12', nextServiceDate: '2026-07-12', locationId: 'C-02-L1', deliveryPointId: 'C-02-L1-D1' },
    { id: 'A-03', name: 'Atlas Air Compressor', serial: 'SN-19042', customer: 'Coca-Cola', health: 31, warranty: 'Expired', status: 'Out of Service', category: 'Compressor', manufacturer: 'Atlas Copco', model: 'GA-37', location: 'Bottling Line 2', purchaseDate: '2019-09-01', lastServiceDate: '2026-02-20', nextServiceDate: '2026-06-20', locationId: 'C-03-L1', deliveryPointId: 'C-03-L1-D2' },
    { id: 'A-04', name: 'Trane Heat Pump', serial: 'SN-55128', customer: 'Unilever', health: 85, warranty: 'Active', status: 'Operational', category: 'HVAC', manufacturer: 'Trane', model: 'XR16', location: 'Office Block B', purchaseDate: '2023-11-05', lastServiceDate: '2026-05-15', nextServiceDate: '2026-08-15', locationId: 'C-04-L1', deliveryPointId: 'C-04-L1-D1' },
    { id: 'A-05', name: 'Grundfos Water Pump', serial: 'SN-30911', customer: 'Amazon', health: 58, warranty: 'Expiring Soon', status: 'Maintenance', category: 'Pump', manufacturer: 'Grundfos', model: 'CR-15', location: 'Fulfillment Center 1', purchaseDate: '2021-03-22', lastServiceDate: '2026-03-30', nextServiceDate: '2026-06-30', locationId: 'C-05-L1', deliveryPointId: 'C-05-L1-D2' },
];
