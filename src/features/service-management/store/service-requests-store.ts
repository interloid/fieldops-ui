import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type {
    ServiceType,
    WorkOrderPriority,
} from '@/features/work-orders/data/work-orders';

export type RequestChannel = 'Customer Portal' | 'Email' | 'Phone' | 'IoT Alert';
export type RequestStatus = 'New' | 'Triaging' | 'Approved' | 'Converted' | 'Declined';

export type ServiceRequestRecord = {
    id: string;
    requestNo: string;
    customer: string;
    site: string;
    assetName?: string;
    subject: string;
    description: string;
    channel: RequestChannel;
    serviceType: ServiceType;
    priority: WorkOrderPriority;
    status: RequestStatus;
    requestedBy: string;
    assignedDispatcher?: string;
    linkedWorkOrderNo?: string;
    createdAt: string;
    triageNotes?: string;
};

const SEED_SERVICE_REQUESTS: ServiceRequestRecord[] = [
    {
        id: 'SR-101',
        requestNo: 'SR-2026-412',
        customer: 'Pepsi',
        site: 'Andheri Bottling Plant · Cold Storage',
        assetName: 'Carrier Chiller 30XA',
        subject: 'High discharge pressure fault on Chiller #2',
        description: 'BMS telemetry triggered warning threshold 420 PSI on condenser loop. Needs immediate inspection.',
        channel: 'IoT Alert',
        serviceType: 'Emergency',
        priority: 'Critical',
        status: 'New',
        requestedBy: 'BMS Gateway (Andheri)',
        createdAt: '2026-11-27 09:15',
    },
    {
        id: 'SR-102',
        requestNo: 'SR-2026-411',
        customer: 'Nestle',
        site: 'Gurgaon Distribution Center · Warehouse 3',
        assetName: 'Daikin Rooftop Unit',
        subject: 'Uneven cooling across bay 3 & 4',
        description: 'Temperature drifting +4°C above setpoint during peak afternoon shift.',
        channel: 'Customer Portal',
        serviceType: 'Repair',
        priority: 'High',
        status: 'Triaging',
        requestedBy: 'Rohan Gupta',
        assignedDispatcher: 'Elena Rostova',
        createdAt: '2026-11-27 08:05',
        triageNotes: 'Verified contract Platinum entitlement. Assigning HVAC specialist.',
    },
    {
        id: 'SR-103',
        requestNo: 'SR-2026-410',
        customer: 'Unilever',
        site: 'Pune Office Campus · Office Block B',
        assetName: 'Trane Heat Pump',
        subject: 'Quarterly filter & coil wash request',
        description: 'Scheduled seasonal check requested ahead of facility audit next week.',
        channel: 'Email',
        serviceType: 'Maintenance',
        priority: 'Medium',
        status: 'Approved',
        requestedBy: 'Vikas Menon',
        assignedDispatcher: 'Marcus Vance',
        createdAt: '2026-11-26 16:40',
    },
    {
        id: 'SR-104',
        requestNo: 'SR-2026-409',
        customer: 'Coca-Cola',
        site: 'Whitefield Bottling Line · Compressor Room',
        assetName: 'Atlas Air Compressor',
        subject: 'Air dryer pressure drop alarm',
        description: 'Line pressure dropped below 6.2 bar intermittently.',
        channel: 'Phone',
        serviceType: 'Repair',
        priority: 'High',
        status: 'Converted',
        requestedBy: 'Sara Khan',
        assignedDispatcher: 'Elena Rostova',
        linkedWorkOrderNo: 'WO-1048',
        createdAt: '2026-11-25 14:20',
    },
    {
        id: 'SR-105',
        requestNo: 'SR-2026-408',
        customer: 'Amazon',
        site: 'Fulfillment Center HYD-1 · Pump House',
        assetName: 'Grundfos Water Pump',
        subject: 'Vibration check on booster pump',
        description: 'Operator noticed minor bearing hum during shift handover.',
        channel: 'Customer Portal',
        serviceType: 'Inspection',
        priority: 'Low',
        status: 'New',
        requestedBy: 'Neha Joshi',
        createdAt: '2026-11-25 11:10',
    },
];

type ServiceRequestsState = {
    items: ServiceRequestRecord[];
    createRequest: (
        input: Omit<ServiceRequestRecord, 'id' | 'requestNo' | 'status' | 'createdAt'>,
    ) => void;
    updateStatus: (id: string, status: RequestStatus, triageNotes?: string) => void;
    convertToWorkOrder: (id: string, woNo: string) => void;
    removeRequest: (id: string) => void;
};

export const useServiceRequestsStore = create<ServiceRequestsState>()(
    persist(
        (set) => ({
            items: SEED_SERVICE_REQUESTS,
            createRequest: (input) => {
                const num = Math.floor(420 + Math.random() * 500);
                const created: ServiceRequestRecord = {
                    ...input,
                    id: `SR-${num}`,
                    requestNo: `SR-2026-${num}`,
                    status: 'New',
                    createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
                };
                set((state) => ({ items: [created, ...state.items] }));
            },
            updateStatus: (id, status, triageNotes) => {
                set((state) => ({
                    items: state.items.map((r) =>
                        r.id === id
                            ? {
                                  ...r,
                                  status,
                                  triageNotes: triageNotes ?? r.triageNotes,
                              }
                            : r,
                    ),
                }));
            },
            convertToWorkOrder: (id, woNo) => {
                set((state) => ({
                    items: state.items.map((r) =>
                        r.id === id
                            ? {
                                  ...r,
                                  status: 'Converted',
                                  linkedWorkOrderNo: woNo,
                              }
                            : r,
                    ),
                }));
            },
            removeRequest: (id) => {
                set((state) => ({
                    items: state.items.filter((r) => r.id !== id),
                }));
            },
        }),
        { name: 'fieldops-service-requests-v1' },
    ),
);
