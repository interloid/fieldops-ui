import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Organization = {
    name: string;
    industry: string;
    timezone: string;
    supportEmail: string;
};

export type NotificationPrefs = {
    email: boolean;
    sms: boolean;
    push: boolean;
    inApp: boolean;
    weeklyDigest: boolean;
};

/**
 * Per-customer SLA override. Targets are keyed by priority; any field left
 * undefined falls back to the global SLA policy for that priority.
 */
export type SlaPriorityTargets = {
    responseMinutes?: number;
    resolutionMinutes?: number;
};
export type CustomerSlaOverride = Record<string, SlaPriorityTargets>;

export type Holiday = { id: string; date: string; label: string };

export type BusinessHours = {
    timezone: string;
    /** "HH:MM" 24h. */
    start: string;
    end: string;
    /** Working weekdays, 0 (Sun) .. 6 (Sat). */
    days: number[];
    /** Pause SLA timers outside business hours / on holidays. */
    pauseOutsideHours: boolean;
    holidays: Holiday[];
};

export type EscalationTier = {
    id: string;
    /** Percent of the resolution SLA consumed that triggers this tier. */
    percent: number;
    /** Who to notify (a role or team name). */
    notify: string;
    /** Optional additional email recipient. */
    email?: string;
};

export type Security = {
    sessionTimeoutMin: number;
    require2fa: boolean;
};

/** Small id helper for list rows (browser runtime; event-triggered only). */
function rid(): string {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
        return crypto.randomUUID();
    }
    return `id-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
}

type SettingsState = {
    organization: Organization;
    notifications: NotificationPrefs;
    customerSla: Record<string, CustomerSlaOverride>;
    businessHours: BusinessHours;
    escalations: EscalationTier[];
    security: Security;

    updateOrganization: (partial: Partial<Organization>) => void;
    setNotification: (key: keyof NotificationPrefs, value: boolean) => void;

    // Customer SLA overrides
    setCustomerSla: (
        customer: string,
        priority: string,
        field: keyof SlaPriorityTargets,
        value: number | undefined,
    ) => void;
    removeCustomerSla: (customer: string) => void;

    // Business hours
    updateBusinessHours: (partial: Partial<BusinessHours>) => void;
    addHoliday: (date: string, label: string) => void;
    removeHoliday: (id: string) => void;

    // Escalations
    addEscalation: () => void;
    updateEscalation: (id: string, partial: Partial<EscalationTier>) => void;
    removeEscalation: (id: string) => void;

    // Security
    updateSecurity: (partial: Partial<Security>) => void;
};

export const useSettingsStore = create<SettingsState>()(
    persist(
        (set) => ({
            organization: {
                name: 'Acme Field Services',
                industry: 'Facilities Management',
                timezone: 'Asia/Kolkata',
                supportEmail: 'support@acmefield.com',
            },
            notifications: {
                email: true,
                sms: false,
                push: true,
                inApp: true,
                weeklyDigest: true,
            },
            customerSla: {},
            businessHours: {
                timezone: 'Asia/Kolkata',
                start: '09:00',
                end: '18:00',
                days: [1, 2, 3, 4, 5],
                pauseOutsideHours: false,
                holidays: [],
            },
            escalations: [
                { id: 'seed-80', percent: 80, notify: 'Dispatch lead' },
                { id: 'seed-100', percent: 100, notify: 'Ops manager' },
            ],
            security: {
                sessionTimeoutMin: 30,
                require2fa: false,
            },

            updateOrganization: (partial) =>
                set((state) => ({
                    organization: { ...state.organization, ...partial },
                })),
            setNotification: (key, value) =>
                set((state) => ({
                    notifications: { ...state.notifications, [key]: value },
                })),

            setCustomerSla: (customer, priority, field, value) =>
                set((state) => {
                    const forCustomer = { ...(state.customerSla[customer] ?? {}) };
                    const targets = { ...(forCustomer[priority] ?? {}) };
                    if (value === undefined || Number.isNaN(value)) {
                        delete targets[field];
                    } else {
                        targets[field] = value;
                    }
                    if (Object.keys(targets).length === 0) {
                        delete forCustomer[priority];
                    } else {
                        forCustomer[priority] = targets;
                    }
                    const customerSla = { ...state.customerSla };
                    if (Object.keys(forCustomer).length === 0) {
                        delete customerSla[customer];
                    } else {
                        customerSla[customer] = forCustomer;
                    }
                    return { customerSla };
                }),
            removeCustomerSla: (customer) =>
                set((state) => {
                    const customerSla = { ...state.customerSla };
                    delete customerSla[customer];
                    return { customerSla };
                }),

            updateBusinessHours: (partial) =>
                set((state) => ({
                    businessHours: { ...state.businessHours, ...partial },
                })),
            addHoliday: (date, label) =>
                set((state) => ({
                    businessHours: {
                        ...state.businessHours,
                        holidays: [
                            ...state.businessHours.holidays,
                            { id: rid(), date, label },
                        ].sort((a, b) => a.date.localeCompare(b.date)),
                    },
                })),
            removeHoliday: (id) =>
                set((state) => ({
                    businessHours: {
                        ...state.businessHours,
                        holidays: state.businessHours.holidays.filter(
                            (h) => h.id !== id,
                        ),
                    },
                })),

            addEscalation: () =>
                set((state) => ({
                    escalations: [
                        ...state.escalations,
                        { id: rid(), percent: 90, notify: '' },
                    ].sort((a, b) => a.percent - b.percent),
                })),
            updateEscalation: (id, partial) =>
                set((state) => ({
                    escalations: state.escalations.map((e) =>
                        e.id === id ? { ...e, ...partial } : e,
                    ),
                })),
            removeEscalation: (id) =>
                set((state) => ({
                    escalations: state.escalations.filter((e) => e.id !== id),
                })),

            updateSecurity: (partial) =>
                set((state) => ({
                    security: { ...state.security, ...partial },
                })),
        }),
        { name: 'fieldops-settings' },
    ),
);

/**
 * Merge a global priority policy with a customer's override for that priority.
 * Undefined override fields fall back to the global value.
 */
export function mergeSlaTargets(
    global: { responseMinutes: number; resolutionMinutes: number } | undefined,
    override: SlaPriorityTargets | undefined,
): { responseMinutes: number; resolutionMinutes: number } | undefined {
    if (!global) return undefined;
    return {
        responseMinutes: override?.responseMinutes ?? global.responseMinutes,
        resolutionMinutes:
            override?.resolutionMinutes ?? global.resolutionMinutes,
    };
}
