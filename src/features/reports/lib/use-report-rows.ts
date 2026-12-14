'use client';

import { useEffect, useMemo } from 'react';

import { stockStatus } from '@/features/inventory/data/inventory';
import { useCustomersStore } from '@/store/customers-store';
import { useInventoryStore } from '@/store/inventory-store';
import { useTechniciansStore } from '@/store/technicians-store';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import type { ReportSourceKey } from '../data/report-sources';

export type ReportRow = Record<string, unknown>;

/**
 * Hydrates every store the reports page can draw from, and exposes each source
 * as flat rows with derived columns folded in.
 *
 * The page previously read `items` without ever calling `fetch()`, so a direct
 * visit to /reports exported empty files.
 */
export function useReportData() {
    const workOrders = useWorkOrdersStore((s) => s.items);
    const woHydrated = useWorkOrdersStore((s) => s.hydrated);
    const fetchWorkOrders = useWorkOrdersStore((s) => s.fetch);

    const customers = useCustomersStore((s) => s.items);
    const custHydrated = useCustomersStore((s) => s.hydrated);
    const fetchCustomers = useCustomersStore((s) => s.fetch);

    const technicians = useTechniciansStore((s) => s.items);
    const techHydrated = useTechniciansStore((s) => s.hydrated);
    const fetchTechnicians = useTechniciansStore((s) => s.fetch);

    const parts = useInventoryStore((s) => s.items);
    const partsHydrated = useInventoryStore((s) => s.hydrated);
    const fetchParts = useInventoryStore((s) => s.fetch);

    useEffect(() => {
        if (!woHydrated) void fetchWorkOrders();
    }, [woHydrated, fetchWorkOrders]);

    useEffect(() => {
        if (!custHydrated) void fetchCustomers();
    }, [custHydrated, fetchCustomers]);

    useEffect(() => {
        if (!techHydrated) void fetchTechnicians();
    }, [techHydrated, fetchTechnicians]);

    useEffect(() => {
        if (!partsHydrated) void fetchParts();
    }, [partsHydrated, fetchParts]);

    const rowsBySource = useMemo<Record<ReportSourceKey, ReportRow[]>>(
        () => ({
            'work-orders': workOrders.map((o) => ({
                ...o,
                accepted: o.accepted ? 'Yes' : 'No',
            })),

            customers: customers.map((c) => ({ ...c })),

            technicians: technicians.map((t) => ({
                ...t,
                skills: t.skills.join('; '),
            })),

            inventory: parts.map((p) => ({
                ...p,
                stock: stockStatus(p),
                stockValue: Number((p.quantity * p.unitPrice).toFixed(2)),
            })),
        }),
        [workOrders, customers, technicians, parts],
    );

    const hydrated =
        woHydrated && custHydrated && techHydrated && partsHydrated;

    return { rowsBySource, hydrated };
}
