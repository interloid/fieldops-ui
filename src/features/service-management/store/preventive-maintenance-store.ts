import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type PmFrequency = 'Monthly' | 'Quarterly' | 'Semi-Annual' | 'Annual';
export type PmPlanStatus = 'Scheduled' | 'Due Soon' | 'Overdue' | 'Paused';

export type PmChecklistItem = {
    id: string;
    task: string;
    completed: boolean;
};

export type MaintenancePlan = {
    id: string;
    planCode: string;
    title: string;
    customer: string;
    assetName: string;
    site: string;
    frequency: PmFrequency;
    assignedTechnician: string;
    estimatedHours: number;
    nextDueDate: string;
    lastCompletedDate?: string;
    status: PmPlanStatus;
    checklist: PmChecklistItem[];
};

const SEED_PLANS: MaintenancePlan[] = [
    {
        id: 'PM-201',
        planCode: 'PM-HVAC-01',
        title: 'Chiller Condenser & Refrigerant Audit',
        customer: 'Pepsi',
        assetName: 'Carrier Chiller 30XA',
        site: 'Andheri Bottling Plant',
        frequency: 'Quarterly',
        assignedTechnician: 'Arjun Mehta',
        estimatedHours: 3.5,
        nextDueDate: '2026-11-30',
        lastCompletedDate: '2026-08-30',
        status: 'Due Soon',
        checklist: [
            { id: 'c1', task: 'Inspect condenser coils & clean fins', completed: true },
            { id: 'c2', task: 'Verify refrigerant subcooling & superheat', completed: false },
            { id: 'c3', task: 'Test oil differential pressure switch', completed: false },
            { id: 'c4', task: 'Log compressor amp draw across all phases', completed: false },
        ],
    },
    {
        id: 'PM-202',
        planCode: 'PM-CMP-02',
        title: 'Air Compressor Oil & Separator Service',
        customer: 'Coca-Cola',
        assetName: 'Atlas Air Compressor',
        site: 'Whitefield Bottling Line',
        frequency: 'Monthly',
        assignedTechnician: 'Sneha Rao',
        estimatedHours: 2.0,
        nextDueDate: '2026-11-22',
        lastCompletedDate: '2026-10-22',
        status: 'Overdue',
        checklist: [
            { id: 'c5', task: 'Drain moisture trap & verify auto-drain', completed: false },
            { id: 'c6', task: 'Replace air/oil separator cartridge', completed: false },
            { id: 'c7', task: 'Inspect V-belt tension & alignment', completed: false },
        ],
    },
    {
        id: 'PM-203',
        planCode: 'PM-PMP-03',
        title: 'Booster Pump Seal & Impeller Check',
        customer: 'Amazon',
        assetName: 'Grundfos Water Pump',
        site: 'Fulfillment Center HYD-1',
        frequency: 'Quarterly',
        assignedTechnician: 'Priya Nair',
        estimatedHours: 2.5,
        nextDueDate: '2026-12-18',
        lastCompletedDate: '2026-09-18',
        status: 'Scheduled',
        checklist: [
            { id: 'c8', task: 'Check mechanical seal for weeping', completed: true },
            { id: 'c9', task: 'Measure vibration velocity (mm/s)', completed: true },
            { id: 'c10', task: 'Verify check-valve non-return operation', completed: false },
        ],
    },
    {
        id: 'PM-204',
        planCode: 'PM-RTU-04',
        title: 'Rooftop Unit Belt, Filter & Economizer PM',
        customer: 'Nestle',
        assetName: 'Daikin Rooftop Unit',
        site: 'Gurgaon Distribution Center',
        frequency: 'Semi-Annual',
        assignedTechnician: 'Rahul Verma',
        estimatedHours: 4.0,
        nextDueDate: '2026-12-05',
        lastCompletedDate: '2026-06-05',
        status: 'Due Soon',
        checklist: [
            { id: 'c11', task: 'Replace MERV-13 supply air filters', completed: false },
            { id: 'c12', task: 'Calibrate outside air damper actuator', completed: false },
            { id: 'c13', task: 'Tighten electrical lugs & test contactors', completed: false },
        ],
    },
];

function advanceDate(isoDate: string, frequency: PmFrequency): string {
    const d = new Date(isoDate);
    if (Number.isNaN(d.getTime())) return '2027-01-15';
    const months =
        frequency === 'Monthly'
            ? 1
            : frequency === 'Quarterly'
              ? 3
              : frequency === 'Semi-Annual'
                ? 6
                : 12;
    d.setMonth(d.getMonth() + months);
    return d.toISOString().slice(0, 10);
}

type PmState = {
    plans: MaintenancePlan[];
    addPlan: (
        input: Omit<MaintenancePlan, 'id' | 'planCode' | 'status' | 'checklist'> & {
            checklistTasks: string[];
        },
    ) => void;
    toggleChecklistItem: (planId: string, itemId: string) => void;
    completeAndAdvance: (planId: string) => void;
    togglePause: (planId: string) => void;
    removePlan: (planId: string) => void;
};

export const useMaintenancePlansStore = create<PmState>()(
    persist(
        (set) => ({
            plans: SEED_PLANS,
            addPlan: (input) => {
                const num = Math.floor(10 + Math.random() * 89);
                const created: MaintenancePlan = {
                    id: `PM-${num + 200}`,
                    planCode: `PM-SCH-${num}`,
                    title: input.title,
                    customer: input.customer,
                    assetName: input.assetName,
                    site: input.site,
                    frequency: input.frequency,
                    assignedTechnician: input.assignedTechnician,
                    estimatedHours: input.estimatedHours,
                    nextDueDate: input.nextDueDate,
                    status: 'Scheduled',
                    checklist: input.checklistTasks.map((task, idx) => ({
                        id: `chk-${Date.now()}-${idx}`,
                        task,
                        completed: false,
                    })),
                };
                set((state) => ({ plans: [created, ...state.plans] }));
            },
            toggleChecklistItem: (planId, itemId) => {
                set((state) => ({
                    plans: state.plans.map((p) =>
                        p.id === planId
                            ? {
                                  ...p,
                                  checklist: p.checklist.map((c) =>
                                      c.id === itemId
                                          ? { ...c, completed: !c.completed }
                                          : c,
                                  ),
                              }
                            : p,
                    ),
                }));
            },
            completeAndAdvance: (planId) => {
                const today = new Date().toISOString().slice(0, 10);
                set((state) => ({
                    plans: state.plans.map((p) =>
                        p.id === planId
                            ? {
                                  ...p,
                                  lastCompletedDate: today,
                                  nextDueDate: advanceDate(p.nextDueDate, p.frequency),
                                  status: 'Scheduled',
                                  checklist: p.checklist.map((c) => ({
                                      ...c,
                                      completed: false,
                                  })),
                              }
                            : p,
                    ),
                }));
            },
            togglePause: (planId) => {
                set((state) => ({
                    plans: state.plans.map((p) =>
                        p.id === planId
                            ? {
                                  ...p,
                                  status:
                                      p.status === 'Paused'
                                          ? 'Scheduled'
                                          : 'Paused',
                              }
                            : p,
                    ),
                }));
            },
            removePlan: (planId) => {
                set((state) => ({
                    plans: state.plans.filter((p) => p.id !== planId),
                }));
            },
        }),
        { name: 'fieldops-pm-plans-v1' },
    ),
);
