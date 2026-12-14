'use client';

import { useState } from 'react';
import {
    Drawer,
    DrawerBody,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
} from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Check, Trash2, Clock, Users } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useSlaPoliciesStore } from '@/store/sla-policies-store';
import { toast } from '@/components/ui/toast';
import type { SlaPolicyData } from '@/features/sla/types/sla-policy.types';

type SlaPoliciesModalProps = Readonly<{
    open: boolean;
    onOpenChange: (open: boolean) => void;
}>;

export function SlaPoliciesModal({ open, onOpenChange }: SlaPoliciesModalProps) {
    const policies = useSlaPoliciesStore((s) => s.policies);
    const activePolicyId = useSlaPoliciesStore((s) => s.activePolicyId);
    const setActivePolicyId = useSlaPoliciesStore((s) => s.setActivePolicyId);
    const addPolicy = useSlaPoliciesStore((s) => s.addPolicy);
    const deletePolicy = useSlaPoliciesStore((s) => s.deletePolicy);

    const [isCreating, setIsCreating] = useState(false);
    const [newPolicyName, setNewPolicyName] = useState('');

    const handleSelectPolicy = (id: string) => {
        setActivePolicyId(id);
        onOpenChange(false);
        toast.success('Switched SLA Policy', { heading: 'SLA Policies' });
    };

    const handleCreateNew = () => {
        if (!newPolicyName.trim()) return;

        const newId = addPolicy({
            name: newPolicyName.trim(),
            status: 'Active',
            description: '',
            appliesTo: 'all',
            selectedCustomers: [],
            isDefault: false,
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
                    firstResponseValue: 2,
                    firstResponseUnit: 'Hours',
                    resolutionValue: 1,
                    resolutionUnit: 'Days',
                },
                {
                    priority: 'Normal',
                    firstResponseValue: 4,
                    firstResponseUnit: 'Hours',
                    resolutionValue: 2,
                    resolutionUnit: 'Days',
                },
                {
                    priority: 'Low',
                    firstResponseValue: 8,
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
            holidays: [],
            notifications: {
                notifyBeforeBreach: true,
                notifyBeforeBreachValue: 2,
                notifyBeforeBreachUnit: 'Hours',
                escalateOnBreach: true,
                escalateToRole: 'Manager',
            },
        });

        setIsCreating(false);
        setNewPolicyName('');
        setActivePolicyId(newId);
        onOpenChange(false);
        toast.success(`Created SLA Policy "${newPolicyName.trim()}"`, {
            heading: 'SLA Policies',
        });
    };

    const handleDelete = (e: React.MouseEvent, policy: SlaPolicyData) => {
        e.stopPropagation();
        if (policies.length <= 1) {
            toast.error('Cannot delete the only remaining SLA policy', {
                heading: 'SLA Policies',
            });
            return;
        }
        deletePolicy(policy.id);
        toast.success(`Deleted SLA Policy "${policy.name}"`, {
            heading: 'SLA Policies',
        });
    };

    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <DrawerContent className="max-w-xl sm:max-w-xl">
                <DrawerHeader>
                    <div className="flex items-center justify-between gap-2">
                        <div>
                            <DrawerTitle className="text-lg font-semibold text-(--text-primary)">
                                SLA Policies
                            </DrawerTitle>
                            <DrawerDescription className="text-xs text-(--text-secondary) mt-1">
                                Manage and switch between customer response and resolution rules.
                            </DrawerDescription>
                        </div>
                        {!isCreating && (
                            <Button
                                size="sm"
                                variant="secondary"
                                leftIcon={<Plus size={14} />}
                                onClick={() => setIsCreating(true)}
                                className="text-xs"
                            >
                                New Policy
                            </Button>
                        )}
                    </div>
                </DrawerHeader>

                <DrawerBody className="space-y-3">
                    {isCreating && (
                        <div className="p-3.5 rounded-xl border border-primary/30 bg-[color-mix(in_srgb,var(--primary)_8%,var(--surface))] space-y-3">
                            <Label className="text-xs font-semibold text-(--text-primary)">
                                Policy Name
                            </Label>
                            <Input
                                placeholder="e.g. VIP Enterprise SLA"
                                value={newPolicyName}
                                onChange={(e) => setNewPolicyName(e.target.value)}
                                autoFocus
                            />
                            <div className="flex justify-end gap-2">
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => {
                                        setIsCreating(false);
                                        setNewPolicyName('');
                                    }}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    size="sm"
                                    variant="primary"
                                    onClick={handleCreateNew}
                                    disabled={!newPolicyName.trim()}
                                >
                                    Create Policy
                                </Button>
                            </div>
                        </div>
                    )}

                    {policies.map((policy) => {
                        const isCurrent = policy.id === activePolicyId;
                        return (
                            <div
                                key={policy.id}
                                onClick={() => handleSelectPolicy(policy.id)}
                                className={cn(
                                    'p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4',
                                    isCurrent
                                        ? 'border-primary bg-[color-mix(in_srgb,var(--primary)_8%,var(--surface))] shadow-xs ring-1 ring-primary/30'
                                        : 'border-(--border) bg-surface hover:border-(--text-secondary)/40 hover:shadow-xs',
                                )}
                            >
                                <div className="space-y-1.5 flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className="font-semibold text-sm text-(--text-primary) capitalize truncate">
                                            {policy.name}
                                        </span>
                                        <Badge
                                            variant={
                                                policy.status === 'Active'
                                                    ? 'success'
                                                    : 'neutral'
                                            }
                                        >
                                            {policy.status}
                                        </Badge>
                                        {policy.isDefault && (
                                            <span className="text-[11px] font-medium text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                                                Default
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3 text-xs text-(--text-secondary)">
                                        <span className="inline-flex items-center gap-1">
                                            <Users size={12} />
                                            {policy.appliesTo === 'all'
                                                ? 'All tickets'
                                                : `${policy.selectedCustomers.length} customer(s)`}
                                        </span>
                                        <span className="inline-flex items-center gap-1">
                                            <Clock size={12} />
                                            {policy.calculationType === '24/7'
                                                ? '24/7'
                                                : `${policy.businessHours.workingDays.join(', ')} (${policy.businessHours.startTime} - ${policy.businessHours.endTime})`}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                    {isCurrent ? (
                                        <span className="size-7 rounded-full bg-[color-mix(in_srgb,var(--primary)_15%,transparent)] text-primary flex items-center justify-center text-xs font-semibold">
                                            <Check size={14} />
                                        </span>
                                    ) : (
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            className="text-xs"
                                        >
                                            Select
                                        </Button>
                                    )}

                                    {policies.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={(e) => handleDelete(e, policy)}
                                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                                            title="Delete Policy"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </DrawerBody>

                <DrawerFooter className="flex-row items-center justify-end">
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={() => onOpenChange(false)}
                    >
                        Close
                    </Button>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
}
