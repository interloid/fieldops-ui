'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Award, BadgeCheck, UserRound } from 'lucide-react';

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
import { toast } from '@/components/ui/toast';
import { computeChanges } from '@/lib/diff';
import { useTechniciansStore } from '@/store/technicians-store';

import {
  TECHNICIAN_DEPARTMENTS,
  TECHNICIAN_REGIONS,
  TECHNICIAN_STATUSES,
  type Technician,
  type TechnicianFormInput,
  technicianFormSchema,
} from '../data/technicians';

type Props = Readonly<{
  trigger?: ReactNode;
  technician?: Technician;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}>;

const fieldLabels: Partial<Record<keyof TechnicianFormInput, string>> = {
  name: 'Full Name',
  role: 'Role / Title',
  department: 'Department',
  status: 'Availability',
  region: 'Region',
  email: 'Email',
  phone: 'Phone',
  employeeId: 'Employee ID',
  hireDate: 'Hire Date',
  activeJobs: 'Active Jobs',
  rating: 'Rating',
  skills: 'Skills',
  password: 'Initial Password',
};

const emptyDefaults: TechnicianFormInput = {
  name: '',
  role: '',
  department: 'HVAC',
  status: 'Off Duty',
  region: 'North Zone',
  email: '',
  phone: '',
  employeeId: '',
  hireDate: '',
  activeJobs: 0,
  rating: 4.5,
  skills: '',
  password: '',
};

export function TechnicianFormDialog({
  trigger,
  technician,
  open: controlledOpen,
  onOpenChange,
}: Props) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;
  const add = useTechniciansStore((s) => s.add);
  const update = useTechniciansStore((s) => s.update);
  const isEdit = Boolean(technician);
  const [reviewing, setReviewing] = useState(false);
  const [pending, setPending] = useState<TechnicianFormInput | null>(null);

  const defaults: TechnicianFormInput = technician
    ? { ...emptyDefaults, ...technician, skills: technician.skills.join(', ') }
    : emptyDefaults;

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<TechnicianFormInput>({
    resolver: zodResolver(technicianFormSchema),
    defaultValues: defaults,
  });

  useEffect(() => {
    if (open) {
      reset(defaults);
      /* eslint-disable-next-line react-hooks/set-state-in-effect */
      setReviewing(false);
      /* eslint-disable-next-line react-hooks/set-state-in-effect */
      setPending(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const changes = pending ? computeChanges(defaults, pending, fieldLabels) : [];

  const toPayload = (values: TechnicianFormInput) => ({
    ...values,
    skills: values.skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  });

  const onSubmit = (values: TechnicianFormInput) => {
    if (!isEdit) {
      add(toPayload(values));
      toast.success(`Technician "${values.name}" added successfully`);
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
    if (technician && pending) {
      update(technician.id, toPayload(pending));
      toast.success(`Technician "${technician.name}" updated successfully`);
    }
    setOpen(false);
  };

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      {trigger && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
      <DrawerContent className="max-w-2xl sm:max-w-2xl">
        <DrawerHeader>
          <DrawerTitle>
            {isEdit ? `Edit ${technician?.name}` : 'Add Technician'}
          </DrawerTitle>
          <DrawerDescription>
            {isEdit
              ? 'Update this technician’s profile.'
              : 'Onboard a new technician to your workforce.'}
          </DrawerDescription>
        </DrawerHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-1 flex-col overflow-hidden"
        >
          <DrawerBody className="space-y-6">
            <div className={reviewing ? 'hidden' : 'space-y-7'}>
              <FormSection
                title="Profile"
                description="Basic identity and contact information."
                icon={<UserRound size={15} />}
              >
                <FormField
                  label="Full Name"
                  htmlFor="name"
                  required
                  error={errors.name?.message}
                >
                  <Input id="name" {...register('name')} />
                </FormField>

                <FormField label="Employee ID" htmlFor="employeeId">
                  <Input
                    id="employeeId"
                    placeholder="EMP-1007"
                    {...register('employeeId')}
                  />
                </FormField>

                <FormField
                  label="Email"
                  htmlFor="email"
                  required
                  error={errors.email?.message}
                >
                  <Input id="email" type="email" {...register('email')} />
                </FormField>

                <FormField
                  label="Phone"
                  htmlFor="phone"
                  required
                  error={errors.phone?.message}
                >
                  <Input id="phone" {...register('phone')} />
                </FormField>

                {!isEdit && (
                  <FormField
                    label="Initial Password"
                    htmlFor="password"
                    hint="Optional login password. Defaults to Password123! if blank."
                    error={errors.password?.message}
                  >
                    <Input
                      id="password"
                      type="password"
                      placeholder="Leave blank for Password123!"
                      {...register('password')}
                    />
                  </FormField>
                )}
              </FormSection>

              <FormSection
                title="Role & Assignment"
                description="Where this technician fits in the organization."
                icon={<BadgeCheck size={15} />}
              >
                <FormField
                  label="Role / Title"
                  htmlFor="role"
                  required
                  error={errors.role?.message}
                >
                  <Input
                    id="role"
                    placeholder="Senior HVAC Technician"
                    {...register('role')}
                  />
                </FormField>

                <FormField label="Department" required>
                  <FormSelect
                    control={control}
                    name="department"
                    options={TECHNICIAN_DEPARTMENTS}
                  />
                </FormField>

                <FormField label="Region" required>
                  <FormSelect
                    control={control}
                    name="region"
                    options={TECHNICIAN_REGIONS}
                  />
                </FormField>

                <FormField label="Availability" required>
                  <FormSelect
                    control={control}
                    name="status"
                    options={TECHNICIAN_STATUSES}
                  />
                </FormField>

                <FormField label="Hire Date" htmlFor="hireDate">
                  <Input id="hireDate" type="date" {...register('hireDate')} />
                </FormField>
              </FormSection>

              <FormSection
                title="Skills & Performance"
                description="Capabilities and current workload."
                icon={<Award size={15} />}
              >
                <FormField
                  label="Skills"
                  htmlFor="skills"
                  required
                  className="sm:col-span-2"
                  hint="Separate skills with commas."
                  error={errors.skills?.message}
                >
                  <Input
                    id="skills"
                    placeholder="HVAC, Electrical, Plumbing"
                    {...register('skills')}
                  />
                </FormField>

                <FormField
                  label="Active Jobs"
                  htmlFor="activeJobs"
                  error={errors.activeJobs?.message}
                >
                  <Input
                    id="activeJobs"
                    type="number"
                    min={0}
                    {...register('activeJobs', {
                      valueAsNumber: true,
                    })}
                  />
                </FormField>

                <FormField
                  label="Rating"
                  htmlFor="rating"
                  error={errors.rating?.message}
                >
                  <Input
                    id="rating"
                    type="number"
                    step="0.1"
                    min={0}
                    max={5}
                    {...register('rating', {
                      valueAsNumber: true,
                    })}
                  />
                </FormField>
              </FormSection>
            </div>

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
                  {isEdit ? 'Review Changes' : 'Add Technician'}
                </Button>
              </>
            )}
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
