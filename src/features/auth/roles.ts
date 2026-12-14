export const ROLES = [
    'admin',
    'manager',
    'dispatcher',
    'technician',
    'customer',
] as const;

export type Role = (typeof ROLES)[number];

export const roleLabels: Record<Role, string> = {
    admin: 'Administrator',
    manager: 'Manager',
    dispatcher: 'Dispatcher',
    technician: 'Technician',
    customer: 'Customer',
};

/** Where each role lands by default after login / on access denial. */
export const roleHome: Record<Role, string> = {
    admin: '/dashboard',
    manager: '/dashboard',
    dispatcher: '/dispatch',
    technician: '/my-jobs',
    customer: '/my-cases',
};

export function defaultRouteForRole(role: Role, orgType?: string): string {
    // Customer & operator tenants always land on their dashboard regardless of
    // the underlying role (an operator-org owner has role 'admin').
    if (orgType === 'customer' || orgType === 'operator') return '/dashboard';
    return roleHome[role];
}
