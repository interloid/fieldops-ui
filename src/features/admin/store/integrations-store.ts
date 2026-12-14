import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ConnectorCategory = 'ERP & Accounting' | 'CRM' | 'Telematics & GPS' | 'Messaging';
export type ConnectorStatus = 'Connected' | 'Available';

export type IntegrationConnector = {
    id: string;
    name: string;
    category: ConnectorCategory;
    description: string;
    status: ConnectorStatus;
    endpointUrl: string;
    syncIntervalMin: number;
    lastSyncedAt?: string;
    recordsSynced: number;
};

export type WebhookEndpoint = {
    id: string;
    name: string;
    url: string;
    events: string[];
    active: boolean;
    secret: string;
    lastDeliveryStatus?: '200 OK' | 'Pending';
    lastTriggeredAt?: string;
};

const SEED_CONNECTORS: IntegrationConnector[] = [
    {
        id: 'INT-QB',
        name: 'QuickBooks Online',
        category: 'ERP & Accounting',
        description: 'Two-way sync for customer invoices, tax codes, and payment reconciliations.',
        status: 'Connected',
        endpointUrl: 'https://quickbooks.api.intuit.com/v3/company/913035',
        syncIntervalMin: 15,
        lastSyncedAt: '10m ago',
        recordsSynced: 428,
    },
    {
        id: 'INT-NS',
        name: 'Oracle NetSuite ERP',
        category: 'ERP & Accounting',
        description: 'Automated general ledger posting, inventory valuation, and PO sync.',
        status: 'Available',
        endpointUrl: '',
        syncIntervalMin: 30,
        recordsSynced: 0,
    },
    {
        id: 'INT-SF',
        name: 'Salesforce Service Cloud',
        category: 'CRM',
        description: 'Bi-directional account, contract entitlement, and escalated case sync.',
        status: 'Connected',
        endpointUrl: 'https://fieldops.my.salesforce.com/services/data/v60.0',
        syncIntervalMin: 10,
        lastSyncedAt: '4m ago',
        recordsSynced: 1192,
    },
    {
        id: 'INT-HS',
        name: 'HubSpot CRM',
        category: 'CRM',
        description: 'Sync customer contacts, quote approvals, and renewal deal stages.',
        status: 'Available',
        endpointUrl: '',
        syncIntervalMin: 30,
        recordsSynced: 0,
    },
    {
        id: 'INT-SAM',
        name: 'Samsara Fleet & GPS',
        category: 'Telematics & GPS',
        description: 'Real-time van GPS coordinates, odometer triggers for PM, and arrival geofences.',
        status: 'Connected',
        endpointUrl: 'https://api.samsara.com/fleet/vehicles/locations',
        syncIntervalMin: 1,
        lastSyncedAt: 'Just now',
        recordsSynced: 8450,
    },
    {
        id: 'INT-SLK',
        name: 'Slack Operations Alerts',
        category: 'Messaging',
        description: 'Route critical SLA breach warnings and dispatch escalations to #field-ops.',
        status: 'Connected',
        endpointUrl: 'https://hooks.slack.com/services/T000/B000/FIELDOPS',
        syncIntervalMin: 5,
        lastSyncedAt: '22m ago',
        recordsSynced: 164,
    },
];

const SEED_WEBHOOKS: WebhookEndpoint[] = [
    {
        id: 'WHK-01',
        name: 'ERP Billing Listener',
        url: 'https://erp.acme-internal.io/webhooks/fieldops',
        events: ['work_order.completed', 'invoice.issued', 'payment.settled'],
        active: true,
        secret: 'whsec_8a1f••••••90c2',
        lastDeliveryStatus: '200 OK',
        lastTriggeredAt: '2026-11-27 11:42',
    },
    {
        id: 'WHK-02',
        name: 'SLA Escalation PagerDuty Bridge',
        url: 'https://events.pagerduty.com/integration/fieldops/enqueue',
        events: ['sla.breached', 'service_request.critical'],
        active: true,
        secret: 'whsec_4d7e••••••11b9',
        lastDeliveryStatus: '200 OK',
        lastTriggeredAt: '2026-11-27 09:18',
    },
];

type IntegrationsState = {
    connectors: IntegrationConnector[];
    webhooks: WebhookEndpoint[];
    configureConnector: (id: string, endpointUrl: string, syncIntervalMin: number) => void;
    disconnectConnector: (id: string) => void;
    syncConnectorNow: (id: string) => void;
    addWebhook: (input: { name: string; url: string; events: string[] }) => void;
    toggleWebhook: (id: string) => void;
    testWebhook: (id: string) => void;
    removeWebhook: (id: string) => void;
};

export const useIntegrationsStore = create<IntegrationsState>()(
    persist(
        (set) => ({
            connectors: SEED_CONNECTORS,
            webhooks: SEED_WEBHOOKS,
            configureConnector: (id, endpointUrl, syncIntervalMin) => {
                set((state) => ({
                    connectors: state.connectors.map((c) =>
                        c.id === id
                            ? {
                                  ...c,
                                  status: 'Connected',
                                  endpointUrl,
                                  syncIntervalMin,
                                  lastSyncedAt: 'Just now',
                                  recordsSynced: c.recordsSynced || 24,
                              }
                            : c,
                    ),
                }));
            },
            disconnectConnector: (id) => {
                set((state) => ({
                    connectors: state.connectors.map((c) =>
                        c.id === id
                            ? { ...c, status: 'Available', lastSyncedAt: undefined }
                            : c,
                    ),
                }));
            },
            syncConnectorNow: (id) => {
                set((state) => ({
                    connectors: state.connectors.map((c) =>
                        c.id === id
                            ? {
                                  ...c,
                                  lastSyncedAt: 'Just now',
                                  recordsSynced: c.recordsSynced + Math.floor(3 + Math.random() * 12),
                              }
                            : c,
                    ),
                }));
            },
            addWebhook: ({ name, url, events }) => {
                const created: WebhookEndpoint = {
                    id: `WHK-${Date.now()}`,
                    name: name.trim(),
                    url: url.trim(),
                    events,
                    active: true,
                    secret: `whsec_${Math.random().toString(16).slice(2, 6)}••••••${Math.random().toString(16).slice(2, 6)}`,
                    lastDeliveryStatus: 'Pending',
                };
                set((state) => ({ webhooks: [created, ...state.webhooks] }));
            },
            toggleWebhook: (id) => {
                set((state) => ({
                    webhooks: state.webhooks.map((w) =>
                        w.id === id ? { ...w, active: !w.active } : w,
                    ),
                }));
            },
            testWebhook: (id) => {
                const ts = new Date().toISOString().slice(0, 16).replace('T', ' ');
                set((state) => ({
                    webhooks: state.webhooks.map((w) =>
                        w.id === id
                            ? { ...w, lastDeliveryStatus: '200 OK', lastTriggeredAt: ts }
                            : w,
                    ),
                }));
            },
            removeWebhook: (id) => {
                set((state) => ({
                    webhooks: state.webhooks.filter((w) => w.id !== id),
                }));
            },
        }),
        { name: 'fieldops-integrations-v1' },
    ),
);
