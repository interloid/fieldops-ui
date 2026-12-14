import { apiClient } from './api-client';
import {
  PERMISSION_MODULES,
  type PermissionAction,
  type PermissionModule,
  type RoleDefinition,
} from '@/features/admin/store/roles-store';

export type RoleModuleKey =
  | 'work_orders'
  | 'dispatch'
  | 'cases_requests'
  | 'technicians_skills'
  | 'customers_assets'
  | 'inventory_logistics'
  | 'commercial_billing'
  | 'sla_contracts'
  | 'administration';

export const MODULE_KEY_TO_LABEL: Record<RoleModuleKey, PermissionModule> = {
  work_orders: 'Work Orders',
  dispatch: 'Dispatch',
  cases_requests: 'Cases & Requests',
  technicians_skills: 'Technicians & Skills',
  customers_assets: 'Customers & Assets',
  inventory_logistics: 'Inventory & Logistics',
  commercial_billing: 'Commercial & Billing',
  sla_contracts: 'SLA & Contracts',
  administration: 'Administration',
};

export const LABEL_TO_MODULE_KEY: Record<PermissionModule, RoleModuleKey> = {
  'Work Orders': 'work_orders',
  Dispatch: 'dispatch',
  'Cases & Requests': 'cases_requests',
  'Technicians & Skills': 'technicians_skills',
  'Customers & Assets': 'customers_assets',
  'Inventory & Logistics': 'inventory_logistics',
  'Commercial & Billing': 'commercial_billing',
  'SLA & Contracts': 'sla_contracts',
  Administration: 'administration',
};

export type RolePermissionApi = {
  module: RoleModuleKey;
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
  approve: boolean;
};

export type RoleApi = {
  id: string;
  name: string;
  description: string;
  isSystem: boolean;
  usersCount: number;
  permissions: RolePermissionApi[];
};

function fromApi(r: RoleApi): RoleDefinition {
  const permissions = {} as Record<
    PermissionModule,
    Record<PermissionAction, boolean>
  >;
  for (const mod of PERMISSION_MODULES) {
    permissions[mod] = {
      view: false,
      create: false,
      edit: false,
      delete: false,
      approve: false,
    };
  }
  for (const p of r.permissions ?? []) {
    const label = MODULE_KEY_TO_LABEL[p.module];
    if (label) {
      permissions[label] = {
        view: Boolean(p.view),
        create: Boolean(p.create),
        edit: Boolean(p.edit),
        delete: Boolean(p.delete),
        approve: Boolean(p.approve),
      };
    }
  }
  return {
    id: r.id,
    name: r.name,
    description: r.description,
    isSystem: r.isSystem,
    assignedUsersCount: r.usersCount ?? 0,
    permissions,
  };
}

function toApiPermissions(
  permissions: Record<PermissionModule, Record<PermissionAction, boolean>>
): RolePermissionApi[] {
  return PERMISSION_MODULES.map((mod) => ({
    module: LABEL_TO_MODULE_KEY[mod],
    ...permissions[mod],
  }));
}

export const rolesService = {
  async list(): Promise<RoleDefinition[]> {
    const res = await apiClient.get<
      RoleApi[] | { data?: RoleApi[]; roles?: RoleApi[]; items?: RoleApi[] }
    >('/roles');
    const list = Array.isArray(res)
      ? res
      : (res.data ?? res.roles ?? res.items ?? []);
    return list.map(fromApi);
  },

  async create(input: {
    name: string;
    description: string;
    permissions?: Record<PermissionModule, Record<PermissionAction, boolean>>;
  }): Promise<RoleDefinition> {
    const data = await apiClient.post<RoleApi>('/roles', {
      name: input.name,
      description: input.description,
      ...(input.permissions
        ? { permissions: toApiPermissions(input.permissions) }
        : {}),
    });
    return fromApi(data);
  },

  async update(
    id: string,
    input: { name?: string; description?: string }
  ): Promise<RoleDefinition> {
    const data = await apiClient.patch<RoleApi>(`/roles/${id}`, input);
    return fromApi(data);
  },

  async updatePermissions(
    id: string,
    permissions: Record<PermissionModule, Record<PermissionAction, boolean>>
  ): Promise<RoleDefinition> {
    const data = await apiClient.patch<RoleApi>(`/roles/${id}/permissions`, {
      permissions: toApiPermissions(permissions),
    });
    return fromApi(data);
  },

  async resetDefaults(id: string): Promise<RoleDefinition> {
    const data = await apiClient.post<RoleApi>(
      `/roles/${id}/reset-defaults`,
      {}
    );
    return fromApi(data);
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/roles/${id}`);
  },
};
