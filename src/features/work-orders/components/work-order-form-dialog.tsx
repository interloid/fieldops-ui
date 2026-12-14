'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ClipboardList, MapPin, UserCog } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import { ChangesReview } from '@/components/ui/changes-review';
import { FormField, FormSection, FormSelect } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/toast';
import { cn } from '@/lib/cn';
import { computeChanges } from '@/lib/diff';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import { useTechniciansStore } from '@/store/technicians-store';
import { useCustomersStore } from '@/store/customers-store';
import { useOperatorsStore } from '@/store/operators-store';

import {
  SERVICE_TYPES,
  WORK_ORDER_PRIORITIES,
  WORK_ORDER_STATUSES,
  type WorkOrder,
  type WorkOrderFormInput,
  workOrderFormSchema,
} from '../data/work-orders';

type Props = Readonly<{
  trigger?: ReactNode;
  workOrder?: WorkOrder;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}>;

const fieldLabels: Partial<Record<keyof WorkOrderFormInput, string>> = {
  customer: 'Customer',
  serviceType: 'Service Type',
  priority: 'Priority',
  status: 'Status',
  technician: 'Technician',
  location: 'Service Location',
  contactName: 'Contact Name',
  contactPhone: 'Contact Phone',
  contactEmail: 'Contact Email',
  due: 'SLA Due Date',
  scheduledDate: 'Scheduled Date',
  estimatedHours: 'Estimated Hours',
  description: 'Description',
};

const emptyDefaults: WorkOrderFormInput = {
  customer: '',
  customerId: '',
  serviceType: 'Repair',
  priority: 'Medium',
  status: 'Open',
  technician: '',
  technicianId: '',
  location: '',
  contactName: '',
  contactPhone: '',
  contactEmail: '',
  due: '',
  scheduledDate: '',
  estimatedHours: 2,
  description: '',
};

type Step = 1 | 2 | 3;

const STEPS: { n: Step; label: string; Icon: typeof ClipboardList }[] = [
  { n: 1, label: 'Service', Icon: ClipboardList },
  { n: 2, label: 'Assignment', Icon: UserCog },
  { n: 3, label: 'Site & contact', Icon: MapPin },
];

// Fields validated before leaving each step.
const STEP_FIELDS: Record<Step, (keyof WorkOrderFormInput)[]> = {
  1: ['customer', 'serviceType', 'priority', 'status', 'description'],
  2: ['technician', 'estimatedHours', 'scheduledDate', 'due'],
  3: ['location', 'contactName', 'contactPhone', 'contactEmail'],
};

export function WorkOrderFormDialog({
  trigger,
  workOrder,
  open: controlledOpen,
  onOpenChange,
}: Props) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;
  const add = useWorkOrdersStore((s) => s.add);
  const update = useWorkOrdersStore((s) => s.update);
  const technicians = useTechniciansStore((s) => s.items);
  const fetchTechnicians = useTechniciansStore((s) => s.fetch);
  const techniciansLoading = useTechniciansStore((s) => s.loading);
  const customers = useCustomersStore((s) => s.items);
  const fetchCustomers = useCustomersStore((s) => s.fetch);
  const operators = useOperatorsStore((s) => s.items);
  const fetchOperators = useOperatorsStore((s) => s.fetch);
  const isEdit = Boolean(workOrder);
  const [step, setStep] = useState<Step>(1);
  const [reviewing, setReviewing] = useState(false);
  const [pending, setPending] = useState<WorkOrderFormInput | null>(null);
  const [selectedOperatorId, setSelectedOperatorId] = useState<string>('');
  const [operatorSearch, setOperatorSearch] = useState('');
  const [technicianSearch, setTechnicianSearch] = useState('');

  useEffect(() => {
    if (open) {
      fetchTechnicians();
      fetchCustomers();
      fetchOperators();
    }
  }, [open, fetchTechnicians, fetchCustomers, fetchOperators]);

  const defaults: WorkOrderFormInput = workOrder
    ? {
        ...emptyDefaults,
        ...workOrder,
        technicianId:
          workOrder.technicianId ?? workOrder.technicianDetails?.id ?? '',
      }
    : emptyDefaults;

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    watch,
    trigger: validate,
    formState: { errors },
  } = useForm<WorkOrderFormInput>({
    resolver: zodResolver(workOrderFormSchema),
    defaultValues: defaults,
  });

  useEffect(() => {
    if (open) {
      reset(defaults);
      /* eslint-disable-next-line react-hooks/set-state-in-effect */
      setStep(1);
      /* eslint-disable-next-line react-hooks/set-state-in-effect */
      setReviewing(false);
      /* eslint-disable-next-line react-hooks/set-state-in-effect */
      setPending(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const changes = pending ? computeChanges(defaults, pending, fieldLabels) : [];

  const next = async () => {
    const valid = await validate(STEP_FIELDS[step]);
    if (valid) setStep((s) => Math.min(3, s + 1) as Step);
  };

  const onSubmit = (values: WorkOrderFormInput) => {
    if (!isEdit) {
      add(values);
      toast.success('Work order created successfully');
      setOpen(false);
      return;
    }
    const diff = computeChanges(defaults, values, fieldLabels);
    if (diff.length === 0) {
      setOpen(false);
      return;
    }
    setPending(values);
    setReviewing(true);
  };

  const confirmUpdate = () => {
    if (workOrder && pending) {
      update(workOrder.id, pending);
      toast.success(
        `Work order ${workOrder.workOrderNo || workOrder.id} updated successfully`
      );
    }
    setOpen(false);
  };

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      {trigger && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
      <DrawerContent className="max-w-2xl sm:max-w-2xl">
        <DrawerHeader>
          <DrawerTitle>
            {isEdit
              ? `Edit ${workOrder?.workOrderNo || workOrder?.id}`
              : 'Create Work Order'}
          </DrawerTitle>
          <DrawerDescription>
            {isEdit
              ? 'Update the details for this work order.'
              : 'Capture the request in a few quick steps.'}
          </DrawerDescription>
        </DrawerHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-1 flex-col overflow-hidden"
        >
          <DrawerBody className="space-y-6">
            {!reviewing && (
              <FormSection
                title="Service Details"
                description="What needs to be done and how urgent it is."
                icon={<ClipboardList size={15} />}
              >
                <FormField
                  label="Customer"
                  htmlFor="customer"
                  required
                  error={errors.customer?.message}
                >
                  <FormSelect
                    control={control}
                    name="customer"
                    placeholder="Select customer..."
                    options={customers.map((c) => c.name)}
                  />
                </FormField>

                <FormField label="Service Type" required>
                  <FormSelect
                    control={control}
                    name="serviceType"
                    options={SERVICE_TYPES}
                  />
                </FormField>

                <FormField label="Priority" required>
                  <FormSelect
                    control={control}
                    name="priority"
                    options={WORK_ORDER_PRIORITIES}
                  />
                </FormField>

                <FormField label="Status" required>
                  <FormSelect
                    control={control}
                    name="status"
                    options={WORK_ORDER_STATUSES}
                  />
                </FormField>

                <FormField
                  label="Description"
                  htmlFor="description"
                  className="sm:col-span-2"
                  hint="Add any relevant context for the technician."
                >
                  <Textarea
                    id="description"
                    placeholder="Describe the issue or scope of work…"
                    {...register('description')}
                  />
                </FormField>
              </FormSection>
            )}

            {!reviewing && (
              <FormSection
                title="Assignment & Scheduling"
                description="Who is responsible and when it is due."
                icon={<UserCog size={15} />}
              >
                <FormField label="Operator" htmlFor="operator">
                  <Select
                    value={selectedOperatorId}
                    onValueChange={(id) => {
                      setSelectedOperatorId(id);
                      setValue('technicianId', '');
                      setValue('technician', '');
                    }}
                  >
                    <SelectTrigger id="operator">
                      <SelectValue placeholder="Select operator..." />
                    </SelectTrigger>
                    <SelectContent>
                      <div className="p-1.5">
                        <Input
                          value={operatorSearch}
                          onChange={(e) => setOperatorSearch(e.target.value)}
                          onKeyDown={(e) => e.stopPropagation()}
                          placeholder="Search operator..."
                          className="h-8 text-xs"
                        />
                      </div>
                      {operators
                        .filter((o) =>
                          o.name
                            .toLowerCase()
                            .includes(operatorSearch.trim().toLowerCase())
                        )
                        .map((o) => (
                          <SelectItem key={o.id} value={o.id}>
                            {o.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </FormField>

                <FormField
                  label="Technician"
                  htmlFor="technician"
                  required
                  error={errors.technician?.message}
                >
                  <Controller
                    control={control}
                    name="technicianId"
                    render={({ field }) => (
                      <Select
                        value={field.value || ''}
                        onValueChange={(val) => {
                          field.onChange(val);
                          const selected = technicians.find(
                            (t) => t.id === val
                          );
                          if (selected) {
                            setValue('technician', selected.name, {
                              shouldValidate: true,
                            });
                          }
                        }}
                      >
                        <SelectTrigger id="technician" className="w-full">
                          <SelectValue
                            placeholder={
                              techniciansLoading
                                ? 'Loading technicians...'
                                : 'Select technician'
                            }
                          >
                            {watch('technician') ||
                              (techniciansLoading
                                ? 'Loading technicians...'
                                : 'Select technician')}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <div className="p-1.5">
                            <Input
                              value={technicianSearch}
                              onChange={(e) =>
                                setTechnicianSearch(e.target.value)
                              }
                              onKeyDown={(e) => e.stopPropagation()}
                              placeholder="Search technician..."
                              className="h-8 text-xs"
                            />
                          </div>
                          {technicians
                            .filter((t) => {
                              const q = technicianSearch.trim().toLowerCase();
                              const matchesQuery =
                                !q ||
                                t.name.toLowerCase().includes(q) ||
                                t.role.toLowerCase().includes(q);
                              if (!selectedOperatorId) return false;
                              const op = operators.find(
                                (o) => o.id === selectedOperatorId
                              );
                              const opName = op?.name?.toLowerCase();
                              const techOrg = (
                                t as { organizationName?: string }
                              ).organizationName?.toLowerCase();
                              return (
                                matchesQuery &&
                                Boolean(techOrg && opName && techOrg === opName)
                              );
                            })
                            .map((t) => (
                              <SelectItem key={t.id} value={t.id}>
                                <div className="flex items-center justify-between gap-3 w-full">
                                  <span>{t.name}</span>
                                  <span className="text-xs text-(--text-muted)">
                                    {t.role} • {t.status}
                                  </span>
                                </div>
                              </SelectItem>
                            ))}
                          {field.value &&
                            !technicians.some((t) => t.id === field.value) && (
                              <SelectItem value={field.value}>
                                {watch('technician') || 'Current Technician'}
                              </SelectItem>
                            )}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </FormField>

                <FormField
                  label="Estimated Hours"
                  htmlFor="estimatedHours"
                  required
                  error={errors.estimatedHours?.message}
                >
                  <Input
                    id="estimatedHours"
                    type="number"
                    step="0.5"
                    min={0}
                    {...register('estimatedHours', {
                      valueAsNumber: true,
                    })}
                  />
                </FormField>

                <FormField label="Scheduled Date" htmlFor="scheduledDate">
                  <Input
                    id="scheduledDate"
                    type="date"
                    {...register('scheduledDate')}
                  />
                </FormField>

                <FormField
                  label="SLA Due Date"
                  htmlFor="due"
                  required
                  error={errors.due?.message}
                >
                  <Input id="due" type="date" {...register('due')} />
                </FormField>
              </FormSection>
            )}

            {!reviewing && (
              <FormSection
                title="Site & Contact"
                description="Where the work happens and who to reach."
                icon={<MapPin size={15} />}
              >
                <FormField
                  label="Service Location"
                  htmlFor="location"
                  required
                  className="sm:col-span-2"
                  error={errors.location?.message}
                >
                  <Input
                    id="location"
                    placeholder="123 Industrial Ave, Mumbai"
                    {...register('location')}
                  />
                </FormField>

                <FormField label="Contact Name" htmlFor="contactName">
                  <Input
                    id="contactName"
                    placeholder="On-site contact"
                    {...register('contactName')}
                  />
                </FormField>

                <FormField label="Contact Phone" htmlFor="contactPhone">
                  <Input
                    id="contactPhone"
                    placeholder="+91 98765 43210"
                    {...register('contactPhone')}
                  />
                </FormField>

                <FormField
                  label="Contact Email"
                  htmlFor="contactEmail"
                  className="sm:col-span-2"
                  error={errors.contactEmail?.message}
                >
                  <Input
                    id="contactEmail"
                    type="email"
                    placeholder="contact@customer.com"
                    {...register('contactEmail')}
                  />
                </FormField>
              </FormSection>
            )}

            {reviewing && <ChangesReview changes={changes} />}
          </DrawerBody>

          <DrawerFooter className="flex-row items-center justify-end gap-2.5">
            {reviewing ? (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setReviewing(false)}
                >
                  Back
                </Button>
                <Button type="button" onClick={confirmUpdate}>
                  Confirm Update
                </Button>
              </>
            ) : (
              <>
                <DrawerClose asChild>
                  <Button type="button" variant="ghost">
                    Cancel
                  </Button>
                </DrawerClose>
                <Button type="submit">
                  {isEdit ? 'Review Changes' : 'Create Work Order'}
                </Button>
              </>
            )}
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
