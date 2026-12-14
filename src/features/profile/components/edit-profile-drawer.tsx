'use client';

import { useState, type ReactNode } from 'react';
import { Mail, Phone, Shield, User as UserIcon } from 'lucide-react';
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
import { FormField } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAuthStore } from '@/store/auth-store';
import { profileService } from '@/services/profile.service';
import { useProfilePersona } from '../lib/use-profile-persona';

type EditProfileDrawerProps = Readonly<{
    trigger?: ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    onSuccess?: () => void;
}>;

export function EditProfileDrawer({
    trigger,
    open: controlledOpen,
    onOpenChange: controlledOnOpenChange,
    onSuccess,
}: EditProfileDrawerProps) {
    const [internalOpen, setInternalOpen] = useState(false);
    const isControlled = controlledOpen !== undefined;
    const open = isControlled ? controlledOpen : internalOpen;
    const setOpen = (val: boolean) => {
        if (!isControlled) setInternalOpen(val);
        controlledOnOpenChange?.(val);
    };

    const user = useAuthStore((s) => s.user);
    const updateUser = useAuthStore((s) => s.updateUser);
    const persona = useProfilePersona();

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [form, setForm] = useState({
        firstName: user?.firstName ?? '',
        lastName: user?.lastName ?? '',
        phone: user?.phone ?? '',
        department: user?.department ?? '',
        location: user?.location ?? '',
        bio: user?.bio ?? '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError(null);
        try {
            // 1. Update backend user profile
            const updated = await profileService.update({
                firstName: form.firstName.trim(),
                lastName: form.lastName.trim(),
                phone: form.phone.trim() || undefined,
            });

            // 2. Update local state & store
            updateUser({
                ...updated,
                department: form.department.trim() || undefined,
                location: form.location.trim() || undefined,
                bio: form.bio.trim() || undefined,
            });

            onSuccess?.();
            setOpen(false);
        } catch (err) {
            setError((err as Error).message || 'Failed to update profile details.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <Drawer open={open} onOpenChange={setOpen}>
            {trigger && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
            <DrawerContent>
                <form onSubmit={handleSubmit} className="flex h-full flex-col">
                    <DrawerHeader>
                        <div className="flex items-center gap-2">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                                <UserIcon size={16} />
                            </span>
                            <div>
                                <DrawerTitle>Edit Profile</DrawerTitle>
                                <DrawerDescription>
                                    Update your personal information and contact details.
                                </DrawerDescription>
                            </div>
                        </div>
                    </DrawerHeader>

                    <DrawerBody className="space-y-4">
                        {error && (
                            <div className="rounded-xl border border-[color-mix(in_srgb,var(--danger)_40%,transparent)] bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] p-3 text-xs text-danger">
                                {error}
                            </div>
                        )}

                        {/* Personal Details */}
                        <div className="rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_2.5%,var(--surface))] p-4 space-y-3.5">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-(--text-secondary)">
                                Personal Information
                            </h4>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <FormField label="First Name" required>
                                    <Input
                                        value={form.firstName}
                                        onChange={(e) =>
                                            setForm({ ...form, firstName: e.target.value })
                                        }
                                        disabled={saving}
                                        required
                                    />
                                </FormField>
                                <FormField label="Last Name" required>
                                    <Input
                                        value={form.lastName}
                                        onChange={(e) =>
                                            setForm({ ...form, lastName: e.target.value })
                                        }
                                        disabled={saving}
                                        required
                                    />
                                </FormField>
                            </div>

                            <FormField label="Email Address">
                                <div className="relative">
                                    <Input
                                        type="email"
                                        value={user?.email ?? ''}
                                        disabled
                                        className="cursor-not-allowed opacity-75 pl-8"
                                    />
                                    <Mail size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-(--text-muted)" />
                                </div>
                                <span className="text-[11px] text-(--text-muted)">
                                    Email address is tied to your login identity and cannot be changed here.
                                </span>
                            </FormField>

                            <FormField label="Phone Number">
                                <div className="relative">
                                    <Input
                                        type="tel"
                                        value={form.phone}
                                        onChange={(e) =>
                                            setForm({ ...form, phone: e.target.value })
                                        }
                                        disabled={saving}
                                        placeholder="+91 98765 43210"
                                        className="pl-8"
                                    />
                                    <Phone size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-(--text-muted)" />
                                </div>
                            </FormField>
                        </div>

                        {/* Professional Details */}
                        <div className="rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_2.5%,var(--surface))] p-4 space-y-3.5">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-(--text-secondary)">
                                Role & Work
                            </h4>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <FormField label="Role" hint="Assigned system role">
                                    <div className="relative">
                                        <Input
                                            value={persona.displayRole}
                                            disabled
                                            className="cursor-not-allowed opacity-75 pl-8"
                                        />
                                        <Shield size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-(--text-muted)" />
                                    </div>
                                </FormField>
                                <FormField label="Department">
                                    <Input
                                        value={form.department}
                                        onChange={(e) =>
                                            setForm({ ...form, department: e.target.value })
                                        }
                                        disabled={saving}
                                        placeholder="e.g. Operations"
                                    />
                                </FormField>
                            </div>

                            <FormField label="Work Location">
                                <Input
                                    value={form.location}
                                    onChange={(e) =>
                                        setForm({ ...form, location: e.target.value })
                                    }
                                    disabled={saving}
                                    placeholder="e.g. Austin, TX or Mumbai, MH"
                                />
                            </FormField>

                            <FormField label="About / Bio">
                                <Textarea
                                    rows={3}
                                    value={form.bio}
                                    onChange={(e) =>
                                        setForm({ ...form, bio: e.target.value })
                                    }
                                    disabled={saving}
                                    placeholder="A brief note about your role..."
                                />
                            </FormField>
                        </div>
                    </DrawerBody>

                    <DrawerFooter>
                        <Button
                            type="submit"
                            loading={saving}
                            disabled={!form.firstName.trim() || !form.lastName.trim()}
                            className="w-full"
                        >
                            Save changes
                        </Button>
                        <DrawerClose asChild>
                            <Button variant="outline" type="button" disabled={saving} className="w-full">
                                Close
                            </Button>
                        </DrawerClose>
                    </DrawerFooter>
                </form>
            </DrawerContent>
        </Drawer>
    );
}
