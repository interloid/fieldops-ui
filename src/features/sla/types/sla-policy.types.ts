export type SlaTimeUnit = 'Minutes' | 'Hours' | 'Days';

export type SlaPriorityLevel = 'Urgent' | 'High' | 'Normal' | 'Low';

export type SlaPriorityTarget = {
    priority: SlaPriorityLevel;
    firstResponseValue: number;
    firstResponseUnit: SlaTimeUnit;
    resolutionValue: number;
    resolutionUnit: SlaTimeUnit;
};

export type SlaHoliday = {
    id: string;
    name: string;
    date: string; // ISO or 'Nov 9, 2026'
    repeat: 'Once' | 'Every year';
};

export type SlaBusinessHours = {
    workingDays: string[]; // e.g. ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
    startTime: string; // '10:00'
    endTime: string; // '12:00'
    timezone: string;
};

export type SlaNotifications = {
    notifyBeforeBreach: boolean;
    notifyBeforeBreachValue: number;
    notifyBeforeBreachUnit: SlaTimeUnit;
    escalateOnBreach: boolean;
    escalateToRole: string;
};

export type SlaPolicyStatus = 'Active' | 'Inactive' | 'Draft';

export type SlaAppliesTo = 'all' | 'selected';

export type SlaPolicyData = {
    id: string;
    name: string;
    status: SlaPolicyStatus;
    description: string;
    appliesTo: SlaAppliesTo;
    selectedCustomers: string[]; // Customer names or IDs
    isDefault: boolean;
    targets: SlaPriorityTarget[];
    calculationType: '24/7' | 'business_hours';
    businessHours: SlaBusinessHours;
    holidays: SlaHoliday[];
    notifications: SlaNotifications;
};
