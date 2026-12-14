import {
  ArrowLeftRight,
  Award,
  Bell,
  Blocks,
  Boxes,
  Briefcase,
  Building2,
  CalendarCheck,
  ClipboardList,
  CreditCard,
  FileBarChart,
  FileText,
  History,
  Inbox,
  KeyRound,
  LayoutDashboard,
  LifeBuoy,
  Map,
  MapPin,
  MapPinned,
  Network,
  Package,
  ReceiptText,
  Send,
  Settings,
  ShieldCheck,
  Timer,
  TrendingUp,
  Truck,
  Users,
  Warehouse,
  Wrench,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Role } from '@/features/auth/roles';

export type NavSubItem = {
  label: string;
  href: string;
  icon?: LucideIcon;
  badge?: string | number;
  description?: string;
};

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string | number;
  children?: NavSubItem[];
};

export type NavGroup = {
  id: string;
  label: string;
  items: NavItem[];
};

export type BreadcrumbItem = {
  label: string;
  href?: string;
  isCurrent?: boolean;
  icon?: LucideIcon;
};

export type Persona = 'platform' | 'customer' | 'operator';

export function resolvePersona(orgType?: string): Persona {
  if (orgType === 'customer') return 'customer';
  if (orgType === 'operator') return 'operator';
  return 'platform';
}

// ─────────────────────────────────────────────────────────────
// SUB-ITEMS DEFINITIONS
// ─────────────────────────────────────────────────────────────
// Overview
const DASHBOARD_SUB: NavSubItem = {
  label: 'Dashboard',
  href: '/dashboard',
  icon: LayoutDashboard,
};

// Operations
const WORK_ORDERS: NavSubItem = {
  label: 'Work Orders',
  href: '/work-orders',
  icon: ClipboardList,
};
const DISPATCH: NavSubItem = {
  label: 'Dispatch',
  href: '/dispatch',
  icon: Truck,
};
const CASES: NavSubItem = { label: 'Cases', href: '/cases', icon: Inbox };
const VERIFICATIONS: NavSubItem = {
  label: 'Verifications',
  href: '/verifications',
  icon: ShieldCheck,
};

// Workforce
const TECHNICIANS: NavSubItem = {
  label: 'Technicians',
  href: '/technicians',
  icon: Users,
};
const OPERATORS: NavSubItem = {
  label: 'Operators',
  href: '/operators',
  icon: Network,
};

// Customers & Assets
const CUSTOMERS: NavSubItem = {
  label: 'Customers',
  href: '/customers',
  icon: Building2,
};
const ASSETS: NavSubItem = { label: 'Assets', href: '/assets', icon: Boxes };
const LOCATIONS: NavSubItem = {
  label: 'Locations',
  href: '/locations',
  icon: MapPinned,
};
const SERVICE_AREAS: NavSubItem = {
  label: 'Service Areas',
  href: '/service-areas',
  icon: Map,
};

// Inventory & Logistics
const INVENTORY: NavSubItem = {
  label: 'Inventory',
  href: '/inventory',
  icon: Package,
};
const PARTS: NavSubItem = { label: 'Parts', href: '/parts', icon: Wrench };
const WAREHOUSES: NavSubItem = {
  label: 'Warehouses',
  href: '/warehouses',
  icon: Warehouse,
};
const STOCK_TRANSFERS: NavSubItem = {
  label: 'Stock Transfers',
  href: '/stock-transfers',
  icon: ArrowLeftRight,
};

// Service Management
const SERVICE_REQUESTS: NavSubItem = {
  label: 'Service Requests',
  href: '/service-requests',
  icon: LifeBuoy,
};
const PREVENTIVE_MAINTENANCE: NavSubItem = {
  label: 'Preventive Maintenance',
  href: '/preventive-maintenance',
  icon: CalendarCheck,
};
const SLAS: NavSubItem = { label: 'SLAs', href: '/slas', icon: Timer };
const CONTRACTS: NavSubItem = {
  label: 'Contracts',
  href: '/contracts',
  icon: FileText,
};

// Commercial
const QUOTES: NavSubItem = {
  label: 'Quotes',
  href: '/quotes',
  icon: ReceiptText,
};
const INVOICES: NavSubItem = {
  label: 'Invoices',
  href: '/invoices',
  icon: FileText,
};
const PAYMENTS: NavSubItem = {
  label: 'Payments',
  href: '/payments',
  icon: CreditCard,
};

// Insights
const REPORTS: NavSubItem = {
  label: 'Reports',
  href: '/reports',
  icon: FileBarChart,
};

// Administration
const USERS_NAV: NavSubItem = { label: 'Users', href: '/users', icon: Users };
const ROLES_PERMISSIONS: NavSubItem = {
  label: 'Roles & Permissions',
  href: '/roles-permissions',
  icon: KeyRound,
};
const NOTIFICATIONS: NavSubItem = {
  label: 'Notifications',
  href: '/notifications',
  icon: Bell,
};
const ORGANIZATION: NavSubItem = {
  label: 'Organization',
  href: '/organization',
  icon: Briefcase,
};
const INTEGRATIONS: NavSubItem = {
  label: 'Integrations',
  href: '/integrations',
  icon: Blocks,
};
const AUDIT_LOGS: NavSubItem = {
  label: 'Audit Logs',
  href: '/audit-logs',
  icon: History,
};

// Legacy & Role specific items
const MY_JOBS: NavSubItem = {
  label: 'My Jobs',
  href: '/my-jobs',
  icon: Wrench,
};
const MY_REQUESTS: NavSubItem = {
  label: 'My Requests',
  href: '/my-cases',
  icon: LifeBuoy,
};
const MY_SITES: NavSubItem = {
  label: 'Service Sites',
  href: '/my-sites',
  icon: MapPin,
};
const DELIVERY_LOCATIONS: NavSubItem = {
  label: 'Delivery Locations',
  href: '/delivery-locations',
  icon: Send,
};
const MY_ASSETS: NavSubItem = {
  label: 'My Assets',
  href: '/my-assets',
  icon: Boxes,
};
const AVAILABLE_CASES: NavSubItem = {
  label: 'Available Cases',
  href: '/available-cases',
  icon: Inbox,
};

// ─────────────────────────────────────────────────────────────
// PLATFORM ADMIN / STAFF GROUPS (ALL GROUPS NESTED)
// ─────────────────────────────────────────────────────────────
export const PLATFORM_STAFF_GROUPS: NavGroup[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      {
        label: 'Overview',
        href: '/dashboard',
        icon: LayoutDashboard,
        children: [DASHBOARD_SUB],
      },
    ],
  },
  {
    id: 'field-operations',
    label: 'Field Operations',
    items: [
      {
        label: 'Operations',
        href: '/work-orders',
        icon: ClipboardList,
        children: [WORK_ORDERS, DISPATCH, CASES, VERIFICATIONS],
      },
      {
        label: 'Workforce',
        href: '/technicians',
        icon: Users,
        children: [TECHNICIANS, OPERATORS],
      },
    ],
  },
  {
    id: 'customers-assets',
    label: 'Customers & Assets',
    items: [
      {
        label: 'Customers',
        href: '/customers',
        icon: Building2,
        children: [CUSTOMERS, SERVICE_AREAS],
      },
      {
        label: 'Assets & Sites',
        href: '/assets',
        icon: Boxes,
        children: [ASSETS, LOCATIONS],
      },
    ],
  },
  {
    id: 'inventory-logistics',
    label: 'Inventory & Logistics',
    items: [
      {
        label: 'Inventory & Stock',
        href: '/inventory',
        icon: Package,
        children: [INVENTORY, PARTS],
      },
      {
        label: 'Warehousing & Transit',
        href: '/warehouses',
        icon: Warehouse,
        children: [WAREHOUSES, STOCK_TRANSFERS],
      },
    ],
  },
  {
    id: 'service-management',
    label: 'Service Management',
    items: [
      {
        label: 'Service Management',
        href: '/service-requests',
        icon: LifeBuoy,
        children: [SERVICE_REQUESTS, PREVENTIVE_MAINTENANCE, SLAS, CONTRACTS],
      },
    ],
  },
  {
    id: 'commercial',
    label: 'Commercial',
    items: [
      {
        label: 'Commercial',
        href: '/quotes',
        icon: ReceiptText,
        children: [QUOTES, INVOICES, PAYMENTS],
      },
    ],
  },
  {
    id: 'insights',
    label: 'Insights',
    items: [
      {
        label: 'Insights',
        href: '/reports',
        icon: FileBarChart,
        children: [REPORTS],
      },
    ],
  },
  {
    id: 'administration',
    label: 'Administration',
    items: [
      {
        label: 'Team & Access',
        href: '/users',
        icon: Users,
        children: [USERS_NAV, ROLES_PERMISSIONS],
      },
      {
        label: 'Organization & System',
        href: '/organization',
        icon: Briefcase,
        children: [ORGANIZATION, INTEGRATIONS, AUDIT_LOGS],
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────
// CUSTOMER ADMIN GROUPS (ALL GROUPS NESTED)
// ─────────────────────────────────────────────────────────────
export const CUSTOMER_GROUPS: NavGroup[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      {
        label: 'Overview',
        href: '/dashboard',
        icon: LayoutDashboard,
        children: [DASHBOARD_SUB],
      },
    ],
  },
  {
    id: 'service-management',
    label: 'Service Management',
    items: [
      {
        label: 'Service Requests',
        href: '/my-cases',
        icon: LifeBuoy,
        children: [MY_REQUESTS, SERVICE_REQUESTS, SLAS, CONTRACTS],
      },
    ],
  },
  {
    id: 'customers-assets',
    label: 'Assets & Locations',
    items: [
      {
        label: 'My Assets & Sites',
        href: '/my-assets',
        icon: Boxes,
        children: [MY_ASSETS, MY_SITES, DELIVERY_LOCATIONS],
      },
    ],
  },
  {
    id: 'commercial',
    label: 'Commercial',
    items: [
      {
        label: 'Commercial',
        href: '/quotes',
        icon: ReceiptText,
        children: [QUOTES, INVOICES, PAYMENTS],
      },
    ],
  },
  {
    id: 'administration',
    label: 'Administration',
    items: [
      {
        label: 'Administration',
        href: '/users',
        icon: Settings,
        children: [USERS_NAV, ORGANIZATION],
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────
// OPERATOR ADMIN GROUPS (ALL GROUPS NESTED)
// ─────────────────────────────────────────────────────────────
export const OPERATOR_GROUPS: NavGroup[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      {
        label: 'Overview',
        href: '/dashboard',
        icon: LayoutDashboard,
        children: [DASHBOARD_SUB],
      },
    ],
  },
  {
    id: 'field-operations',
    label: 'Field Operations',
    items: [
      {
        label: 'Operations',
        href: '/work-orders',
        icon: ClipboardList,
        children: [
          AVAILABLE_CASES,
          CASES,
          WORK_ORDERS,
          DISPATCH,
          VERIFICATIONS,
        ],
      },
      {
        label: 'Workforce',
        href: '/technicians',
        icon: Users,
        children: [TECHNICIANS],
      },
    ],
  },
  {
    id: 'customers-assets',
    label: 'Customers & Assets',
    items: [
      {
        label: 'Locations & Areas',
        href: '/locations',
        icon: MapPinned,
        children: [LOCATIONS, SERVICE_AREAS],
      },
    ],
  },
  {
    id: 'inventory-logistics',
    label: 'Inventory & Logistics',
    items: [
      {
        label: 'Inventory & Stock',
        href: '/inventory',
        icon: Package,
        children: [INVENTORY, PARTS],
      },
      {
        label: 'Warehousing & Transit',
        href: '/warehouses',
        icon: Warehouse,
        children: [WAREHOUSES, STOCK_TRANSFERS],
      },
    ],
  },
  {
    id: 'commercial',
    label: 'Commercial',
    items: [
      {
        label: 'Commercial',
        href: '/invoices',
        icon: ReceiptText,
        children: [INVOICES, PAYMENTS],
      },
    ],
  },
  {
    id: 'insights',
    label: 'Insights',
    items: [
      {
        label: 'Insights',
        href: '/reports',
        icon: FileBarChart,
        children: [REPORTS],
      },
    ],
  },
  {
    id: 'administration',
    label: 'Administration',
    items: [
      {
        label: 'Administration',
        href: '/users',
        icon: Settings,
        children: [USERS_NAV, ORGANIZATION],
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────
// DISPATCHER GROUPS
// ─────────────────────────────────────────────────────────────
export const DISPATCHER_GROUPS: NavGroup[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      {
        label: 'Overview',
        href: '/dashboard',
        icon: LayoutDashboard,
        children: [DASHBOARD_SUB],
      },
    ],
  },
  {
    id: 'field-operations',
    label: 'Field Operations',
    items: [
      {
        label: 'Operations',
        href: '/dispatch',
        icon: Truck,
        children: [DISPATCH, CASES, WORK_ORDERS, VERIFICATIONS],
      },
      {
        label: 'Workforce',
        href: '/technicians',
        icon: Users,
        children: [TECHNICIANS, OPERATORS],
      },
    ],
  },
  {
    id: 'customers-assets',
    label: 'Customers & Assets',
    items: [
      {
        label: 'Customers & Assets',
        href: '/customers',
        icon: Building2,
        children: [CUSTOMERS, LOCATIONS, SERVICE_AREAS],
      },
    ],
  },
  {
    id: 'insights',
    label: 'Insights',
    items: [
      {
        label: 'Insights',
        href: '/reports',
        icon: FileBarChart,
        children: [REPORTS],
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────
// TECHNICIAN GROUPS
// ─────────────────────────────────────────────────────────────
export const TECHNICIAN_GROUPS: NavGroup[] = [
  {
    id: 'work',
    label: 'My Work',
    items: [
      {
        label: 'Field Work',
        href: '/my-jobs',
        icon: Wrench,
        children: [
          MY_JOBS,
        ],
      },
    ],
  },
  {
    id: 'resources',
    label: 'Resources & Stock',
    items: [
      {
        label: 'Resources & Stock',
        href: '/assets',
        icon: Boxes,
        children: [ASSETS, INVENTORY, PARTS, LOCATIONS],
      },
    ],
  },
];

/**
 * Routes that are planned for future expansion / currently placeholder pages.
 * All planned routes are now implemented and active in navigation.
 */
export const FUTURE_ROUTES = new Set<string>();

export function isFutureRoute(href: string): boolean {
  return FUTURE_ROUTES.has(href);
}

/**
 * Strips future/unimplemented routes and any empty parent items or groups from navigation.
 */
export function filterActiveNavGroups(groups: NavGroup[]): NavGroup[] {
  return groups
    .map((group) => {
      const activeItems = group.items
        .map((item) => {
          const activeChildren = item.children?.filter(
            (sub) => !isFutureRoute(sub.href)
          );

          // If the item itself is a future route and has no active children, omit it
          if (
            isFutureRoute(item.href) &&
            (!activeChildren || activeChildren.length === 0)
          ) {
            return null;
          }

          // If the item had children originally, but all were filtered out, omit it
          if (
            item.children &&
            item.children.length > 0 &&
            (!activeChildren || activeChildren.length === 0)
          ) {
            return null;
          }

          return {
            ...item,
            ...(activeChildren !== undefined
              ? { children: activeChildren }
              : {}),
          };
        })
        .filter((item): item is NavItem => item !== null);

      return {
        ...group,
        items: activeItems,
      };
    })
    .filter((group) => group.items.length > 0);
}

export function navGroupsForRole(role: Role, orgType?: string): NavGroup[] {
  const persona = resolvePersona(orgType);
  let groups: NavGroup[];
  if (persona === 'customer') groups = CUSTOMER_GROUPS;
  else if (persona === 'operator') groups = OPERATOR_GROUPS;
  else if (role === 'technician') groups = TECHNICIAN_GROUPS;
  else if (role === 'dispatcher') groups = DISPATCHER_GROUPS;
  else groups = PLATFORM_STAFF_GROUPS;

  return filterActiveNavGroups(groups);
}

/** Flatten groups into flat NavItem list with guaranteed unique href for backwards compatibility and access lists */
export function navItemsForRole(role: Role, orgType?: string): NavItem[] {
  const groups = navGroupsForRole(role, orgType);
  const items: NavItem[] = [];
  const seen = new Set<string>();

  for (const group of groups) {
    for (const item of group.items) {
      if (item.children && item.children.length > 0) {
        for (const sub of item.children) {
          if (sub.href && !seen.has(sub.href)) {
            seen.add(sub.href);
            items.push({
              label: sub.label,
              href: sub.href,
              icon: sub.icon ?? item.icon,
              badge: sub.badge,
            });
          }
        }
      } else if (item.href && !seen.has(item.href)) {
        seen.add(item.href);
        items.push(item);
      }
    }
  }
  return items;
}

const extraRoutesByPersona: Record<Persona, string[]> = {
  platform: [
    '/settings',
    '/profile',
    '/notifications',
    '/playground',
    '/customers/detail',
    '/my-jobs',
    '/my-cases',
    '/available-cases',
  ],
  customer: ['/settings', '/profile', '/notifications'],
  operator: ['/settings', '/profile', '/notifications'],
};

function getAllHrefsFromGroups(groups: NavGroup[]): string[] {
  const hrefs: string[] = [];
  for (const g of groups) {
    for (const item of g.items) {
      if (item.href) hrefs.push(item.href);
      if (item.children) {
        for (const sub of item.children) {
          if (sub.href) hrefs.push(sub.href);
        }
      }
    }
  }
  return hrefs;
}

const allGroups = [
  ...PLATFORM_STAFF_GROUPS,
  ...DISPATCHER_GROUPS,
  ...TECHNICIAN_GROUPS,
  ...CUSTOMER_GROUPS,
  ...OPERATOR_GROUPS,
];

const governedRoutes = new Set<string>([
  ...getAllHrefsFromGroups(allGroups),
  ...Object.values(extraRoutesByPersona).flat(),
]);

/** Flat list of all accessible navigation leaf items across the application */
export const navigation: NavItem[] = (() => {
  const list: NavItem[] = [];
  const seen = new Set<string>();

  for (const group of filterActiveNavGroups(allGroups)) {
    for (const item of group.items) {
      if (item.href && !seen.has(item.href)) {
        seen.add(item.href);
        list.push(item);
      }
      if (item.children) {
        for (const sub of item.children) {
          if (sub.href && !seen.has(sub.href)) {
            seen.add(sub.href);
            list.push({
              label: sub.label,
              href: sub.href,
              icon: sub.icon ?? item.icon,
              badge: sub.badge,
            });
          }
        }
      }
    }
  }
  return list;
})();

function matches(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function canAccessRoute(
  pathname: string,
  role: Role,
  orgType?: string
): boolean {
  const persona = resolvePersona(orgType);
  const groups = navGroupsForRole(role, orgType);
  const accessibleHrefs = getAllHrefsFromGroups(groups);

  if (accessibleHrefs.some((href) => matches(pathname, href))) return true;
  if (extraRoutesByPersona[persona].some((href) => matches(pathname, href))) {
    return true;
  }
  const governed = [...governedRoutes].some((href) => matches(pathname, href));
  return !governed;
}

/**
 * Route-to-label mapping for breadcrumb generation
 */
const ROUTE_LABELS: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/work-orders': 'Work Orders',
  '/dispatch': 'Dispatch',
  '/cases': 'Cases',
  '/verifications': 'Verifications',
  '/technicians': 'Technicians',
  '/operators': 'Operators',
  '/skills-certifications': 'Skills & Certifications',
  '/customers': 'Customers',
  '/customers/detail': 'Customer Detail',
  '/assets': 'Assets',
  '/locations': 'Locations',
  '/service-areas': 'Service Areas',
  '/inventory': 'Inventory',
  '/parts': 'Parts',
  '/warehouses': 'Warehouses',
  '/stock-transfers': 'Stock Transfers',
  '/service-requests': 'Service Requests',
  '/preventive-maintenance': 'Preventive Maintenance',
  '/slas': 'SLAs',
  '/contracts': 'Contracts',
  '/quotes': 'Quotes',
  '/invoices': 'Invoices',
  '/payments': 'Payments',
  '/reports': 'Reports',
  '/analytics': 'Analytics',
  '/users': 'Users',
  '/roles-permissions': 'Roles & Permissions',
  '/notifications': 'Notifications',
  '/organization': 'Organization',
  '/integrations': 'Integrations',
  '/audit-logs': 'Audit Logs',
  '/settings': 'Settings',
  '/my-jobs': 'My Jobs',
  '/my-cases': 'My Requests',
  '/my-sites': 'Service Sites',
  '/delivery-locations': 'Delivery Locations',
  '/my-assets': 'My Assets',
  '/available-cases': 'Available Cases',
  '/profile': 'Profile',
  '/playground': 'Playground',
};

/**
 * Resolves the breadcrumb hierarchy for the given pathname based on user persona & role
 */
export function getBreadcrumbsForPath(
  pathname: string,
  role: Role = 'admin',
  orgType?: string
): BreadcrumbItem[] {
  const cleanPath = pathname.split('?')[0].split('#')[0] || '/';
  const groups = navGroupsForRole(role, orgType);

  for (const group of groups) {
    for (const item of group.items) {
      // Direct item match
      if (item.href && matches(cleanPath, item.href)) {
        const crumbs: BreadcrumbItem[] = [];
        crumbs.push({ label: group.label });
        crumbs.push({
          label: item.label,
          href: item.href,
          isCurrent: cleanPath === item.href,
          icon: item.icon,
        });

        if (cleanPath !== item.href && ROUTE_LABELS[cleanPath]) {
          crumbs.push({
            label: ROUTE_LABELS[cleanPath],
            href: cleanPath,
            isCurrent: true,
          });
        }
        return crumbs;
      }

      // Nested children match
      if (item.children) {
        for (const sub of item.children) {
          if (matches(cleanPath, sub.href)) {
            const crumbs: BreadcrumbItem[] = [];
            crumbs.push({ label: group.label });
            crumbs.push({
              label: sub.label,
              href: sub.href,
              isCurrent: cleanPath === sub.href,
              icon: sub.icon,
            });

            if (cleanPath !== sub.href && ROUTE_LABELS[cleanPath]) {
              crumbs.push({
                label: ROUTE_LABELS[cleanPath],
                href: cleanPath,
                isCurrent: true,
              });
            }
            return crumbs;
          }
        }
      }
    }
  }

  if (ROUTE_LABELS[cleanPath]) {
    return [
      { label: ROUTE_LABELS[cleanPath], href: cleanPath, isCurrent: true },
    ];
  }

  const segments = cleanPath.split('/').filter(Boolean);
  if (segments.length === 0) {
    return [{ label: 'Dashboard', href: '/dashboard', isCurrent: true }];
  }

  return segments.map((seg, idx) => {
    const segHref = '/' + segments.slice(0, idx + 1).join('/');
    const label =
      ROUTE_LABELS[segHref] ??
      seg
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
    return {
      label,
      href: segHref,
      isCurrent: idx === segments.length - 1,
    };
  });
}
