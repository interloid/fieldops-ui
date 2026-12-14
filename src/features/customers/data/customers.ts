import { z } from 'zod';

export const CUSTOMER_STATUSES = ['Active', 'Prospect', 'Inactive'] as const;

export const CONTRACT_TYPES = ['Standard', 'Premium', 'Enterprise'] as const;

export const INDUSTRIES = [
    'Food & Beverage',
    'Manufacturing',
    'Retail',
    'Logistics',
    'Technology',
    'Healthcare',
] as const;

export type CustomerStatus = (typeof CUSTOMER_STATUSES)[number];
export type ContractType = (typeof CONTRACT_TYPES)[number];
export type Industry = (typeof INDUSTRIES)[number];

/** A single drop-off / service point within a customer location. */
export type DeliveryPoint = {
    id: string;
    name: string;
    contactName?: string | null;
    contactPhone?: string | null;
    instructions?: string | null;
};

/** A physical site belonging to a customer; may have many delivery points. */
export type CustomerLocation = {
    id: string;
    name: string;
    address: string;
    city: string;
    deliveryPoints: DeliveryPoint[];
};

export type Customer = {
    id: string;
    name: string;
    contactName: string;
    email: string;
    phone: string;
    industry: Industry;
    contractType: ContractType;
    status: CustomerStatus;
    city?: string;
    address?: string;
    logoUrl?: string;
    locations?: CustomerLocation[];
};

export const customerFormSchema = z.object({
    name: z.string().min(2, 'Company name is required'),
    industry: z.enum(INDUSTRIES),
    status: z.enum(CUSTOMER_STATUSES),
    contractType: z.enum(CONTRACT_TYPES),
    contactName: z.string().min(2, 'Primary contact is required'),
    email: z.string().email('Enter a valid email'),
    phone: z.string().min(6, 'Enter a valid phone number'),
    city: z.string().optional().or(z.literal('')),
    address: z.string().optional().or(z.literal('')),
    logoUrl: z.string().optional().or(z.literal('')),
});

export type CustomerFormInput = z.infer<typeof customerFormSchema>;

export const CUSTOMER_LOGOS: Record<string, string> = {
    'Pepsi': 'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=120&auto=format&fit=crop&q=80',
    'Nestle': 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=120&auto=format&fit=crop&q=80',
    'Coca-Cola': 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=120&auto=format&fit=crop&q=80',
    'Unilever': 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=120&auto=format&fit=crop&q=80',
    'Amazon': 'https://images.unsplash.com/photo-1523474253046-8cd2748b5fd2?w=120&auto=format&fit=crop&q=80',
    'Toyota': 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=120&auto=format&fit=crop&q=80',
    'IKEA': 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=120&auto=format&fit=crop&q=80',
    'Bosch': 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=120&auto=format&fit=crop&q=80',
};

export function getCustomerLogo(name?: string): string | undefined {
    if (!name) return undefined;
    return CUSTOMER_LOGOS[name];
}

export function findCustomerByName(
    customers: Customer[],
    name: string,
): Customer | undefined {
    return customers.find((c) => c.name === name);
}

export const customerSeed: Customer[] = [
    {
        id: 'C-01', name: 'Pepsi', contactName: 'Anita Desai', email: 'anita@pepsi.com', phone: '+91 98111 20001', industry: 'Food & Beverage', contractType: 'Enterprise', status: 'Active', city: 'Mumbai', logoUrl: CUSTOMER_LOGOS['Pepsi'],
        locations: [
            { id: 'C-01-L1', name: 'Andheri Bottling Plant', address: '12 MIDC Industrial Area', city: 'Mumbai', deliveryPoints: [{ id: 'C-01-L1-D1', name: 'Loading Dock A' }, { id: 'C-01-L1-D2', name: 'Cold Storage' }, { id: 'C-01-L1-D3', name: 'Rooftop Plant Room' }] },
            { id: 'C-01-L2', name: 'Pune Warehouse', address: '88 Hinjewadi Phase 2', city: 'Pune', deliveryPoints: [{ id: 'C-01-L2-D1', name: 'Bay 1' }, { id: 'C-01-L2-D2', name: 'Bay 2' }] },
        ],
    },
    {
        id: 'C-02', name: 'Nestle', contactName: 'Rohan Gupta', email: 'rohan@nestle.com', phone: '+91 98111 20002', industry: 'Food & Beverage', contractType: 'Premium', status: 'Active', city: 'Delhi', logoUrl: CUSTOMER_LOGOS['Nestle'],
        locations: [
            { id: 'C-02-L1', name: 'Gurgaon Distribution Center', address: '45 Udyog Vihar', city: 'Gurgaon', deliveryPoints: [{ id: 'C-02-L1-D1', name: 'Warehouse 3' }, { id: 'C-02-L1-D2', name: 'Chiller Unit' }] },
        ],
    },
    {
        id: 'C-03', name: 'Coca-Cola', contactName: 'Sara Khan', email: 'sara@coca-cola.com', phone: '+91 98111 20003', industry: 'Food & Beverage', contractType: 'Enterprise', status: 'Active', city: 'Bengaluru', logoUrl: CUSTOMER_LOGOS['Coca-Cola'],
        locations: [
            { id: 'C-03-L1', name: 'Whitefield Bottling Line', address: '21 ITPL Main Road', city: 'Bengaluru', deliveryPoints: [{ id: 'C-03-L1-D1', name: 'Bottling Line 2' }, { id: 'C-03-L1-D2', name: 'Compressor Room' }] },
        ],
    },
    {
        id: 'C-04', name: 'Unilever', contactName: 'Vikas Menon', email: 'vikas@unilever.com', phone: '+91 98111 20004', industry: 'Manufacturing', contractType: 'Premium', status: 'Active', city: 'Pune', logoUrl: CUSTOMER_LOGOS['Unilever'],
        locations: [
            { id: 'C-04-L1', name: 'Pune Office Campus', address: '7 Magarpatta City', city: 'Pune', deliveryPoints: [{ id: 'C-04-L1-D1', name: 'Office Block B' }, { id: 'C-04-L1-D2', name: 'Server Room' }] },
        ],
    },
    {
        id: 'C-05', name: 'Amazon', contactName: 'Neha Joshi', email: 'neha@amazon.com', phone: '+91 98111 20005', industry: 'Logistics', contractType: 'Enterprise', status: 'Active', city: 'Hyderabad', logoUrl: CUSTOMER_LOGOS['Amazon'],
        locations: [
            { id: 'C-05-L1', name: 'Fulfillment Center HYD-1', address: '3 Outer Ring Road', city: 'Hyderabad', deliveryPoints: [{ id: 'C-05-L1-D1', name: 'Inbound Dock' }, { id: 'C-05-L1-D2', name: 'Pump House' }] },
        ],
    },
    { id: 'C-06', name: 'Toyota', contactName: 'Sameer Patel', email: 'sameer@toyota.com', phone: '+91 98111 20006', industry: 'Manufacturing', contractType: 'Standard', status: 'Prospect', city: 'Chennai', logoUrl: CUSTOMER_LOGOS['Toyota'] },
    { id: 'C-07', name: 'IKEA', contactName: 'Pooja Reddy', email: 'pooja@ikea.com', phone: '+91 98111 20007', industry: 'Retail', contractType: 'Standard', status: 'Inactive', city: 'Mumbai', logoUrl: CUSTOMER_LOGOS['IKEA'] },
    { id: 'C-08', name: 'Bosch', contactName: 'Arjun Pillai', email: 'arjun@bosch.com', phone: '+91 98111 20008', industry: 'Technology', contractType: 'Premium', status: 'Active', city: 'Bengaluru', logoUrl: CUSTOMER_LOGOS['Bosch'] },
];
