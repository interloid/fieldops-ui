import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { slaService } from '@/services/sla.service';
import type {
  SlaPolicyData,
  SlaHoliday,
  SlaBusinessHours,
  SlaPriorityTarget,
  SlaNotifications,
  SlaTimeUnit,
  SlaPriorityLevel,
} from '@/features/sla/types/sla-policy.types';

function toMinutes(value: number, unit: SlaTimeUnit): number {
  if (unit === 'Days') return value * 24 * 60;
  if (unit === 'Hours') return value * 60;
  return value;
}

function fromMinutes(mins: number): { value: number; unit: SlaTimeUnit } {
  if (mins >= 1440 && mins % 1440 === 0)
    return { value: mins / 1440, unit: 'Days' };
  if (mins >= 60 && mins % 60 === 0) return { value: mins / 60, unit: 'Hours' };
  return { value: mins, unit: 'Minutes' };
}

export const DEFAULT_MAIN_POLICY: SlaPolicyData = {
  id: 'main-user-policy',
  name: 'main user policy',
  status: 'Active',
  description: '',
  appliesTo: 'selected',
  selectedCustomers: ['Karthick Customer'],
  isDefault: false,
  targets: [
    {
      priority: 'Urgent',
      firstResponseValue: 2,
      firstResponseUnit: 'Hours',
      resolutionValue: 2,
      resolutionUnit: 'Hours',
    },
    {
      priority: 'High',
      firstResponseValue: 1,
      firstResponseUnit: 'Hours',
      resolutionValue: 8,
      resolutionUnit: 'Days',
    },
    {
      priority: 'Normal',
      firstResponseValue: 1,
      firstResponseUnit: 'Hours',
      resolutionValue: 8,
      resolutionUnit: 'Days',
    },
    {
      priority: 'Low',
      firstResponseValue: 1,
      firstResponseUnit: 'Hours',
      resolutionValue: 1,
      resolutionUnit: 'Hours',
    },
  ],
  calculationType: 'business_hours',
  businessHours: {
    workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    startTime: '10:00',
    endTime: '12:00',
    timezone: 'Asia/Kolkata',
  },
  holidays: [
    {
      id: 'h-1',
      name: 'diwali',
      date: 'Nov 9, 2026',
      repeat: 'Once',
    },
  ],
  notifications: {
    notifyBeforeBreach: true,
    notifyBeforeBreachValue: 15,
    notifyBeforeBreachUnit: 'Hours',
    escalateOnBreach: true,
    escalateToRole: 'Manager',
  },
};

export const SEED_POLICIES: SlaPolicyData[] = [
  DEFAULT_MAIN_POLICY,
  {
    id: 'standard-sla-policy',
    name: 'Standard SLA Policy',
    status: 'Active',
    description: 'Standard support tiers for commercial clients.',
    appliesTo: 'all',
    selectedCustomers: [],
    isDefault: true,
    targets: [
      {
        priority: 'Urgent',
        firstResponseValue: 1,
        firstResponseUnit: 'Hours',
        resolutionValue: 4,
        resolutionUnit: 'Hours',
      },
      {
        priority: 'High',
        firstResponseValue: 4,
        firstResponseUnit: 'Hours',
        resolutionValue: 1,
        resolutionUnit: 'Days',
      },
      {
        priority: 'Normal',
        firstResponseValue: 8,
        firstResponseUnit: 'Hours',
        resolutionValue: 3,
        resolutionUnit: 'Days',
      },
      {
        priority: 'Low',
        firstResponseValue: 24,
        firstResponseUnit: 'Hours',
        resolutionValue: 5,
        resolutionUnit: 'Days',
      },
    ],
    calculationType: 'business_hours',
    businessHours: {
      workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      startTime: '09:00',
      endTime: '18:00',
      timezone: 'Asia/Kolkata',
    },
    holidays: [
      {
        id: 'h-std-1',
        name: 'New Year',
        date: 'Jan 1, 2027',
        repeat: 'Every year',
      },
    ],
    notifications: {
      notifyBeforeBreach: true,
      notifyBeforeBreachValue: 2,
      notifyBeforeBreachUnit: 'Hours',
      escalateOnBreach: true,
      escalateToRole: 'Supervisor',
    },
  },
];

type SlaPoliciesState = {
  policies: SlaPolicyData[];
  activePolicyId: string;
  isSaving: boolean;
  setActivePolicyId: (id: string) => void;
  getActivePolicy: () => SlaPolicyData;
  updateActivePolicy: (updates: Partial<SlaPolicyData>) => void;
  updateActiveTargets: (targets: SlaPriorityTarget[]) => void;
  updateActiveBusinessHours: (hours: Partial<SlaBusinessHours>) => void;
  addHolidayToActive: (holiday: Omit<SlaHoliday, 'id'>) => void;
  updateHolidayInActive: (id: string, holiday: Partial<SlaHoliday>) => void;
  removeHolidayFromActive: (id: string) => void;
  updateActiveNotifications: (notifications: Partial<SlaNotifications>) => void;
  saveChanges: () => Promise<void>;
  fetchFromApi: () => Promise<void>;
  resetToDefault: () => void;
  addPolicy: (policy: Omit<SlaPolicyData, 'id'>) => string;
  deletePolicy: (id: string) => void;
};

export const useSlaPoliciesStore = create<SlaPoliciesState>()(
  persist(
    (set, get) => ({
      policies: SEED_POLICIES,
      activePolicyId: DEFAULT_MAIN_POLICY.id,
      isSaving: false,

      setActivePolicyId: (id: string) => set({ activePolicyId: id }),

      getActivePolicy: () => {
        const { policies, activePolicyId } = get();
        return (
          policies.find((p) => p.id === activePolicyId) ||
          policies[0] ||
          DEFAULT_MAIN_POLICY
        );
      },

      updateActivePolicy: (updates) => {
        const { activePolicyId, policies } = get();
        set({
          policies: policies.map((p) =>
            p.id === activePolicyId ? { ...p, ...updates } : p
          ),
        });
      },

      updateActiveTargets: (targets) => {
        get().updateActivePolicy({ targets });
      },

      updateActiveBusinessHours: (hours) => {
        const current = get().getActivePolicy().businessHours;
        get().updateActivePolicy({
          businessHours: { ...current, ...hours },
        });
      },

      addHolidayToActive: (holiday) => {
        const current = get().getActivePolicy().holidays;
        const newHoliday: SlaHoliday = {
          ...holiday,
          id: `h-${Date.now()}`,
        };
        get().updateActivePolicy({
          holidays: [...current, newHoliday],
        });
      },

      updateHolidayInActive: (id, updates) => {
        const current = get().getActivePolicy().holidays;
        get().updateActivePolicy({
          holidays: current.map((h) =>
            h.id === id ? { ...h, ...updates } : h
          ),
        });
      },

      removeHolidayFromActive: (id) => {
        const current = get().getActivePolicy().holidays;
        get().updateActivePolicy({
          holidays: current.filter((h) => h.id !== id),
        });
      },

      updateActiveNotifications: (notifications) => {
        const current = get().getActivePolicy().notifications;
        get().updateActivePolicy({
          notifications: { ...current, ...notifications },
        });
      },

      saveChanges: async () => {
        set({ isSaving: true });
        try {
          const active = get().getActivePolicy();
          const payload = active.targets.map((t) => ({
            priority: t.priority.toLowerCase(),
            responseMinutes: toMinutes(
              t.firstResponseValue,
              t.firstResponseUnit
            ),
            resolutionMinutes: toMinutes(t.resolutionValue, t.resolutionUnit),
          }));
          await slaService.updatePolicies(payload);
        } finally {
          set({ isSaving: false });
        }
      },

      fetchFromApi: async () => {
        try {
          const apiPolicies = await slaService.getPolicies();
          if (!apiPolicies || apiPolicies.length === 0) return;
          const mappedTargets: SlaPriorityTarget[] = apiPolicies.map((p) => {
            const resp = fromMinutes(p.responseMinutes);
            const res = fromMinutes(p.resolutionMinutes);
            const rawPriority = p.priority.toLowerCase();
            const priority: SlaPriorityLevel =
              rawPriority === 'urgent' || rawPriority === 'critical'
                ? 'Urgent'
                : rawPriority === 'high'
                  ? 'High'
                  : rawPriority === 'low'
                    ? 'Low'
                    : 'Normal';
            return {
              priority,
              firstResponseValue: resp.value,
              firstResponseUnit: resp.unit,
              resolutionValue: res.value,
              resolutionUnit: res.unit,
            };
          });
          get().updateActiveTargets(mappedTargets);
        } catch {
          // Keep persisted state if API is unavailable
        }
      },

      resetToDefault: () => {
        set({
          policies: SEED_POLICIES,
          activePolicyId: DEFAULT_MAIN_POLICY.id,
        });
      },

      addPolicy: (policyInput) => {
        const id = `policy-${Date.now()}`;
        const newPolicy: SlaPolicyData = { ...policyInput, id };
        set((state) => ({
          policies: [...state.policies, newPolicy],
          activePolicyId: id,
        }));
        return id;
      },

      deletePolicy: (id) => {
        set((state) => {
          const filtered = state.policies.filter((p) => p.id !== id);
          const nextActive =
            state.activePolicyId === id
              ? filtered[0]?.id || ''
              : state.activePolicyId;
          return {
            policies: filtered,
            activePolicyId: nextActive,
          };
        });
      },
    }),
    {
      name: 'fieldops-sla-policies-v1',
    }
  )
);
