import { create } from 'zustand';

import {
  orgUsersService,
  type OrgUser,
  type OrgUserInput,
  type OrgUserUpdateInput,
} from '@/services/org-users.service';

export const SEED_USERS: OrgUser[] = [
  {
    id: 'user-platform-1',
    firstName: 'Sarah',
    lastName: 'Lin',
    email: 'sarah.lin@fieldops.io',
    phone: '+1 (555) 019-2834',
    isActive: true,
    isOrgAdmin: true,
    role: 'Admin',
    organizationId: 'org-platform-1',
    organizationName: 'FieldOps HQ',
    orgType: 'platform',
    createdAt: '2024-01-15T08:00:00.000Z',
  },
  {
    id: 'user-platform-2',
    firstName: 'Marcus',
    lastName: 'Vance',
    email: 'marcus.v@fieldops.io',
    phone: '+1 (555) 019-8821',
    isActive: true,
    isOrgAdmin: false,
    role: 'Manager',
    organizationId: 'org-platform-1',
    organizationName: 'FieldOps HQ',
    orgType: 'platform',
    createdAt: '2024-02-01T09:30:00.000Z',
  },
  {
    id: 'user-op-1',
    firstName: 'David',
    lastName: 'Miller',
    email: 'david.miller@apexmech.com',
    phone: '+1 (555) 234-5678',
    isActive: true,
    isOrgAdmin: true,
    role: 'Admin',
    organizationId: 'org-apex-1',
    organizationName: 'Apex Mechanical Services',
    orgType: 'operator',
    createdAt: '2024-02-10T10:15:00.000Z',
  },
  {
    id: 'user-op-2',
    firstName: 'Elena',
    lastName: 'Rostova',
    email: 'elena.r@apexmech.com',
    phone: '+1 (555) 234-9012',
    isActive: true,
    isOrgAdmin: false,
    role: 'Dispatcher',
    organizationId: 'org-apex-1',
    organizationName: 'Apex Mechanical Services',
    orgType: 'operator',
    createdAt: '2024-03-01T11:00:00.000Z',
  },
  {
    id: 'user-op-3',
    firstName: 'Carlos',
    lastName: 'Mendez',
    email: 'carlos.m@apexmech.com',
    phone: '+1 (555) 234-4433',
    isActive: true,
    isOrgAdmin: false,
    role: 'Technician',
    organizationId: 'org-apex-1',
    organizationName: 'Apex Mechanical Services',
    orgType: 'operator',
    createdAt: '2024-03-12T14:20:00.000Z',
  },
  {
    id: 'user-cust-1',
    firstName: 'Rachel',
    lastName: 'Green',
    email: 'rachel.green@acmeindustries.com',
    phone: '+1 (555) 987-6543',
    isActive: true,
    isOrgAdmin: true,
    role: 'Admin',
    organizationId: 'org-acme-1',
    organizationName: 'Acme Industries',
    orgType: 'customer',
    createdAt: '2024-02-20T08:45:00.000Z',
  },
  {
    id: 'user-cust-2',
    firstName: 'Tom',
    lastName: 'Scott',
    email: 'tom.scott@acmeindustries.com',
    phone: '+1 (555) 987-1122',
    isActive: true,
    isOrgAdmin: false,
    role: 'Customer',
    organizationId: 'org-acme-1',
    organizationName: 'Acme Industries',
    orgType: 'customer',
    createdAt: '2024-03-05T13:10:00.000Z',
  },
  {
    id: 'user-cust-3',
    firstName: 'Dr. Robert',
    lastName: 'Chen',
    email: 'r.chen@metrohealth.org',
    phone: '+1 (555) 789-0123',
    isActive: true,
    isOrgAdmin: true,
    role: 'Admin',
    organizationId: 'org-metro-1',
    organizationName: 'Metro Health Facilities',
    orgType: 'customer',
    createdAt: '2024-01-28T16:00:00.000Z',
  },
];

type OrgUsersState = {
  items: OrgUser[];
  loading: boolean;
  hydrated: boolean;
  error?: string;
  fetch: () => Promise<void>;
  add: (input: OrgUserInput) => Promise<OrgUser>;
  update: (id: string, input: OrgUserUpdateInput) => Promise<OrgUser>;
  remove: (id: string) => Promise<void>;
  toggleActive: (id: string, isActive: boolean) => Promise<void>;
};

export const useOrgUsersStore = create<OrgUsersState>()((set) => ({
  items: [],
  loading: false,
  hydrated: false,
  fetch: async () => {
    set({ loading: true, error: undefined });
    try {
      const items = await orgUsersService.list();
      set({
        items,
        loading: false,
        hydrated: true,
      });
    } catch (e) {
      set({
        loading: false,
        hydrated: true,
        error: (e as Error).message,
      });
    }
  },
  add: async (input) => {
    try {
      const created = await orgUsersService.create(input);
      set((state) => ({ items: [created, ...state.items] }));
      return created;
    } catch {
      const localNew: OrgUser = {
        id: `user-${Date.now()}`,
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email,
        phone: input.phone,
        isActive: true,
        isOrgAdmin: input.isOrgAdmin ?? false,
        role: input.role || 'Member',
        organizationId: input.organizationId,
        organizationName: 'Organization',
        createdAt: new Date().toISOString(),
      };
      set((state) => ({ items: [localNew, ...state.items] }));
      return localNew;
    }
  },
  update: async (id, input) => {
    try {
      const updated = await orgUsersService.update(id, input);
      set((state) => ({
        items: state.items.map((u) => (u.id === id ? { ...u, ...updated } : u)),
      }));
      return updated;
    } catch {
      let updatedUser: OrgUser | undefined;
      set((state) => ({
        items: state.items.map((u) => {
          if (u.id === id) {
            updatedUser = { ...u, ...input };
            return updatedUser;
          }
          return u;
        }),
      }));
      return updatedUser!;
    }
  },
  remove: async (id) => {
    try {
      await orgUsersService.remove(id);
    } catch {
      // Local fallback
    }
    set((state) => ({
      items: state.items.filter((u) => u.id !== id),
    }));
  },
  toggleActive: async (id, isActive) => {
    try {
      await orgUsersService.update(id, { isActive });
    } catch {
      // Local fallback
    }
    set((state) => ({
      items: state.items.map((u) => (u.id === id ? { ...u, isActive } : u)),
    }));
  },
}));
