import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { rolesService } from '@/services/roles.service';

export type PermissionAction =
  | 'view'
  | 'create'
  | 'edit'
  | 'delete'
  | 'approve';

export const PERMISSION_MODULES = [
  'Work Orders',
  'Dispatch',
  'Cases & Requests',
  'Technicians & Skills',
  'Customers & Assets',
  'Inventory & Logistics',
  'Commercial & Billing',
  'SLA & Contracts',
  'Administration',
] as const;

export type PermissionModule = (typeof PERMISSION_MODULES)[number];

export type RoleDefinition = {
  id: string;
  name: string;
  description: string;
  isSystem: boolean;
  assignedUsersCount: number;
  permissions: Record<PermissionModule, Record<PermissionAction, boolean>>;
};

function makePerms(
  preset: 'full' | 'ops' | 'tech' | 'customer'
): Record<PermissionModule, Record<PermissionAction, boolean>> {
  const out = {} as Record<PermissionModule, Record<PermissionAction, boolean>>;
  for (const mod of PERMISSION_MODULES) {
    if (preset === 'full') {
      out[mod] = {
        view: true,
        create: true,
        edit: true,
        delete: true,
        approve: true,
      };
    } else if (preset === 'ops') {
      const isAdmin = mod === 'Administration';
      out[mod] = {
        view: !isAdmin,
        create: !isAdmin,
        edit: !isAdmin,
        delete: false,
        approve:
          mod === 'Work Orders' ||
          mod === 'Dispatch' ||
          mod === 'Cases & Requests',
      };
    } else if (preset === 'tech') {
      const fieldMod =
        mod === 'Work Orders' ||
        mod === 'Inventory & Logistics' ||
        mod === 'Technicians & Skills' ||
        mod === 'Customers & Assets';
      out[mod] = {
        view: fieldMod,
        create: mod === 'Inventory & Logistics',
        edit: mod === 'Work Orders',
        delete: false,
        approve: false,
      };
    } else {
      const custMod =
        mod === 'Cases & Requests' ||
        mod === 'Customers & Assets' ||
        mod === 'Commercial & Billing' ||
        mod === 'SLA & Contracts';
      out[mod] = {
        view: custMod,
        create: mod === 'Cases & Requests',
        edit: false,
        delete: false,
        approve: mod === 'Commercial & Billing',
      };
    }
  }
  return out;
}

const SEED_ROLES: RoleDefinition[] = [
  {
    id: 'role-admin',
    name: 'Administrator',
    description:
      'Full platform & tenant access including RBAC, billing, integrations, and security policies.',
    isSystem: true,
    assignedUsersCount: 3,
    permissions: makePerms('full'),
  },
  {
    id: 'role-manager',
    name: 'Operations Manager',
    description:
      'Oversees dispatch, SLAs, contracts, commercial approvals, and workforce scheduling.',
    isSystem: true,
    assignedUsersCount: 2,
    permissions: makePerms('ops'),
  },
  {
    id: 'role-dispatcher',
    name: 'Dispatcher',
    description:
      'Assigns work orders, triages inbound service requests, and monitors SLA timers.',
    isSystem: true,
    assignedUsersCount: 4,
    permissions: makePerms('ops'),
  },
  {
    id: 'role-technician',
    name: 'Field Technician',
    description:
      'Executes assigned jobs, updates inspection checklists, and requests van stock.',
    isSystem: true,
    assignedUsersCount: 18,
    permissions: makePerms('tech'),
  },
  {
    id: 'role-customer',
    name: 'Customer Portal User',
    description:
      'Raises service requests, views site assets, approves quotes, and pays invoices.',
    isSystem: true,
    assignedUsersCount: 12,
    permissions: makePerms('customer'),
  },
];

type RolesState = {
  roles: RoleDefinition[];
  loading: boolean;
  hydrated: boolean;
  fetch: () => Promise<void>;
  togglePermission: (
    roleId: string,
    mod: PermissionModule,
    action: PermissionAction
  ) => void;
  createRole: (
    name: string,
    description: string,
    baseRoleId?: string
  ) => RoleDefinition;
  deleteRole: (roleId: string) => void;
  resetDefaults: (roleId?: string) => void;
};

export const useRolesStore = create<RolesState>()(
  persist(
    (set, get) => ({
      roles: SEED_ROLES,
      loading: false,
      hydrated: false,
      fetch: async () => {
        set({ loading: true });
        try {
          const roles = await rolesService.list();
          set({ roles, loading: false, hydrated: true });
        } catch (err) {
          console.error('[roles-store] fetch failed:', err);
          set({ loading: false, hydrated: true });
        }
      },
      togglePermission: (roleId, mod, action) => {
        let updatedPermissions: RoleDefinition['permissions'] | null = null;
        set((state) => ({
          roles: state.roles.map((r) => {
            if (r.id !== roleId) return r;
            updatedPermissions = {
              ...r.permissions,
              [mod]: {
                ...r.permissions[mod],
                [action]: !r.permissions[mod][action],
              },
            };
            return { ...r, permissions: updatedPermissions };
          }),
        }));
        if (updatedPermissions) {
          void rolesService
            .updatePermissions(roleId, updatedPermissions)
            .catch(() => {});
        }
      },
      createRole: (name, description, baseRoleId) => {
        const base = get().roles.find((r) => r.id === baseRoleId);
        const permissions = base
          ? structuredClone(base.permissions)
          : makePerms('ops');
        const created: RoleDefinition = {
          id: `role-${Date.now()}`,
          name: name.trim(),
          description: description.trim() || 'Custom tenant authorization role',
          isSystem: false,
          assignedUsersCount: 0,
          permissions,
        };
        set((state) => ({ roles: [...state.roles, created] }));
        void rolesService
          .create({
            name: created.name,
            description: created.description,
            permissions,
          })
          .then((serverRole) => {
            set((state) => ({
              roles: state.roles.map((r) =>
                r.id === created.id ? serverRole : r
              ),
            }));
          })
          .catch(() => {});
        return created;
      },
      deleteRole: (roleId) => {
        set((state) => ({
          roles: state.roles.filter((r) => r.id !== roleId || r.isSystem),
        }));
        void rolesService.remove(roleId).catch(() => {});
      },
      resetDefaults: (roleId?: string) => {
        if (roleId) {
          void rolesService
            .resetDefaults(roleId)
            .then((resetRole) => {
              set((state) => ({
                roles: state.roles.map((r) =>
                  r.id === roleId ? resetRole : r
                ),
              }));
            })
            .catch(() => {});
          return;
        }
        set({ roles: SEED_ROLES });
      },
    }),
    { name: 'fieldops-roles-permissions-v1' }
  )
);
