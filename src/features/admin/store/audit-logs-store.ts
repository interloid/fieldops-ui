import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AuditAction =
    | 'CREATE'
    | 'UPDATE'
    | 'DELETE'
    | 'LOGIN'
    | 'EXPORT'
    | 'PERMISSION_CHANGE'
    | 'APPROVE';

export type AuditSeverity = 'Info' | 'Warning' | 'Critical';

export type AuditLogEntry = {
    id: string;
    timestamp: string;
    actorName: string;
    actorEmail: string;
    actorRole: string;
    action: AuditAction;
    resourceType: string;
    resourceId: string;
    summary: string;
    ipAddress: string;
    severity: AuditSeverity;
    beforeJson?: string;
    afterJson?: string;
};

const SEED_AUDIT_LOGS: AuditLogEntry[] = [
    {
        id: 'AUD-9012',
        timestamp: '2026-11-27 11:48:12',
        actorName: 'Sarah Lin',
        actorEmail: 'sarah.lin@fieldops.io',
        actorRole: 'Admin',
        action: 'PERMISSION_CHANGE',
        resourceType: 'Role',
        resourceId: 'role-dispatcher',
        summary: 'Enabled Approve permission on Cases & Requests for Dispatcher role',
        ipAddress: '103.42.18.91',
        severity: 'Warning',
        beforeJson: '{"module":"Cases & Requests","approve":false}',
        afterJson: '{"module":"Cases & Requests","approve":true}',
    },
    {
        id: 'AUD-9011',
        timestamp: '2026-11-27 10:35:04',
        actorName: 'Marcus Vance',
        actorEmail: 'marcus.v@fieldops.io',
        actorRole: 'Manager',
        action: 'APPROVE',
        resourceType: 'Quote',
        resourceId: 'QT-2026-018',
        summary: 'Approved customer quote QT-2026-018 ($3,256.00) for Coca-Cola',
        ipAddress: '103.42.18.44',
        severity: 'Info',
        beforeJson: '{"status":"Sent"}',
        afterJson: '{"status":"Approved","po":"CC-99214"}',
    },
    {
        id: 'AUD-9010',
        timestamp: '2026-11-27 09:20:51',
        actorName: 'Elena Rostova',
        actorEmail: 'elena.r@apexmech.com',
        actorRole: 'Dispatcher',
        action: 'UPDATE',
        resourceType: 'WorkOrder',
        resourceId: 'WO-1048',
        summary: 'Assigned technician Arjun Mehta to Emergency Work Order WO-1048',
        ipAddress: '49.36.112.19',
        severity: 'Info',
        beforeJson: '{"technician":"Unassigned","status":"Open"}',
        afterJson: '{"technician":"Arjun Mehta","status":"In Progress"}',
    },
    {
        id: 'AUD-9009',
        timestamp: '2026-11-27 08:14:29',
        actorName: 'Sarah Lin',
        actorEmail: 'sarah.lin@fieldops.io',
        actorRole: 'Admin',
        action: 'LOGIN',
        resourceType: 'Session',
        resourceId: 'sess-4491a',
        summary: 'Successful SSO sign-in with 2FA verification passed',
        ipAddress: '103.42.18.91',
        severity: 'Info',
    },
    {
        id: 'AUD-9008',
        timestamp: '2026-11-26 18:05:40',
        actorName: 'David Miller',
        actorEmail: 'david.miller@apexmech.com',
        actorRole: 'Admin',
        action: 'EXPORT',
        resourceType: 'ComplianceReport',
        resourceId: 'SOC2-NOV-2026',
        summary: 'Exported monthly invoice & payment reconciliation ledger (CSV)',
        ipAddress: '182.71.45.202',
        severity: 'Warning',
    },
    {
        id: 'AUD-9007',
        timestamp: '2026-11-26 15:42:10',
        actorName: 'Sarah Lin',
        actorEmail: 'sarah.lin@fieldops.io',
        actorRole: 'Admin',
        action: 'DELETE',
        resourceType: 'APIKey',
        resourceId: 'key-old-441',
        summary: 'Revoked legacy ERP sync API key after key rotation',
        ipAddress: '103.42.18.91',
        severity: 'Critical',
        beforeJson: '{"keyId":"key-old-441","active":true}',
        afterJson: '{"keyId":"key-old-441","active":false,"revoked":true}',
    },
];

type AuditLogsState = {
    logs: AuditLogEntry[];
    appendLog: (entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) => void;
};

export const useAuditLogsStore = create<AuditLogsState>()(
    persist(
        (set) => ({
            logs: SEED_AUDIT_LOGS,
            appendLog: (entry) => {
                const next: AuditLogEntry = {
                    ...entry,
                    id: `AUD-${Math.floor(9100 + Math.random() * 899)}`,
                    timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
                };
                set((state) => ({ logs: [next, ...state.logs] }));
            },
        }),
        { name: 'fieldops-audit-logs-v1' },
    ),
);
