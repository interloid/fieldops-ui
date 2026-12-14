import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiClient } from '@/services/api-client';

export type LineItem = {
    id: string;
    description: string;
    kind: 'Labor' | 'Part' | 'Fee';
    qty: number;
    unitPrice: number;
};

export type QuoteStatus = 'Draft' | 'Sent' | 'Approved' | 'Declined' | 'Converted';

export type QuoteRecord = {
    id: string;
    quoteNo: string;
    customer: string;
    site: string;
    title: string;
    status: QuoteStatus;
    validUntil: string;
    createdAt: string;
    taxRatePct: number;
    items: LineItem[];
    linkedWorkOrderNo?: string;
    notes?: string;
};

export type InvoiceStatus = 'Draft' | 'Issued' | 'Partially Paid' | 'Paid' | 'Overdue';

export type InvoiceRecord = {
    id: string;
    invoiceNo: string;
    customer: string;
    workOrderNo?: string;
    issueDate: string;
    dueDate: string;
    taxRatePct: number;
    items: LineItem[];
    amountPaid: number;
    status: InvoiceStatus;
};

export type PaymentMethod = 'Credit Card' | 'ACH Transfer' | 'Wire' | 'On-Site POS' | 'Check';
export type PaymentStatus = 'Completed' | 'Pending' | 'Refunded';

export type PaymentRecord = {
    id: string;
    paymentNo: string;
    invoiceNo: string;
    customer: string;
    amount: number;
    method: PaymentMethod;
    reference: string;
    paidAt: string;
    status: PaymentStatus;
};

export function calcSubtotal(items: LineItem[] = []): number {
    return (items ?? []).reduce((sum, i) => sum + i.qty * i.unitPrice, 0);
}

export function calcTotal(items: LineItem[] = [], taxRatePct = 0): number {
    const sub = calcSubtotal(items);
    return sub + sub * ((taxRatePct ?? 0) / 100);
}

const SEED_QUOTES: QuoteRecord[] = [
    {
        id: 'QT-01',
        quoteNo: 'QT-2026-018',
        customer: 'Coca-Cola',
        site: 'Whitefield Bottling Line',
        title: 'Atlas Compressor Overhaul & Valve Kit',
        status: 'Approved',
        validUntil: '2026-12-20',
        createdAt: '2026-11-22',
        taxRatePct: 10,
        items: [
            { id: 'ql-1', description: 'Scroll Compressor 3T', kind: 'Part', qty: 2, unitPrice: 420 },
            { id: 'ql-2', description: 'Senior HVAC Labor (2 techs)', kind: 'Labor', qty: 16, unitPrice: 110 },
            { id: 'ql-3', description: 'R-410A Refrigerant Charge', kind: 'Part', qty: 4, unitPrice: 95 },
        ],
        notes: 'Approved via PO #CC-99214.',
    },
    {
        id: 'QT-02',
        quoteNo: 'QT-2026-019',
        customer: 'Pepsi',
        site: 'Andheri Bottling Plant',
        title: 'Cold Storage Condenser Fan & Contactor Upgrade',
        status: 'Sent',
        validUntil: '2026-12-15',
        createdAt: '2026-11-25',
        taxRatePct: 10,
        items: [
            { id: 'ql-4', description: 'Contactor 40A', kind: 'Part', qty: 6, unitPrice: 22 },
            { id: 'ql-5', description: 'HEPA Air Filter Bank', kind: 'Part', qty: 20, unitPrice: 18.5 },
            { id: 'ql-6', description: 'Electrical & Commissioning Labor', kind: 'Labor', qty: 8, unitPrice: 95 },
        ],
    },
    {
        id: 'QT-03',
        quoteNo: 'QT-2026-017',
        customer: 'Nestle',
        site: 'Gurgaon Distribution Center',
        title: 'Rooftop Economizer Damper Retrofit',
        status: 'Converted',
        validUntil: '2026-12-01',
        createdAt: '2026-11-10',
        taxRatePct: 10,
        linkedWorkOrderNo: 'WO-1044',
        items: [
            { id: 'ql-7', description: 'Circulation Pump CR-5', kind: 'Part', qty: 2, unitPrice: 180 },
            { id: 'ql-8', description: 'Installation & BMS Tuning', kind: 'Labor', qty: 10, unitPrice: 110 },
        ],
    },
];

const SEED_INVOICES: InvoiceRecord[] = [
    {
        id: 'INV-01',
        invoiceNo: 'INV-2026-041',
        customer: 'Pepsi',
        workOrderNo: 'WO-1039',
        issueDate: '2026-11-05',
        dueDate: '2026-12-05',
        taxRatePct: 10,
        items: [
            { id: 'il-1', description: 'Emergency Chiller Diagnostics (Labor)', kind: 'Labor', qty: 12, unitPrice: 115 },
            { id: 'il-2', description: 'Scroll Compressor 3T', kind: 'Part', qty: 2, unitPrice: 420 },
            { id: 'il-3', description: 'R-410A Refrigerant', kind: 'Part', qty: 6, unitPrice: 95 },
        ],
        amountPaid: 3069,
        status: 'Paid',
    },
    {
        id: 'INV-02',
        invoiceNo: 'INV-2026-042',
        customer: 'Coca-Cola',
        workOrderNo: 'WO-1048',
        issueDate: '2026-11-18',
        dueDate: '2026-12-18',
        taxRatePct: 10,
        items: [
            { id: 'il-4', description: 'Compressor Alignment & Leak Test', kind: 'Labor', qty: 8, unitPrice: 110 },
            { id: 'il-5', description: 'Mounting Bracket Kit', kind: 'Part', qty: 10, unitPrice: 6.75 },
        ],
        amountPaid: 500,
        status: 'Partially Paid',
    },
    {
        id: 'INV-03',
        invoiceNo: 'INV-2026-038',
        customer: 'Nestle',
        workOrderNo: 'WO-1031',
        issueDate: '2026-10-12',
        dueDate: '2026-11-11',
        taxRatePct: 10,
        items: [
            { id: 'il-6', description: 'RTU Preventive Maintenance', kind: 'Labor', qty: 6, unitPrice: 110 },
            { id: 'il-7', description: 'HEPA Air Filter', kind: 'Part', qty: 16, unitPrice: 18.5 },
        ],
        amountPaid: 0,
        status: 'Overdue',
    },
    {
        id: 'INV-04',
        invoiceNo: 'INV-2026-043',
        customer: 'Unilever',
        workOrderNo: 'WO-1050',
        issueDate: '2026-11-24',
        dueDate: '2026-12-24',
        taxRatePct: 10,
        items: [
            { id: 'il-8', description: 'Heat Pump Commissioning', kind: 'Labor', qty: 5, unitPrice: 105 },
            { id: 'il-9', description: 'Contactor 40A', kind: 'Part', qty: 4, unitPrice: 22 },
        ],
        amountPaid: 0,
        status: 'Issued',
    },
];

const SEED_PAYMENTS: PaymentRecord[] = [
    {
        id: 'PAY-01',
        paymentNo: 'PAY-8821',
        invoiceNo: 'INV-2026-041',
        customer: 'Pepsi',
        amount: 3069,
        method: 'ACH Transfer',
        reference: 'ACH-9920144',
        paidAt: '2026-11-24',
        status: 'Completed',
    },
    {
        id: 'PAY-02',
        paymentNo: 'PAY-8822',
        invoiceNo: 'INV-2026-042',
        customer: 'Coca-Cola',
        amount: 500,
        method: 'Credit Card',
        reference: 'CH-4242-8812',
        paidAt: '2026-11-25',
        status: 'Completed',
    },
];

type CommercialState = {
    quotes: QuoteRecord[];
    quotesHydrated: boolean;
    invoices: InvoiceRecord[];
    payments: PaymentRecord[];
    fetchQuotes: () => Promise<void>;
    addQuote: (input: Omit<QuoteRecord, 'id' | 'quoteNo' | 'status' | 'createdAt'>) => Promise<void>;
    setQuoteStatus: (id: string, status: QuoteStatus, linkedWoNo?: string) => Promise<void>;
    convertQuoteToInvoice: (quoteId: string) => InvoiceRecord | null;
    addInvoice: (input: Omit<InvoiceRecord, 'id' | 'invoiceNo' | 'amountPaid' | 'status'>) => void;
    setInvoiceStatus: (id: string, status: InvoiceStatus) => void;
    recordPayment: (input: {
        invoiceNo: string;
        amount: number;
        method: PaymentMethod;
        reference: string;
    }) => void;
};

export const useCommercialStore = create<CommercialState>()(
    persist(
        (set, get) => ({
            quotes: SEED_QUOTES,
            quotesHydrated: false,
            invoices: SEED_INVOICES,
            payments: SEED_PAYMENTS,
            fetchQuotes: async () => {
                try {
                    const data = await apiClient.get<QuoteRecord[]>('/quotes');
                    set({ quotes: data, quotesHydrated: true });
                } catch {
                    set({ quotesHydrated: true });
                }
            },
            addQuote: async (input) => {
                try {
                    const created = await apiClient.post<QuoteRecord>('/quotes', input);
                    set((state) => ({ quotes: [created, ...state.quotes] }));
                } catch {
                    const num = Math.floor(100 + Math.random() * 899);
                    const created: QuoteRecord = {
                        ...input,
                        id: `QT-${num}`,
                        quoteNo: `QT-2026-${num}`,
                        status: 'Draft',
                        createdAt: new Date().toISOString().slice(0, 10),
                    };
                    set((state) => ({ quotes: [created, ...state.quotes] }));
                }
            },
            setQuoteStatus: async (id, status, linkedWoNo) => {
                set((state) => ({
                    quotes: state.quotes.map((q) =>
                        q.id === id
                            ? { ...q, status, ...(linkedWoNo ? { linkedWoNo } : {}) }
                            : q,
                    ),
                }));
                await apiClient
                    .patch(`/quotes/${id}`, { status, ...(linkedWoNo ? { linkedWoNo } : {}) })
                    .catch(() => {});
            },
            convertQuoteToInvoice: (quoteId) => {
                const quote = get().quotes.find((q) => q.id === quoteId);
                if (!quote) return null;
                const num = Math.floor(100 + Math.random() * 899);
                const today = new Date().toISOString().slice(0, 10);
                const due = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
                const invoice: InvoiceRecord = {
                    id: `INV-${num}`,
                    invoiceNo: `INV-2026-${num}`,
                    customer: quote.customer,
                    workOrderNo: quote.linkedWorkOrderNo,
                    issueDate: today,
                    dueDate: due,
                    taxRatePct: quote.taxRatePct,
                    items: quote.items,
                    amountPaid: 0,
                    status: 'Issued',
                };
                set((state) => ({
                    invoices: [invoice, ...state.invoices],
                    quotes: state.quotes.map((q) =>
                        q.id === quoteId ? { ...q, status: 'Converted' } : q,
                    ),
                }));
                return invoice;
            },
            addInvoice: (input) => {
                const num = Math.floor(100 + Math.random() * 899);
                const created: InvoiceRecord = {
                    ...input,
                    id: `INV-${num}`,
                    invoiceNo: `INV-2026-${num}`,
                    amountPaid: 0,
                    status: 'Issued',
                };
                set((state) => ({ invoices: [created, ...state.invoices] }));
            },
            setInvoiceStatus: (id, status) => {
                set((state) => ({
                    invoices: state.invoices.map((inv) =>
                        inv.id === id ? { ...inv, status } : inv,
                    ),
                }));
            },
            recordPayment: ({ invoiceNo, amount, method, reference }) => {
                const inv = get().invoices.find((i) => i.invoiceNo === invoiceNo);
                const num = Math.floor(1000 + Math.random() * 8999);
                const payment: PaymentRecord = {
                    id: `PAY-${num}`,
                    paymentNo: `PAY-${num}`,
                    invoiceNo,
                    customer: inv?.customer ?? 'Customer',
                    amount,
                    method,
                    reference: reference.trim() || `TXN-${num}`,
                    paidAt: new Date().toISOString().slice(0, 10),
                    status: 'Completed',
                };
                set((state) => ({
                    payments: [payment, ...state.payments],
                    invoices: state.invoices.map((i) => {
                        if (i.invoiceNo !== invoiceNo) return i;
                        const total = calcTotal(i.items, i.taxRatePct);
                        const nextPaid = Math.min(total, i.amountPaid + amount);
                        const nextStatus: InvoiceStatus =
                            nextPaid >= total - 0.01 ? 'Paid' : 'Partially Paid';
                        return {
                            ...i,
                            amountPaid: Number(nextPaid.toFixed(2)),
                            status: nextStatus,
                        };
                    }),
                }));
            },
        }),
        { name: 'fieldops-commercial-v1' },
    ),
);
