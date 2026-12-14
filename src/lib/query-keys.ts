export const queryKeys = {
    auth: ['auth'] as const,

    dashboard: ['dashboard'] as const,

    customers: ['customers'] as const,

    customer: (id: string) =>
        ['customers', id] as const,

    workOrders: ['work-orders'] as const,

    workOrder: (id: string) =>
        ['work-orders', id] as const,

    assets: ['assets'] as const,

    asset: (id: string) =>
        ['assets', id] as const,

    technicians: ['technicians'] as const,

    notifications: ['notifications'] as const,

    profile: ['profile'] as const,

    settings: ['settings'] as const,
};
