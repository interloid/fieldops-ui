import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ContractTier = 'Platinum 24/7' | 'Gold Business' | 'Silver Standard';
export type ContractStatus = 'Active' | 'Expiring Soon' | 'Expired' | 'Draft';

export type ServiceContract = {
    id: string;
    contractNo: string;
    customer: string;
    title: string;
    tier: ContractTier;
    status: ContractStatus;
    annualValue: number;
    billingCycle: 'Monthly' | 'Quarterly' | 'Annual';
    startDate: string;
    endDate: string;
    autoRenew: boolean;
    coveredAssets: string[];
    partsDiscountPct: number;
    laborRatePerHr: number;
    slaResponseTarget: string;
};

const SEED_CONTRACTS: ServiceContract[] = [
    {
        id: 'CTR-01',
        contractNo: 'MSA-2026-001',
        customer: 'Pepsi',
        title: 'National Bottling HVAC & Chiller Maintenance',
        tier: 'Platinum 24/7',
        status: 'Active',
        annualValue: 84000,
        billingCycle: 'Quarterly',
        startDate: '2026-01-01',
        endDate: '2027-12-31',
        autoRenew: true,
        coveredAssets: ['Carrier Chiller 30XA', 'Andheri Cold Room Evaporators'],
        partsDiscountPct: 15,
        laborRatePerHr: 95,
        slaResponseTarget: '30 mins (Critical) / 2 hrs (High)',
    },
    {
        id: 'CTR-02',
        contractNo: 'MSA-2026-002',
        customer: 'Coca-Cola',
        title: 'Whitefield Compressor & Pneumatics SLA',
        tier: 'Platinum 24/7',
        status: 'Active',
        annualValue: 62500,
        billingCycle: 'Annual',
        startDate: '2026-03-01',
        endDate: '2027-02-28',
        autoRenew: true,
        coveredAssets: ['Atlas Air Compressor', 'Line-2 Air Dryers'],
        partsDiscountPct: 12,
        laborRatePerHr: 98,
        slaResponseTarget: '45 mins (Critical) / 3 hrs (High)',
    },
    {
        id: 'CTR-03',
        contractNo: 'MSA-2025-019',
        customer: 'Nestle',
        title: 'Gurgaon Distribution Rooftop Climate Plan',
        tier: 'Gold Business',
        status: 'Expiring Soon',
        annualValue: 38000,
        billingCycle: 'Quarterly',
        startDate: '2025-12-15',
        endDate: '2026-12-15',
        autoRenew: false,
        coveredAssets: ['Daikin Rooftop Unit'],
        partsDiscountPct: 10,
        laborRatePerHr: 110,
        slaResponseTarget: '2 hrs (Critical) / 4 hrs (High)',
    },
    {
        id: 'CTR-04',
        contractNo: 'MSA-2026-007',
        customer: 'Unilever',
        title: 'Pune Campus Preventive Climate Agreement',
        tier: 'Gold Business',
        status: 'Active',
        annualValue: 29400,
        billingCycle: 'Monthly',
        startDate: '2026-05-01',
        endDate: '2027-04-30',
        autoRenew: true,
        coveredAssets: ['Trane Heat Pump', 'Server Room Precision Cooling'],
        partsDiscountPct: 10,
        laborRatePerHr: 105,
        slaResponseTarget: '2 hrs (Critical) / 6 hrs (High)',
    },
    {
        id: 'CTR-05',
        contractNo: 'MSA-2025-011',
        customer: 'Amazon',
        title: 'HYD-1 Pump House & Utilities Support',
        tier: 'Silver Standard',
        status: 'Expiring Soon',
        annualValue: 22000,
        billingCycle: 'Annual',
        startDate: '2025-12-20',
        endDate: '2026-12-20',
        autoRenew: true,
        coveredAssets: ['Grundfos Water Pump'],
        partsDiscountPct: 5,
        laborRatePerHr: 120,
        slaResponseTarget: '4 hrs (Critical) / 8 hrs (High)',
    },
];

type ContractsState = {
    items: ServiceContract[];
    addContract: (input: Omit<ServiceContract, 'id' | 'contractNo'>) => void;
    renewContract: (id: string) => void;
    toggleAutoRenew: (id: string) => void;
    removeContract: (id: string) => void;
};

export const useContractsStore = create<ContractsState>()(
    persist(
        (set) => ({
            items: SEED_CONTRACTS,
            addContract: (input) => {
                const num = Math.floor(100 + Math.random() * 899);
                const created: ServiceContract = {
                    ...input,
                    id: `CTR-${num}`,
                    contractNo: `MSA-2026-${num}`,
                };
                set((state) => ({ items: [created, ...state.items] }));
            },
            renewContract: (id) => {
                set((state) => ({
                    items: state.items.map((c) => {
                        if (c.id !== id) return c;
                        const end = new Date(c.endDate);
                        end.setFullYear((Number.isNaN(end.getTime()) ? 2026 : end.getFullYear()) + 1);
                        return {
                            ...c,
                            status: 'Active',
                            endDate: end.toISOString().slice(0, 10),
                        };
                    }),
                }));
            },
            toggleAutoRenew: (id) => {
                set((state) => ({
                    items: state.items.map((c) =>
                        c.id === id ? { ...c, autoRenew: !c.autoRenew } : c,
                    ),
                }));
            },
            removeContract: (id) => {
                set((state) => ({
                    items: state.items.filter((c) => c.id !== id),
                }));
            },
        }),
        { name: 'fieldops-contracts-v1' },
    ),
);
