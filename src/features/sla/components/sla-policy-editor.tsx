'use client';

import { useState, useEffect } from 'react';
import {
  Plus,
  Calendar,
  CalendarDays,
  Clock,
  Users,
  ChevronDown,
  X,
  Pencil,
  Trash2,
  Bell,
  Check,
  Palmtree,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Activity,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { StatCard } from '@/components/ui/stat-card';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { toast } from '@/components/ui/toast';
import { cn } from '@/lib/cn';
import { slaService, type SlaSummary } from '@/services/sla.service';
import { useCustomersStore } from '@/store/customers-store';
import { useSlaPoliciesStore } from '@/store/sla-policies-store';
import { EditBusinessHoursDialog } from './edit-business-hours-dialog';
import { HolidayDialog } from './holiday-dialog';
import { SlaPoliciesModal } from './sla-policies-modal';
import type {
  SlaTimeUnit,
  SlaPriorityLevel,
  SlaHoliday,
} from '@/features/sla/types/sla-policy.types';

const PRIORITY_DOT_CLASS: Record<SlaPriorityLevel, string> = {
  Urgent: 'bg-danger',
  High: 'bg-warning',
  Normal: 'bg-info',
  Low: 'bg-success',
};

const ESCALATION_ROLES = [
  'Manager',
  'Supervisor',
  'Team Lead',
  'Dispatch Admin',
  'Director',
];

const TIME_UNITS: SlaTimeUnit[] = ['Minutes', 'Hours', 'Days'];

type SlaTab = 'targets' | 'schedule' | 'escalation';

export function SlaPolicyEditor() {
  const policy = useSlaPoliciesStore((s) => s.getActivePolicy());
  const isSaving = useSlaPoliciesStore((s) => s.isSaving);
  const fetchFromApi = useSlaPoliciesStore((s) => s.fetchFromApi);
  const updateActivePolicy = useSlaPoliciesStore((s) => s.updateActivePolicy);
  const updateActiveTargets = useSlaPoliciesStore((s) => s.updateActiveTargets);
  const updateActiveBusinessHours = useSlaPoliciesStore(
    (s) => s.updateActiveBusinessHours
  );
  const addHolidayToActive = useSlaPoliciesStore((s) => s.addHolidayToActive);
  const updateHolidayInActive = useSlaPoliciesStore(
    (s) => s.updateHolidayInActive
  );
  const removeHolidayFromActive = useSlaPoliciesStore(
    (s) => s.removeHolidayFromActive
  );
  const updateActiveNotifications = useSlaPoliciesStore(
    (s) => s.updateActiveNotifications
  );
  const saveChanges = useSlaPoliciesStore((s) => s.saveChanges);

  const storeCustomers = useCustomersStore((s) => s.items);
  const fetchCustomers = useCustomersStore((s) => s.fetch);

  const [activeTab, setActiveTab] = useState<SlaTab>('targets');
  const [summary, setSummary] = useState<SlaSummary | null>(null);

  useEffect(() => {
    if (storeCustomers.length === 0) {
      void fetchCustomers();
    }
    void fetchFromApi();
    slaService
      .getSummary()
      .then(setSummary)
      .catch(() => setSummary(null));
  }, [storeCustomers.length, fetchCustomers, fetchFromApi]);

  const customerOptions = Array.from(
    new Set([...storeCustomers.map((c) => c.name), ...policy.selectedCustomers])
  );

  const [isPoliciesModalOpen, setIsPoliciesModalOpen] = useState(false);
  const [isBusinessHoursDialogOpen, setIsBusinessHoursDialogOpen] =
    useState(false);
  const [isHolidayDialogOpen, setIsHolidayDialogOpen] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<SlaHoliday | null>(null);
  const [isCustomerPopoverOpen, setIsCustomerPopoverOpen] = useState(false);
  const [customerSearch, setCustomerSearch] = useState('');

  const handleSave = async () => {
    try {
      await saveChanges();
      toast.success(`Changes to "${policy.name}" saved`, {
        heading: 'SLA Policy',
      });
    } catch {
      toast.error('Failed to save SLA policy to server', {
        heading: 'SLA Policy',
      });
    }
  };

  const handleTargetChange = (
    priority: SlaPriorityLevel,
    field:
      | 'firstResponseValue'
      | 'firstResponseUnit'
      | 'resolutionValue'
      | 'resolutionUnit',
    val: number | SlaTimeUnit
  ) => {
    const next = policy.targets.map((t) =>
      t.priority === priority ? { ...t, [field]: val } : t
    );
    updateActiveTargets(next);
  };

  const toggleCustomer = (custName: string) => {
    if (policy.selectedCustomers.includes(custName)) {
      updateActivePolicy({
        selectedCustomers: policy.selectedCustomers.filter(
          (c) => c !== custName
        ),
      });
    } else {
      updateActivePolicy({
        selectedCustomers: [...policy.selectedCustomers, custName],
      });
    }
  };

  const removeCustomer = (custName: string) => {
    updateActivePolicy({
      selectedCustomers: policy.selectedCustomers.filter((c) => c !== custName),
    });
  };

  const handleOpenEditHoliday = (holiday: SlaHoliday) => {
    setEditingHoliday(holiday);
    setIsHolidayDialogOpen(true);
  };

  const handleOpenAddHoliday = () => {
    setEditingHoliday(null);
    setIsHolidayDialogOpen(true);
  };

  const handleSaveHoliday = (hData: {
    name: string;
    date: string;
    repeat: 'Once' | 'Every year';
  }) => {
    if (editingHoliday) {
      updateHolidayInActive(editingHoliday.id, hData);
      toast.success('Holiday updated', { heading: 'SLA Policy' });
    } else {
      addHolidayToActive(hData);
      toast.success('Holiday added', { heading: 'SLA Policy' });
    }
  };

  const filteredCustomers = customerOptions.filter((c) =>
    c.toLowerCase().includes(customerSearch.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-(--text-primary)">
              SLA Policies
            </h1>
            <Badge variant={policy.status === 'Active' ? 'success' : 'neutral'}>
              {policy.status}
            </Badge>
          </div>
          <p className="text-sm text-(--text-secondary)">
            Configure response & resolution targets, operating hours, and breach
            escalations.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsPoliciesModalOpen(true)}
          >
            Manage Policies
          </Button>
          <Button
            variant="primary"
            size="sm"
            loading={isSaving}
            onClick={() => void handleSave()}
          >
            Save Changes
          </Button>
        </div>
      </div>

      {/* Live SLA Summary KPI Strip */}
      {summary && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <StatCard
            title="Compliance Rate"
            value={`${Math.round(summary.compliance)}%`}
            icon={ShieldCheck}
            tone="primary"
          />
          <StatCard
            title="Tracked Work Orders"
            value={String(summary.total)}
            icon={Activity}
            tone="primary"
          />
          <StatCard
            title="Met"
            value={String(summary.counts.met)}
            icon={CheckCircle2}
            tone="success"
          />
          <StatCard
            title="At Risk"
            value={String(summary.counts.atRisk)}
            icon={AlertTriangle}
            tone="warning"
          />
          <StatCard
            title="Breached"
            value={String(summary.counts.breached)}
            icon={XCircle}
            tone="danger"
          />
        </div>
      )}

      {/* Policy Identity & Tab Bar */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_12%,var(--surface))] text-primary">
              <ShieldCheck size={20} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-(--text-primary)">
                {policy.name}
              </p>
              <p className="truncate text-xs text-(--text-secondary)">
                {policy.appliesTo === 'all'
                  ? 'Applies to all customers'
                  : `Applies to ${policy.selectedCustomers.length} selected customer(s)`}
              </p>
            </div>
          </div>

          {/* Rounded-full Liquid Tab Switch */}
          <div className="inline-flex items-center rounded-full bg-surface-muted p-1">
            {(
              [
                { id: 'targets', label: 'Targets & Scope' },
                { id: 'schedule', label: 'Hours & Holidays' },
                { id: 'escalation', label: 'Escalation' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-200 cursor-pointer',
                  activeTab === tab.id
                    ? 'bg-surface text-(--text-primary) shadow-sm'
                    : 'text-(--text-secondary) hover:text-(--text-primary)'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Tab 1: Targets & Scope */}
      {activeTab === 'targets' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="p-5 lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-(--text-primary)">
                  Priority SLA Targets
                </h2>
                <p className="text-xs text-(--text-secondary)">
                  Define first-response and resolution thresholds per priority.
                </p>
              </div>
            </div>

            <div className="divide-y divide-(--border-subtle) rounded-xl border border-(--border-subtle)">
              {policy.targets.map((target) => (
                <div
                  key={target.priority}
                  className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-3 sm:items-center"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        'h-2.5 w-2.5 rounded-full',
                        PRIORITY_DOT_CLASS[target.priority]
                      )}
                    />
                    <span className="text-sm font-semibold text-(--text-primary)">
                      {target.priority}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[11px] text-(--text-secondary)">
                      First Response
                    </Label>
                    <div className="flex items-center gap-1.5">
                      <Input
                        type="number"
                        min={1}
                        value={target.firstResponseValue}
                        onChange={(e) =>
                          handleTargetChange(
                            target.priority,
                            'firstResponseValue',
                            Math.max(1, Number(e.target.value) || 1)
                          )
                        }
                        className="h-8 w-20 text-xs"
                      />
                      <Select
                        value={target.firstResponseUnit}
                        onValueChange={(v) =>
                          handleTargetChange(
                            target.priority,
                            'firstResponseUnit',
                            v as SlaTimeUnit
                          )
                        }
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {TIME_UNITS.map((u) => (
                            <SelectItem key={u} value={u}>
                              {u}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[11px] text-(--text-secondary)">
                      Resolution Time
                    </Label>
                    <div className="flex items-center gap-1.5">
                      <Input
                        type="number"
                        min={1}
                        value={target.resolutionValue}
                        onChange={(e) =>
                          handleTargetChange(
                            target.priority,
                            'resolutionValue',
                            Math.max(1, Number(e.target.value) || 1)
                          )
                        }
                        className="h-8 w-20 text-xs"
                      />
                      <Select
                        value={target.resolutionUnit}
                        onValueChange={(v) =>
                          handleTargetChange(
                            target.priority,
                            'resolutionUnit',
                            v as SlaTimeUnit
                          )
                        }
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {TIME_UNITS.map((u) => (
                            <SelectItem key={u} value={u}>
                              {u}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="sla-name">Policy Name</Label>
              <Input
                id="sla-name"
                placeholder="e.g. Enterprise 24/7 SLA"
                value={policy.name}
                onChange={(e) => updateActivePolicy({ name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="sla-desc">Description</Label>
              <Textarea
                id="sla-desc"
                rows={3}
                placeholder="Describe when this SLA policy applies..."
                value={policy.description}
                onChange={(e) =>
                  updateActivePolicy({ description: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label>Customer Scope</Label>
              <Select
                value={policy.appliesTo}
                onValueChange={(v) =>
                  updateActivePolicy({ appliesTo: v as 'all' | 'selected' })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Customers</SelectItem>
                  <SelectItem value="selected">Selected Customers</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {policy.appliesTo === 'selected' && (
              <div className="space-y-2">
                <Popover
                  open={isCustomerPopoverOpen}
                  onOpenChange={setIsCustomerPopoverOpen}
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full justify-between"
                      leftIcon={<Users size={14} />}
                      rightIcon={ <ChevronDown size={14} />}
                    >
                      <span className="flex items-center gap-2">
                        
                        Select Customers ({policy.selectedCustomers.length})
                      </span>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-72 p-2" align="start">
                    <Input
                      placeholder="Search customers..."
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                      className="mb-2 h-8 text-xs"
                    />
                    <div className="max-h-48 overflow-y-auto space-y-1">
                      {filteredCustomers.length === 0 ? (
                        <p className="py-3 text-center text-xs text-(--text-secondary)">
                          No customers found
                        </p>
                      ) : (
                        filteredCustomers.map((cust) => {
                          const selected =
                            policy.selectedCustomers.includes(cust);
                          return (
                            <button
                              key={cust}
                              type="button"
                              onClick={() => toggleCustomer(cust)}
                              className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs hover:bg-surface-muted"
                            >
                              <span>{cust}</span>
                              {selected && (
                                <Check size={14} className="text-primary" />
                              )}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </PopoverContent>
                </Popover>

                <div className="flex flex-wrap gap-1.5">
                  {policy.selectedCustomers.map((c) => (
                    <Badge key={c} variant="neutral" className="gap-1 pr-1">
                      {c}
                      <button
                        type="button"
                        onClick={() => removeCustomer(c)}
                        className="rounded-full p-0.5 hover:bg-surface-muted"
                      >
                        <X size={11} />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Tab 2: Hours & Holidays */}
      {activeTab === 'schedule' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Clock size={18} className="text-primary" />
                <div>
                  <h2 className="text-base font-semibold text-(--text-primary)">
                    Business Hours
                  </h2>
                  <p className="text-xs text-(--text-secondary)">
                    {policy.calculationType === 'business_hours'
                      ? 'SLA timers pause outside operating hours.'
                      : '24/7 calendar hours.'}
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Pencil size={13} />}
                onClick={() => setIsBusinessHoursDialogOpen(true)}
              >
                Edit
              </Button>
            </div>

            <div className="rounded-xl border border-(--border-subtle) p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-(--text-secondary)">Working Days</span>
                <span className="font-medium text-(--text-primary)">
                  {policy.businessHours.workingDays.join(', ')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-(--text-secondary)">Hours</span>
                <span className="font-medium text-(--text-primary)">
                  {policy.businessHours.startTime} –{' '}
                  {policy.businessHours.endTime}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-(--text-secondary)">Timezone</span>
                <span className="font-medium text-(--text-primary)">
                  {policy.businessHours.timezone}
                </span>
              </div>
            </div>
          </Card>

          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Palmtree size={18} className="text-primary" />
                <div>
                  <h2 className="text-base font-semibold text-(--text-primary)">
                    Holidays
                  </h2>
                  <p className="text-xs text-(--text-secondary)">
                    SLA timers pause on observed holidays.
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Plus size={13} />}
                onClick={handleOpenAddHoliday}
              >
                Add Holiday
              </Button>
            </div>

            {policy.holidays.length === 0 ? (
              <p className="py-6 text-center text-xs text-(--text-secondary)">
                No holidays configured.
              </p>
            ) : (
              <div className="divide-y divide-(--border-subtle) rounded-xl border border-(--border-subtle)">
                {policy.holidays.map((h) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between px-4 py-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <CalendarDays
                        size={14}
                        className="text-(--text-secondary)"
                      />
                      <div>
                        <p className="font-medium text-(--text-primary)">
                          {h.name}
                        </p>
                        <p className="text-[11px] text-(--text-secondary)">
                          {h.date} · {h.repeat}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenEditHoliday(h)}
                      >
                        <Pencil size={13} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeHolidayFromActive(h.id)}
                      >
                        <Trash2 size={13} className="text-danger" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Tab 3: Escalation */}
      {activeTab === 'escalation' && (
        <Card className="p-5 space-y-5 max-w-2xl">
          <div className="flex items-center gap-2.5">
            <Bell size={18} className="text-primary" />
            <div>
              <h2 className="text-base font-semibold text-(--text-primary)">
                Breach Notifications & Escalation
              </h2>
              <p className="text-xs text-(--text-secondary)">
                Alert owners before SLA breach and escalate overdue work orders.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-(--border-subtle) p-4">
            <div>
              <p className="text-sm font-medium text-(--text-primary)">
                Notify Before Breach
              </p>
              <p className="text-xs text-(--text-secondary)">
                Send warning alert ahead of SLA deadline.
              </p>
            </div>
            <Switch
              checked={policy.notifications.notifyBeforeBreach}
              onCheckedChange={(checked) =>
                updateActiveNotifications({ notifyBeforeBreach: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-(--border-subtle) p-4">
            <div>
              <p className="text-sm font-medium text-(--text-primary)">
                Escalate On Breach
              </p>
              <p className="text-xs text-(--text-secondary)">
                Automatically notify escalation role when SLA breaches.
              </p>
            </div>
            <Switch
              checked={policy.notifications.escalateOnBreach}
              onCheckedChange={(checked) =>
                updateActiveNotifications({ escalateOnBreach: checked })
              }
            />
          </div>

          {policy.notifications.escalateOnBreach && (
            <div className="space-y-2">
              <Label>Escalate To Role</Label>
              <Select
                value={policy.notifications.escalateToRole}
                onValueChange={(v) =>
                  updateActiveNotifications({ escalateToRole: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ESCALATION_ROLES.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </Card>
      )}

      {/* Dialogs */}
      <SlaPoliciesModal
        open={isPoliciesModalOpen}
        onOpenChange={setIsPoliciesModalOpen}
      />
      <EditBusinessHoursDialog
        open={isBusinessHoursDialogOpen}
        onOpenChange={setIsBusinessHoursDialogOpen}
        businessHours={policy.businessHours}
        onSave={updateActiveBusinessHours}
      />
      <HolidayDialog
        open={isHolidayDialogOpen}
        onOpenChange={setIsHolidayDialogOpen}
        holiday={editingHoliday}
        onSave={handleSaveHoliday}
      />
    </div>
  );
}
